const express = require('express');
const { body } = require('express-validator');
const passport = require('passport');
const ctrl = require('../controllers/auth.controller');
const { requireAuth } = require('../middleware/auth.middleware');
const { validate } = require('../middleware/validate');
const { authLimiter } = require('../middleware/rateLimiters');
const { uploadAvatar } = require('../middleware/upload.middleware');
const { asyncHandler } = require('../utils/asyncHandler');

const router = express.Router();

const registerRules = [
    body('name').trim().isLength({ min: 2, max: 120 }).withMessage('Name must be 2-120 characters'),
    body('email').trim().isEmail().normalizeEmail().withMessage('Enter a valid email'),
    body('password')
        .isLength({ min: 8 })
        .withMessage('Password must be at least 8 characters')
        .matches(/\d/)
        .withMessage('Password must contain at least one number'),
];

const loginRules = [
    body('email').trim().isEmail().normalizeEmail().withMessage('Enter a valid email'),
    body('password').notEmpty().withMessage('Password is required'),
];

const addressRules = [
    body('addressLine').optional({ checkFalsy: true }).trim().isLength({ max: 255 }),
    body('city').optional({ checkFalsy: true }).trim().isLength({ max: 100 }),
    body('state').optional({ checkFalsy: true }).trim().isLength({ max: 100 }),
    body('pincode').optional({ checkFalsy: true }).trim().isLength({ max: 10 }),
    body('latitude').optional({ checkFalsy: true }).isFloat({ min: -90, max: 90 }),
    body('longitude').optional({ checkFalsy: true }).isFloat({ min: -180, max: 180 }),
];

router.post('/register', authLimiter, registerRules, validate, asyncHandler(ctrl.register));
router.post('/login', authLimiter, loginRules, validate, asyncHandler(ctrl.login));
router.get('/me', requireAuth, asyncHandler(ctrl.me));
router.patch('/me', requireAuth, [body('name').notEmpty()], validate, asyncHandler(ctrl.updateProfile));
router.patch('/me/address', requireAuth, addressRules, validate, asyncHandler(ctrl.updateAddress));
router.post('/me/avatar', requireAuth, uploadAvatar.single('avatar'), asyncHandler(ctrl.uploadAvatar));

function googleEnabled(req, res, next) {
    if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) {
        return res.status(503).json({ message: 'Google login is not configured yet' });
    }
    next();
}

router.get(
    '/google',
    googleEnabled,
    passport.authenticate('google', { scope: ['profile', 'email'], session: false }),
);
router.get(
    '/google/callback',
    googleEnabled,
    passport.authenticate('google', { session: false, failureRedirect: '/login-failed' }),
    ctrl.googleCallback,
);

module.exports = router;