const express = require('express');
const { body, param } = require('express-validator');
const ctrl = require('../controllers/order.controller');
const { requireAuth } = require('../middleware/auth.middleware');
const { validate } = require('../middleware/validate');
const { paymentLimiter } = require('../middleware/rateLimiters');
const { asyncHandler } = require('../utils/asyncHandler');

const router = express.Router();

router.use(requireAuth);

router.post(
    '/create',
    paymentLimiter,
    [
        body('customerName').trim().notEmpty().withMessage('Name is required'),
        body('customerPhone').trim().isLength({ min: 10, max: 15 }).withMessage('Valid phone number required'),
        body('addressLine').trim().notEmpty().withMessage('Address is required'),
        body('city').trim().notEmpty(),
        body('state').trim().notEmpty(),
        body('pincode').trim().isPostalCode('IN').withMessage('Valid 6-digit pincode required'),
    ],
    validate,
    asyncHandler(ctrl.createOrder),
);

router.post(
    '/verify',
    paymentLimiter,
    [
        body('razorpay_order_id').notEmpty(),
        body('razorpay_payment_id').notEmpty(),
        body('razorpay_signature').notEmpty(),
    ],
    validate,
    asyncHandler(ctrl.verifyPayment),
);

router.get('/', asyncHandler(ctrl.myOrders));
router.get('/:id', [param('id').isInt({ min: 1 })], validate, asyncHandler(ctrl.getOrder));

module.exports = router;