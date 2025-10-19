// 设置测试环境
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret-key';

const Database = require('../src/config/database');

let database;

// 全局测试配置
beforeAll(async () => {
  // 测试开始前的全局设置
  database = new Database();
  await database.init();
});

afterAll(async () => {
  // 测试结束后的全局清理
  if (database) {
    const db = database.getDb();
    
    // 清理测试数据
    await new Promise((resolve, reject) => {
      db.run('DELETE FROM verification_codes', (err) => {
        if (err) reject(err);
        else resolve();
      });
    });
    
    await new Promise((resolve, reject) => {
      db.run('DELETE FROM users', (err) => {
        if (err) reject(err);
        else resolve();
      });
    });
    
    database.close();
  }
});

// 每个测试前清理数据
beforeEach(async () => {
  if (!database) {
    database = new Database();
    await database.init();
  }
  
  const db = database.getDb();
  
  // 清理验证码表
  await new Promise((resolve, reject) => {
    db.run('DELETE FROM verification_codes', (err) => {
      if (err) reject(err);
      else resolve();
    });
  });
  
  // 清理用户表
  await new Promise((resolve, reject) => {
    db.run('DELETE FROM users', (err) => {
      if (err) reject(err);
      else resolve();
    });
  });
});