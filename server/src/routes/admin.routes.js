const express = require('express');
const { body } = require('express-validator');
const ctrl = require('../controllers/admin.controller');
const { requireAuth } = require('../middleware/auth.middleware');
const { requireAdmin } = require('../middleware/admin.middleware');
const { validate } = require('../middleware/validate');
const { asyncHandler } = require('../utils/asyncHandler');
const { uploadProductImages } = require('../middleware/productImages.middleware');

const router = express.Router();

router.use(requireAuth, requireAdmin);

const productRules = [
    body('slug').trim().isLength({ min: 2, max: 60 }).withMessage('Slug 2-60 characters me hona chahiye'),
    body('name').trim().isLength({ min: 2, max: 160 }).withMessage('Name zaroori hai'),
    body('collection').trim().isLength({ min: 2, max: 60 }).withMessage('Collection zaroori hai'),
    body('price').isFloat({ min: 0 }).withMessage('Price positive number hona chahiye'),
    body('oldPrice').optional({ checkFalsy: true }).isFloat({ min: 0 }),
    body('description').optional({ checkFalsy: true }).trim().isLength({ max: 5000 }),
    body('badge').optional({ checkFalsy: true }).trim().isLength({ max: 40 }),
    body('stock').optional({ checkFalsy: true }).isInt({ min: 0 }),
];

router.get('/products', asyncHandler(ctrl.listProducts));
router.post('/products', uploadProductImages.array('images', 6), productRules, validate, asyncHandler(ctrl.createProduct));
router.put('/products/:id', uploadProductImages.array('images', 6), productRules, validate, asyncHandler(ctrl.updateProduct));
router.delete('/products/:id', asyncHandler(ctrl.deleteProduct));
router.delete('/products/images/:imageId', asyncHandler(ctrl.deleteProductImage));

router.get('/orders', asyncHandler(ctrl.listOrders));

router.get('/users', asyncHandler(ctrl.listUsers));
router.post(
    '/users',
    [
        body('name').trim().isLength({ min: 2, max: 120 }).withMessage('Name zaroori hai'),
        body('email').trim().isEmail().normalizeEmail().withMessage('Valid email daalo'),
        body('password').isLength({ min: 8 }).withMessage('Password kam se kam 8 characters ka ho'),
        body('role').optional().isIn(['customer', 'admin']),
    ],
    validate,
    asyncHandler(ctrl.createUser),
);
router.patch(
    '/users/:id/role',
    [body('role').isIn(['customer', 'admin']).withMessage('Invalid role')],
    validate,
    asyncHandler(ctrl.setUserRole),
);

module.exports = router;