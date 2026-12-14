const express = require('express');
const ctrl = require('../controllers/product.controller');
const { asyncHandler } = require('../utils/asyncHandler');

const router = express.Router();

router.get('/', asyncHandler(ctrl.list));
router.get('/:slug', asyncHandler(ctrl.getOne));

module.exports = router;