const db = require('../config/database');

class Product {
  static create(productData, callback) {
    const { name, description, price, stock_quantity = 0, company_id } = productData;
    
    const sql = `INSERT INTO products (name, description, price, stock_quantity, company_id) 
                 VALUES (?, ?, ?, ?, ?)`;
    
    db.run(sql, [name, description, price, stock_quantity, company_id], function(err) {
      if (err) {
        return callback(err, null);
      }
      
      // Return the created product
      Product.findById(this.lastID, callback);
    });
  }

  static findById(id, callback) {
    const sql = `SELECT * FROM products WHERE id = ?`;
    db.get(sql, [id], callback);
  }

  static findByCompany(company_id, callback) {
    const sql = `SELECT * FROM products WHERE company_id = ? ORDER BY created_at DESC`;
    db.all(sql, [company_id], callback);
  }

  static update(id, updates, callback) {
    const fields = [];
    const values = [];
    
    if (updates.name !== undefined) {
      fields.push('name = ?');
      values.push(updates.name);
    }
    if (updates.description !== undefined) {
      fields.push('description = ?');
      values.push(updates.description);
    }
    if (updates.price !== undefined) {
      fields.push('price = ?');
      values.push(updates.price);
    }
    if (updates.stock_quantity !== undefined) {
      fields.push('stock_quantity = ?');
      values.push(updates.stock_quantity);
    }
    
    fields.push('updated_at = CURRENT_TIMESTAMP');
    values.push(id);
    
    const sql = `UPDATE products SET ${fields.join(', ')} WHERE id = ?`;
    
    db.run(sql, values, function(err) {
      if (err) {
        return callback(err, null);
      }
      Product.findById(id, callback);
    });
  }

  static delete(id, callback) {
    const sql = `DELETE FROM products WHERE id = ?`;
    db.run(sql, [id], callback);
  }
}

module.exports = Product;
