const db = require('../config/database');

class StockLog {
  static create(logData, callback) {
    const {
      product_id,
      previous_quantity,
      new_quantity,
      change_amount,
      change_type,
      user_id,
      company_id
    } = logData;

    const sql = `INSERT INTO stock_logs 
                 (product_id, previous_quantity, new_quantity, change_amount, change_type, user_id, company_id)
                 VALUES (?, ?, ?, ?, ?, ?, ?)`;
    
    db.run(sql, [
      product_id,
      previous_quantity,
      new_quantity,
      change_amount,
      change_type,
      user_id,
      company_id
    ], function(err) {
      if (err) {
        return callback(err, null);
      }
      callback(null, { id: this.lastID, ...logData });
    });
  }

  static findByProduct(product_id, callback) {
    const sql = `SELECT * FROM stock_logs WHERE product_id = ? ORDER BY created_at DESC`;
    db.all(sql, [product_id], callback);
  }

  static findByCompany(company_id, callback) {
    const sql = `SELECT * FROM stock_logs WHERE company_id = ? ORDER BY created_at DESC`;
    db.all(sql, [company_id], callback);
  }
}

module.exports = StockLog;
