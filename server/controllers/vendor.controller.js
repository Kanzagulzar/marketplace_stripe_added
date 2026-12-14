const Vendor = require('../models/Vendor');
const VendorMembership = require('../models/VendorMembership');
const User = require('../models/User');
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
    const membership = await VendorMembership.findOne({ userId });
    if (membership) {
      return res.status(409).json({ error: 'You already have access to a shop' });
    }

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
    const vendor = req.vendor;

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
    const vendor = req.vendor;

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
    const profile = req.vendor.toObject();
    profile.membershipRole = req.vendorRole;
    if (req.vendorRole !== 'owner') delete profile.stripeAccountId;
    res.json(profile);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch vendor profile' });
  }
};

exports.listVendorMembers = async (req, res) => {
  try {
    const vendor = await Vendor.findById(req.vendor._id).populate('userId', 'name email');
    if (!vendor) return res.status(404).json({ error: 'Shop profile not found' });
    const memberships = await VendorMembership.find({ vendorId: req.vendor._id })
      .populate('userId', 'name email')
      .sort('createdAt');

    const members = [];
    if (vendor.userId) {
      members.push({
        id: vendor.userId._id.toString(),
        name: vendor.userId.name,
        email: vendor.userId.email,
        role: 'owner'
      });
    }

    for (const membership of memberships) {
      if (!membership.userId) continue;
      members.push({
        id: membership._id.toString(),
        name: membership.userId.name,
        email: membership.userId.email,
        role: membership.role
      });
    }

    res.json({ members });
  } catch (err) {
    console.error('Failed to fetch shop members:', err);
    res.status(500).json({ error: 'Failed to fetch shop members' });
  }
};

exports.addVendorMember = async (req, res) => {
  try {
    const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const { role } = req.body;
    if (!email) return res.status(400).json({ error: 'Enter the email of an existing account' });
    if (!['co-owner', 'manager'].includes(role)) {
      return res.status(400).json({ error: 'Choose co-owner or manager' });
    }
    if (req.vendorRole === 'co-owner' && role !== 'manager') {
      return res.status(403).json({ error: 'Co-owners can add managers only' });
    }

    const user = await User.findOne({ email }).select('name email');
    if (!user) {
      return res.status(404).json({ error: 'No account found for this email. Ask them to register first.' });
    }
    if (user._id.toString() === req.vendor.userId.toString()) {
      return res.status(400).json({ error: 'The shop owner is already a member' });
    }

    const [ownedVendor, existingMembership] = await Promise.all([
      Vendor.exists({ userId: user._id }),
      VendorMembership.findOne({ userId: user._id })
    ]);
    if (ownedVendor || existingMembership) {
      return res.status(409).json({ error: 'This user already owns or belongs to a shop' });
    }

    let membership;
    try {
      membership = await VendorMembership.create({
        vendorId: req.vendor._id,
        userId: user._id,
        role,
        addedBy: req.user._id
      });
    } catch (err) {
      if (err.code === 11000) {
        return res.status(409).json({ error: 'This user already belongs to a shop' });
      }
      throw err;
    }

    res.status(201).json({
      member: {
        id: membership._id.toString(),
        name: user.name,
        email: user.email,
        role: membership.role
      }
    });
  } catch (err) {
    console.error('Failed to add shop member:', err);
    res.status(500).json({ error: 'Failed to add shop member' });
  }
};

exports.removeVendorMember = async (req, res) => {
  try {
    const membership = await VendorMembership.findOne({
      _id: req.params.memberId,
      vendorId: req.vendor._id
    });
    if (!membership) return res.status(404).json({ error: 'Shop member not found' });
    if (req.vendorRole === 'co-owner' && membership.role !== 'manager') {
      return res.status(403).json({ error: 'Co-owners can remove managers only' });
    }

    await membership.deleteOne();
    res.json({ message: 'Shop member removed' });
  } catch (err) {
    console.error('Failed to remove shop member:', err);
    res.status(500).json({ error: 'Failed to remove shop member' });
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