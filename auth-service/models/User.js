const db = require('../config/database');
const bcrypt = require('bcrypt');

class User {
  static create(userData, callback) {
    const { email, password, company_id, role = 'user' } = userData;
    
    bcrypt.hash(password, 10, (err, hashedPassword) => {
      if (err) {
        return callback(err, null);
      }
      
      const sql = `INSERT INTO users (email, password, company_id, role) VALUES (?, ?, ?, ?)`;
      db.run(sql, [email, hashedPassword, company_id, role], function(err) {
        if (err) {
          return callback(err, null);
        }
        callback(null, {
          id: this.lastID,
          email,
          company_id,
          role
        });
      });
    });
  }

  static findByEmail(email, callback) {
    const sql = `SELECT * FROM users WHERE email = ?`;
    db.get(sql, [email], (err, row) => {
      if (err) {
        return callback(err, null);
      }
      callback(null, row);
    });
  }

  static findById(id, callback) {
    const sql = `SELECT id, email, company_id, role, created_at FROM users WHERE id = ?`;
    db.get(sql, [id], callback);
  }

  static comparePassword(plainPassword, hashedPassword, callback) {
    bcrypt.compare(plainPassword, hashedPassword, callback);
  }
}

module.exports = User;
