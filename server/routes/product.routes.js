const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const vendorAccess = require('../middleware/vendorAccess');
const ctrl = require('../controllers/product.controller');
const upload = require('../middleware/upload');

// Order matters: /vendor/mine must come before /:id, or Express will
// treat "vendor" as an :id param and hit the wrong handler.
router.get('/vendor/mine', auth, vendorAccess('owner', 'co-owner', 'manager'), ctrl.getMyProducts);

router.get('/', ctrl.getAllProducts);
router.get('/:id', ctrl.getProductById);
router.post('/', auth, vendorAccess('owner', 'co-owner', 'manager'), ctrl.createProduct);
router.patch('/:id', auth, vendorAccess('owner', 'co-owner', 'manager'), ctrl.updateProduct);
router.delete('/:id', auth, vendorAccess('owner', 'co-owner', 'manager'), ctrl.deleteProduct);
router.post('/upload-image', auth, vendorAccess('owner', 'co-owner', 'manager'), upload.single('image'), ctrl.uploadImage);

module.exports = router;