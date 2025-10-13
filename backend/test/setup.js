const database = require('../src/models/database');

// 测试环境配置
process.env.NODE_ENV = 'test';
process.env.TEST_DB_PATH = ':memory:'; // 使用内存数据库进行测试

// 测试前的全局设置
beforeAll(async () => {
  // 连接测试数据库
  database.connect();
});

// 测试后的全局清理
afterAll(async () => {
  // 关闭数据库连接
  database.close();
});

// 每个测试前的清理
beforeEach(async () => {
  // 清理内存存储的测试数据
  const AuthService = require('../src/services/authService');
  await AuthService.clearAll();
});