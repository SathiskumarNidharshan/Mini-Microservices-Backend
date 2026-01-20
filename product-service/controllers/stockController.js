const Product = require('../models/Product');
const StockLog = require('../models/StockLog');

class StockController {
  async update(req, res) {
    try {
      const { product_id, quantity_change } = req.body;
      const company_id = req.user.company_id;
      const user_id = req.user.user_id;

      // Validation
      if (!product_id || quantity_change === undefined) {
        return res.status(400).json({
          error: 'Missing required fields',
          message: 'product_id and quantity_change are required'
        });
      }

      if (quantity_change === 0) {
        return res.status(400).json({
          error: 'Invalid quantity change',
          message: 'Quantity change cannot be zero'
        });
      }

      // Get current product
      Product.findById(product_id, (err, product) => {
        if (err) {
          return res.status(500).json({
            error: 'Database error',
            message: 'Failed to fetch product'
          });
        }

        if (!product) {
          return res.status(404).json({
            error: 'Product not found',
            message: 'The specified product does not exist'
          });
        }

        // Verify company ownership
        if (product.company_id !== company_id) {
          return res.status(403).json({
            error: 'Forbidden',
            message: 'You do not have access to this product'
          });
        }

        const previous_quantity = product.stock_quantity;
        const new_quantity = previous_quantity + quantity_change;

        // Business rule: Stock values must never go negative
        if (new_quantity < 0) {
          return res.status(400).json({
            error: 'Invalid stock operation',
            message: `Cannot decrease stock below 0. Current stock: ${previous_quantity}, Requested change: ${quantity_change}`
          });
        }

        // Update product stock
        Product.update(product_id, { stock_quantity: new_quantity }, (err, updatedProduct) => {
          if (err) {
            return res.status(500).json({
              error: 'Database error',
              message: 'Failed to update stock'
            });
          }

          // Create audit log
          const change_type = quantity_change > 0 ? 'increase' : 'decrease';
          
          StockLog.create({
            product_id,
            previous_quantity,
            new_quantity,
            change_amount: Math.abs(quantity_change),
            change_type,
            user_id,
            company_id
          }, (err, log) => {
            if (err) {
              console.error('Failed to create stock log:', err);
              // Don't fail the request if logging fails, but log the error
            }

            res.json({
              message: 'Stock updated successfully',
              product: updatedProduct,
              stock_change: {
                previous_quantity,
                new_quantity,
                change_amount: quantity_change,
                change_type
              }
            });
          });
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

module.exports = new StockController();
