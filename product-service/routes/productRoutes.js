const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const stockController = require('../controllers/stockController');
const authMiddleware = require('../middleware/authMiddleware');

// All routes require authentication
router.use(authMiddleware);

router.post('/', productController.create.bind(productController));
router.get('/', productController.getAll.bind(productController));
router.post('/stock/update', stockController.update.bind(stockController));

module.exports = router;
