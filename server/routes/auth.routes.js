const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');
const ctrl = require('../controllers/auth.controller');
const csrf = require('../middleware/csrf');

router.post('/register', ctrl.register);
router.post('/login', ctrl.login);
router.post('/logout', ctrl.logout);
router.get('/me', auth, ctrl.getMe);
router.patch('/password', auth, ctrl.changePassword);
router.get('/users', auth, roleCheck('admin'), ctrl.listUsers);
router.get('/csrf', csrf.createToken);

module.exports = router;