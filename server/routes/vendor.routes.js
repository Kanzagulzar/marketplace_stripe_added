const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');
const vendorAccess = require('../middleware/vendorAccess');
const ctrl = require('../controllers/vendor.controller');

router.post('/', auth, ctrl.createVendorProfile);
router.get('/me', auth, vendorAccess('owner', 'co-owner', 'manager'), ctrl.getMyVendorProfile);
router.get('/members', auth, vendorAccess('owner', 'co-owner'), ctrl.listVendorMembers);
router.post('/members', auth, vendorAccess('owner', 'co-owner'), ctrl.addVendorMember);
router.delete('/members/:memberId', auth, vendorAccess('owner', 'co-owner'), ctrl.removeVendorMember);
router.get('/onboarding-link', auth, vendorAccess('owner'), ctrl.getOnboardingLink);
router.get('/onboarding-status', auth, vendorAccess('owner'), ctrl.checkOnboardingStatus);
router.get('/admin/store/:slug', auth, roleCheck('admin'), ctrl.getVendorBySlugForAdmin);
router.get('/stores', auth, roleCheck('buyer', 'vendor'), ctrl.listPublicVendors);
router.get('/store/:slug', ctrl.getVendorBySlug);

router.get('/', auth, roleCheck('admin'), ctrl.listVendors);
router.patch('/:vendorId/status', auth, roleCheck('admin'), ctrl.updateVendorStatus);

module.exports = router;