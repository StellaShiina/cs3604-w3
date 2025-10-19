const VerificationCode = require('../../src/models/VerificationCode');
const Database = require('../../src/config/database');

describe('VerificationCode Model', () => {
  let verificationCodeModel;
  let database;

  beforeAll(async () => {
    database = new Database();
    await database.init();
    verificationCodeModel = new VerificationCode(database);
  });

  afterAll(async () => {
    await database.close();
  });

  beforeEach(async () => {
    // 清理测试数据
    const db = database.getDb();
    await new Promise((resolve, reject) => {
      db.run('DELETE FROM verification_codes', (err) => {
        if (err) reject(err);
        else resolve();
      });
    });
  });

  describe('DB-SaveVerificationCode', () => {
    test('应该能够保存验证码到数据库', async () => {
      const phoneNumber = '13800138000';
      const code = '123456';

      const result = await verificationCodeModel.save(phoneNumber, code);

      // 验收标准：成功保存时返回true
      expect(result).toBe(true);
    });

    test('应该为相同手机号更新验证码', async () => {
      const phoneNumber = '13800138001';
      const code1 = '123456';
      const code2 = '654321';

      // 保存第一个验证码
      await verificationCodeModel.save(phoneNumber, code1);
      
      // 保存第二个验证码（应该更新而不是创建新记录）
      const result = await verificationCodeModel.save(phoneNumber, code2);

      expect(result).toBe(true);

      // 验证只有最新的验证码有效
      const isValid1 = await verificationCodeModel.verify(phoneNumber, code1);
      const isValid2 = await verificationCodeModel.verify(phoneNumber, code2);

      expect(isValid1).toBe(false);
      expect(isValid2).toBe(true);
    });

    test('应该拒绝无效的手机号格式', async () => {
      const invalidPhone = 'invalid-phone';
      const code = '123456';

      // 验收标准：无效手机号应返回false或抛出错误
      const result = await verificationCodeModel.save(invalidPhone, code);
      expect(result).toBe(false);
    });

    test('应该拒绝无效的验证码格式', async () => {
      const phoneNumber = '13800138002';
      const invalidCode = '12345'; // 不是6位数字

      // 验收标准：无效验证码应返回false
      const result = await verificationCodeModel.save(phoneNumber, invalidCode);
      expect(result).toBe(false);
    });
  });

  describe('DB-VerifyCode', () => {
    test('应该能够验证正确且未过期的验证码', async () => {
      const phoneNumber = '13800138003';
      const code = '123456';

      // 保存验证码
      await verificationCodeModel.save(phoneNumber, code);

      // 验证验证码
      const isValid = await verificationCodeModel.verify(phoneNumber, code);

      // 验收标准：正确且未过期的验证码返回true
      expect(isValid).toBe(true);
    });

    test('应该拒绝错误的验证码', async () => {
      const phoneNumber = '13800138004';
      const correctCode = '123456';
      const wrongCode = '654321';

      // 保存正确的验证码
      await verificationCodeModel.save(phoneNumber, correctCode);

      // 验证错误的验证码
      const isValid = await verificationCodeModel.verify(phoneNumber, wrongCode);

      // 验收标准：错误的验证码返回false
      expect(isValid).toBe(false);
    });

    test('应该拒绝不存在的手机号验证码', async () => {
      const phoneNumber = '13800138005';
      const code = '123456';

      // 验证不存在的验证码
      const isValid = await verificationCodeModel.verify(phoneNumber, code);

      // 验收标准：不存在的验证码返回false
      expect(isValid).toBe(false);
    });

    test('应该拒绝过期的验证码', async () => {
      const phoneNumber = '13800138006';
      const code = '123456';

      // 保存验证码
      await verificationCodeModel.save(phoneNumber, code);

      // 模拟时间过期（这里需要修改数据库中的时间戳）
      const db = database.getDb();
      const expiredTime = new Date(Date.now() - 6 * 60 * 1000); // 6分钟前
      // 使用SQLite兼容的时间格式
      const sqliteTimeFormat = expiredTime.toISOString().replace('T', ' ').replace('Z', '');
      await new Promise((resolve, reject) => {
        db.run(
          'UPDATE verification_codes SET expires_at = ? WHERE phone_number = ?',
          [sqliteTimeFormat, phoneNumber],
          (err) => {
            if (err) reject(err);
            else resolve();
          }
        );
      });

      // 验证过期的验证码
      const isValid = await verificationCodeModel.verify(phoneNumber, code);

      // 验收标准：过期的验证码返回false
      expect(isValid).toBe(false);
    });
  });

  describe('generateCode', () => {
    test('应该生成6位数字验证码', () => {
      const code = verificationCodeModel.generateCode();

      // 验收标准：生成6位数字验证码
      expect(code).toMatch(/^\d{6}$/);
      expect(code.length).toBe(6);
    });

    test('应该生成随机的验证码', () => {
      // 设置环境变量以启用随机验证码生成
      process.env.TEST_RANDOM_CODE = 'true';
      
      const codes = new Set();
      
      // 生成多个验证码，检查随机性
      for (let i = 0; i < 100; i++) {
        codes.add(verificationCodeModel.generateCode());
      }

      // 验收标准：生成的验证码应该有一定的随机性
      expect(codes.size).toBeGreaterThan(50); // 至少有50%的不重复率
      
      // 清理环境变量
      delete process.env.TEST_RANDOM_CODE;
    });
  });
});