const sqlite3 = require('sqlite3').verbose();
const path = require('path');

class Database {
  constructor() {
    const isTest = process.env.NODE_ENV === 'test';
    const dbPath = isTest 
      ? ':memory:' 
      : path.join(__dirname, '../../data/taobei.db');
    
    this.db = new sqlite3.Database(dbPath, (err) => {
      if (err) {
        console.error('数据库连接失败:', err.message);
      } else {
        console.log('数据库连接成功');
        this.initTables();
      }
    });
  }

  initTables() {
    // 用户表
    this.db.run(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        phone_number TEXT UNIQUE NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // 验证码表
    this.db.run(`
      CREATE TABLE IF NOT EXISTS verification_codes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        phone_number TEXT NOT NULL,
        code TEXT NOT NULL,
        expires_at DATETIME NOT NULL,
        used BOOLEAN DEFAULT FALSE,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);
  }

  async init() {
    return new Promise((resolve, reject) => {
      // 如果数据库已经初始化，直接返回
      if (this.db) {
        // 确保表已创建
        this.initTables();
        // 等待表创建完成
        setTimeout(() => {
          resolve();
        }, 100);
      } else {
        reject(new Error('数据库连接失败'));
      }
    });
  }

  getDb() {
    return this.db;
  }

  close() {
    return new Promise((resolve) => {
      this.db.close((err) => {
        if (err) {
          console.error('关闭数据库连接失败:', err.message);
        }
        resolve();
      });
    });
  }
}

module.exports = Database;