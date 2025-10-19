const User = require('../../src/models/User');
const Database = require('../../src/config/database');

describe('User Model', () => {
  let userModel;
  let database;

  beforeAll(async () => {
    database = new Database();
    await database.init();
    userModel = new User(database);
  });

  afterAll(async () => {
    await database.close();
  });

  beforeEach(async () => {
    // 清理测试数据
    const db = database.getDb();
    await new Promise((resolve, reject) => {
      db.run('DELETE FROM users', (err) => {
        if (err) reject(err);
        else resolve();
      });
    });
  });

  describe('DB-FindUserByPhone', () => {
    test('应该能够根据手机号查找存在的用户记录', async () => {
      // 先创建一个用户
      const phoneNumber = '13800138000';
      await userModel.create(phoneNumber);

      // 查找用户
      const user = await userModel.findByPhone(phoneNumber);

      // 验收标准：返回包含用户ID和手机号的用户对象
      expect(user).toBeDefined();
      expect(user.id).toBeDefined();
      expect(user.phoneNumber).toBe(phoneNumber);
      expect(typeof user.id).toBe('string');
    });

    test('应该在用户不存在时返回null', async () => {
      const phoneNumber = '13800138001';

      const user = await userModel.findByPhone(phoneNumber);

      // 验收标准：用户不存在时返回null
      expect(user).toBeNull();
    });

    test('应该能处理无效的手机号格式', async () => {
      const invalidPhone = 'invalid-phone';

      const user = await userModel.findByPhone(invalidPhone);

      // 验收标准：无效手机号应返回null
      expect(user).toBeNull();
    });
  });

  describe('DB-CreateUser', () => {
    test('应该能够创建新用户记录', async () => {
      const phoneNumber = '13800138002';

      const user = await userModel.create(phoneNumber);

      // 验收标准：返回包含用户ID和手机号的新用户对象
      expect(user).toBeDefined();
      expect(user.id).toBeDefined();
      expect(user.phoneNumber).toBe(phoneNumber);
      expect(typeof user.id).toBe('string');

      // 验证用户确实被保存到数据库
      const foundUser = await userModel.findByPhone(phoneNumber);
      expect(foundUser).toBeDefined();
      expect(foundUser.id).toBe(user.id);
    });

    test('应该为每个新用户生成唯一的ID', async () => {
      const phoneNumber1 = '13800138003';
      const phoneNumber2 = '13800138004';

      const user1 = await userModel.create(phoneNumber1);
      const user2 = await userModel.create(phoneNumber2);

      // 验收标准：每个用户应有唯一的ID
      expect(user1.id).not.toBe(user2.id);
    });

    test('应该拒绝重复的手机号', async () => {
      const phoneNumber = '13800138005';

      // 创建第一个用户
      await userModel.create(phoneNumber);

      // 尝试创建相同手机号的用户
      await expect(userModel.create(phoneNumber)).rejects.toThrow();
    });

    test('应该拒绝无效的手机号格式', async () => {
      const invalidPhone = 'invalid-phone';

      // 验收标准：无效手机号应抛出错误
      await expect(userModel.create(invalidPhone)).rejects.toThrow();
    });
  });
});