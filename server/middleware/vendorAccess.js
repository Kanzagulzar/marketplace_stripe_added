const Vendor = require('../models/Vendor');
const VendorMembership = require('../models/VendorMembership');

module.exports = function vendorAccess(...allowedRoles) {
  return async (req, res, next) => {
    try {
      let vendor = await Vendor.findOne({ userId: req.user._id });
      let vendorRole = vendor ? 'owner' : null;

      if (!vendor) {
        const membership = await VendorMembership.findOne({ userId: req.user._id });
        if (membership) {
          vendor = await Vendor.findById(membership.vendorId);
          vendorRole = membership.role;
        }
      }

      if (!vendor) {
        return res.status(404).json({ error: 'Shop profile not found' });
      }

      if (!allowedRoles.includes(vendorRole)) {
        return res.status(403).json({ error: 'Insufficient shop permissions' });
      }

      req.vendor = vendor;
      req.vendorRole = vendorRole;
      return next();
    } catch (err) {
      return next(err);
    }
  };
};
