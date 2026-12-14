const express = require('express');
const { body, param } = require('express-validator');
const ctrl = require('../controllers/cart.controller');
const { requireAuth } = require('../middleware/auth.middleware');
const { validate } = require('../middleware/validate');
const { asyncHandler } = require('../utils/asyncHandler');

const router = express.Router();

router.use(requireAuth);

router.get('/', asyncHandler(ctrl.getCart));

router.post(
    '/',
    [body('productId').isInt({ min: 1 }), body('qty').optional().isInt({ min: 1, max: 50 })],
    validate,
    asyncHandler(ctrl.addItem),
);

router.patch(
    '/:itemId',
    [param('itemId').isInt({ min: 1 }), body('qty').isInt({ min: 1, max: 50 })],
    validate,
    asyncHandler(ctrl.updateItem),
);

router.delete('/:itemId', [param('itemId').isInt({ min: 1 })], validate, asyncHandler(ctrl.removeItem));
router.delete('/', asyncHandler(ctrl.clearCart));

module.exports = router;