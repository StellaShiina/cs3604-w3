const sqlite3 = require('sqlite3').verbose();
const path = require('path');

class Database {
  constructor() {
    const dbPath = process.env.NODE_ENV === 'test' 
      ? process.env.TEST_DB_PATH 
      : process.env.DB_PATH;
    
    this.db = new sqlite3.Database(dbPath);
    this.initTables();
  }

  initTables() {
    // 创建用户表和验证码表
    const createUsersTable = `
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        phone_number TEXT UNIQUE NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `;

    const createVerificationCodesTable = `
      CREATE TABLE IF NOT EXISTS verification_codes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        phone_number TEXT NOT NULL,
        code TEXT NOT NULL,
        expires_at DATETIME NOT NULL,
        used BOOLEAN DEFAULT FALSE,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `;

    this.db.serialize(() => {
      this.db.run(createUsersTable);
      this.db.run(createVerificationCodesTable);
      
      // 在测试环境中插入测试用户和验证码
      if (process.env.NODE_ENV === 'test') {
        this.db.run(`
          INSERT OR IGNORE INTO users (phone_number) 
          VALUES ('13800138000'), ('13812345678')
        `);
        
        // 插入测试验证码
        const now = new Date();
        const validExpiresAt = new Date(now.getTime() + 5 * 60 * 1000); // 5分钟后过期
        const expiredExpiresAt = new Date(now.getTime() - 5 * 60 * 1000); // 5分钟前过期
        
        // 有效的验证码 123456
        this.db.run(`INSERT OR IGNORE INTO verification_codes (phone_number, code, expires_at, used) VALUES ('13812345678', '123456', ?, FALSE)`, [validExpiresAt.toISOString()]);
        
        // 过期的验证码 654321
        this.db.run(`INSERT OR IGNORE INTO verification_codes (phone_number, code, expires_at, used) VALUES ('13812345678', '654321', ?, FALSE)`, [expiredExpiresAt.toISOString()]);
      }
    });
  }

  // DB-FindUserByPhone
  async findUserByPhone(phoneNumber) {
    return new Promise((resolve, reject) => {
      const query = 'SELECT * FROM users WHERE phone_number = ?';
      this.db.get(query, [phoneNumber], (err, row) => {
        if (err) {
          reject(err);
        } else {
          resolve(row || null);
        }
      });
    });
  }

  // DB-StoreVerificationCode
  async storeVerificationCode(phoneNumber, code) {
    return new Promise((resolve, reject) => {
      // 先删除该手机号的旧验证码
      this.db.run(
        'DELETE FROM verification_codes WHERE phone_number = ?',
        [phoneNumber],
        (err) => {
          if (err) {
            reject(err);
            return;
          }
          
          // 插入新验证码，设置60秒后过期
          const expiresAt = new Date(Date.now() + 60 * 1000).toISOString();
          this.db.run(
            'INSERT INTO verification_codes (phone_number, code, expires_at, used) VALUES (?, ?, ?, FALSE)',
            [phoneNumber, code, expiresAt],
            function(err) {
              if (err) {
                reject(err);
              } else {
                resolve(this.lastID);
              }
            }
          );
        }
      );
    });
  }

  // DB-VerifyCode
  async verifyCode(phoneNumber, code) {
    return new Promise((resolve, reject) => {
      const query = `
        SELECT * FROM verification_codes 
        WHERE phone_number = ? AND code = ? AND used = FALSE
        ORDER BY created_at DESC 
        LIMIT 1
      `;
      
      this.db.get(query, [phoneNumber, code], (err, row) => {
        if (err) {
          reject(err);
          return;
        }
        
        if (!row) {
          // 验证码不存在或已使用
          resolve({ valid: false, reason: 'invalid' });
          return;
        }
        
        const now = new Date();
        const expiresAt = new Date(row.expires_at);
        
        if (now > expiresAt) {
          // 验证码已过期
          resolve({ valid: false, reason: 'expired' });
          return;
        }
        
        // 验证码有效，标记为已使用
        this.db.run(
          'UPDATE verification_codes SET used = TRUE WHERE id = ?',
          [row.id],
          (updateErr) => {
            if (updateErr) {
              reject(updateErr);
            } else {
              resolve({ valid: true });
            }
          }
        );
      });
    });
  }

  close() {
    this.db.close();
  }
}

module.exports = Database;