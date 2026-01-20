const db = require('../config/database');

class Company {
  static create(name, callback) {
    const sql = `INSERT INTO companies (name) VALUES (?)`;
    db.run(sql, [name], function(err) {
      if (err) {
        return callback(err, null);
      }
      callback(null, { id: this.lastID, name });
    });
  }

  static findById(id, callback) {
    const sql = `SELECT * FROM companies WHERE id = ?`;
    db.get(sql, [id], callback);
  }
}

module.exports = Company;
