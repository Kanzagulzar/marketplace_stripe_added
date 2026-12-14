const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');
const vendorAccess = require('../middleware/vendorAccess');
const ctrl = require('../controllers/order.controller');

const { runEscrowRelease } = require('../jobs/releaseEscrow');


router.post('/admin/run-escrow-release', auth, roleCheck('admin'), async (req, res) => {
  await runEscrowRelease();
  res.json({ message: 'Escrow release job ran' });
});

router.post('/checkout', auth, roleCheck('buyer', 'vendor'), ctrl.checkout);
router.post('/:orderId/confirm-payment', auth, roleCheck('buyer', 'vendor'), ctrl.confirmPayment);
router.get('/mine', auth, roleCheck('buyer', 'vendor'), ctrl.getMyOrders);
router.get('/vendor/mine', auth, vendorAccess('owner', 'co-owner', 'manager'), ctrl.getVendorOrders);
router.get('/:orderId', auth, ctrl.getOrderById);

router.patch('/:orderId/ship', auth, vendorAccess('owner', 'co-owner', 'manager'), ctrl.markShipped);
router.patch('/:orderId/confirm-delivery', auth, roleCheck('buyer', 'vendor'), ctrl.confirmDelivery);
router.patch('/:orderId/dispute', auth, roleCheck('buyer', 'vendor'), ctrl.raiseDispute);
router.patch('/:orderId/resolve-dispute', auth, roleCheck('admin'), ctrl.resolveDispute);

router.get('/admin/all', auth, roleCheck('admin'), ctrl.getAllOrdersAdmin);

module.exports = router;
