const express = require('express');
const authController = require('../controllers/auth.controller');


const router = express.Router();


router.post('/register', authController.register);
router.post('/login', authController.login);
router.post('/verify-email', authController.verifyEmail);
router.get('/logout', authController.logout);
router.get('/refresh-token', authController.refreshToken);
router.get('/logout-all', authController.logoutAll);



module.exports = router;