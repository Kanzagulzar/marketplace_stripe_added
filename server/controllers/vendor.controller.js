const Vendor = require('../models/Vendor');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const clientOrigins = require('../config/clientOrigins');
const stripeConnectCountries = require('../../shared/stripeConnectCountries.json');
const supportedCountryCodes = new Set(stripeConnectCountries.map(({ code }) => code));

function slugify(name) {
  return name.toLowerCase().trim().replace(/[^a-z0-9\s-]/g, '').replace(/\s+/g, '-');
}

function normalizeCountryCode(value) {
  const countryCode = typeof value === 'string' ? value.trim().toUpperCase() : '';
  return supportedCountryCodes.has(countryCode) ? countryCode : null;
}

function createStripeAccount(storeName, email, countryCode) {
  return stripe.v2.core.accounts.create({
    contact_email: email,
    display_name: storeName,
    dashboard: 'express',
    identity: { country: countryCode.toLowerCase() },
    configuration: {
      recipient: {
        capabilities: {
          stripe_balance: {
            stripe_transfers: { requested: true }
          }
        }
      }
    },
    defaults: {
      responsibilities: {
        fees_collector: 'application',
        losses_collector: 'application'
      }
    },
    include: ['configuration.recipient']
  });
}

function createStripeOnboardingLink(accountId, clientOrigin) {
  return stripe.v2.core.accountLinks.create({
    account: accountId,
    use_case: {
      type: 'account_onboarding',
      account_onboarding: {
        configurations: ['recipient'],
        refresh_url: `${clientOrigin}/vendor/onboarding/refresh`,
        return_url: `${clientOrigin}/vendor/onboarding/complete`
      }
    }
  });
}

function getClientOrigin(req) {
  const requestOrigin = req.get('origin');
  if (clientOrigins.includes(requestOrigin)) return requestOrigin;
  return process.env.CLIENT_URL || 'http://localhost:5173';
}

exports.createVendorProfile = async (req, res) => {
  try {
    const { storeName, country } = req.body;
    const userId = req.user._id;
    const countryCode = normalizeCountryCode(country);
    if (!countryCode) {
      return res.status(400).json({ error: 'Select a supported country' });
    }

    const existing = await Vendor.findOne({ userId });
    if (existing) {
      if (existing.country && existing.country !== countryCode) {
        return res.status(400).json({ error: 'Vendor country cannot be changed after profile creation' });
      }
      if (!existing.country) {
        existing.country = countryCode;
        await existing.save();
      }
      return res.json(existing);
    }

    let baseSlug = slugify(storeName);
    let slug = baseSlug;
    let counter = 1;
    while (await Vendor.findOne({ storeSlug: slug })) {
      slug = `${baseSlug}-${counter++}`;
    }

    const account = await createStripeAccount(storeName, req.user.email, countryCode);

    const vendor = await Vendor.create({
      userId,
      storeName,
      storeSlug: slug,
      country: countryCode,
      stripeAccountId: account.id,
      status: 'pending'
    });

    req.user.role = 'vendor';
    await req.user.save();

    res.status(201).json(vendor);
  } catch (err) {
    console.error('Vendor profile creation failed:', err);
    const message = process.env.NODE_ENV === 'development' && err instanceof Error
      ? err.message
      : 'Failed to create vendor profile';
    res.status(500).json({ error: message });
  }
};
//hi
exports.getOnboardingLink = async (req, res) => {
  try {
    const vendor = await Vendor.findOne({ userId: req.user._id });
    if (!vendor) return res.status(404).json({ error: 'Vendor profile not found' });

    // Backfill: older vendor records created before Stripe integration existed
    // won't have a stripeAccountId yet — create one now if missing.



    if (!vendor.stripeAccountId) {
      const countryCode = normalizeCountryCode(vendor.country);
      if (!countryCode) {
        return res.status(400).json({ error: 'Select a supported country before creating a Stripe account' });
      }
      const account = await createStripeAccount(vendor.storeName, req.user.email, countryCode);
      vendor.stripeAccountId = account.id;
      await vendor.save();
    }

    const accountLink = await createStripeOnboardingLink(
      vendor.stripeAccountId,
      getClientOrigin(req)
    );

    res.json({ url: accountLink.url });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create onboarding link' });
  }
};

// Called when Stripe redirects back — checks if onboarding actually finished
exports.checkOnboardingStatus = async (req, res) => {
  try {
    const vendor = await Vendor.findOne({ userId: req.user._id });
    if (!vendor) return res.status(404).json({ error: 'Vendor profile not found' });

    const account = await stripe.accounts.retrieve(vendor.stripeAccountId);

    vendor.payoutsEnabled = account.payouts_enabled;
    vendor.bankDetailsVerified = account.payouts_enabled;
    await vendor.save();

    res.json({
      payoutsEnabled: account.payouts_enabled,
      detailsSubmitted: account.details_submitted,
      vendor
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to check onboarding status' });
  }
};

exports.getMyVendorProfile = async (req, res) => {
  try {
    const vendor = await Vendor.findOne({ userId: req.user._id });
    if (!vendor) return res.status(404).json({ error: 'No vendor profile found' });
    res.json(vendor);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch vendor profile' });
  }
};

exports.getVendorBySlug = async (req, res) => {
  try {
    const vendor = await Vendor.findOne({ storeSlug: req.params.slug, status: 'approved' });
    if (!vendor) return res.status(404).json({ error: 'Store not found' });
    res.json(vendor);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch store' });
  }
};

exports.getVendorBySlugForAdmin = async (req, res) => {
  try {
    const vendor = await Vendor.findOne({ storeSlug: req.params.slug })
      .populate('userId', 'name email');
    if (!vendor) return res.status(404).json({ error: 'Store not found' });
    res.json(vendor);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch store' });
  }
};

exports.listPublicVendors = async (req, res) => {
  try {
    const vendors = await Vendor.find({ status: 'approved' })
      .select('storeName storeSlug rating userId')
      .populate('userId', 'name')
      .sort('storeName');
    res.json(vendors);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch vendor shops' });
  }
};

exports.listVendors = async (req, res) => {
  try {
    const vendors = await Vendor.find().populate('userId', 'name email');
    res.json(vendors);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch vendors' });
  }
};

exports.updateVendorStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const vendor = await Vendor.findByIdAndUpdate(req.params.vendorId, { status }, { new: true });
    if (!vendor) return res.status(404).json({ error: 'Vendor not found' });
    res.json(vendor);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update vendor status' });
  }
};