const Product = require('../models/Product');
const StockLog = require('../models/StockLog');

class ProductController {
  async create(req, res) {
    try {
      const { name, description, price, stock_quantity = 0 } = req.body;
      const company_id = req.user.company_id;

      // Validation
      if (!name || price === undefined) {
        return res.status(400).json({
          error: 'Missing required fields',
          message: 'Name and price are required'
        });
      }

      if (price < 0) {
        return res.status(400).json({
          error: 'Invalid price',
          message: 'Price cannot be negative'
        });
      }

      if (stock_quantity < 0) {
        return res.status(400).json({
          error: 'Invalid stock quantity',
          message: 'Stock quantity cannot be negative'
        });
      }

      Product.create({
        name,
        description,
        price,
        stock_quantity,
        company_id
      }, (err, product) => {
        if (err) {
          return res.status(500).json({
            error: 'Database error',
            message: 'Failed to create product'
          });
        }

        res.status(201).json({
          message: 'Product created successfully',
          product
        });
      });
    } catch (error) {
      res.status(500).json({
        error: 'Internal server error',
        message: error.message
      });
    }
  }

  async getAll(req, res) {
    try {
      const company_id = req.user.company_id;

      Product.findByCompany(company_id, (err, products) => {
        if (err) {
          return res.status(500).json({
            error: 'Database error',
            message: 'Failed to fetch products'
          });
        }

        res.json({
          message: 'Products retrieved successfully',
          products: products || [],
          count: products ? products.length : 0
        });
      });
    } catch (error) {
      res.status(500).json({
        error: 'Internal server error',
        message: error.message
      });
    }
  }
}

module.exports = new ProductController();
