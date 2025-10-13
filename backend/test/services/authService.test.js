const authService = require('../../src/services/authService');
const database = require('../../src/models/database');

describe('认证服务测试', () => {
  describe('sendVerificationCode', () => {
    test('应该为有效手机号生成并保存验证码', async () => {
      const phoneNumber = '13800138000';
      
      const result = await authService.sendVerificationCode(phoneNumber);
      
      expect(result.success).toBe(true);
      expect(result.message).toBe('验证码发送成功');
      
      // 验证验证码已保存到数据库
      const savedCode = await database.getVerificationCode(phoneNumber);
      expect(savedCode).toBeDefined();
      expect(savedCode.code).toMatch(/^\d{6}$/); // 6位数字
    });

    test('应该拒绝无效的手机号格式', async () => {
      const invalidPhones = ['123', '1380013800a', '', null, undefined];
      
      for (const phone of invalidPhones) {
        const result = await authService.sendVerificationCode(phone);
        expect(result.success).toBe(false);
        expect(result.message).toContain('手机号格式不正确');
      }
    });

    test('应该限制同一手机号的发送频率', async () => {
      const phoneNumber = '13800138001';
      
      // 第一次发送
      const result1 = await authService.sendVerificationCode(phoneNumber);
      expect(result1.success).toBe(true);
      
      // 立即再次发送
      const result2 = await authService.sendVerificationCode(phoneNumber);
      expect(result2.success).toBe(false);
      expect(result2.message).toContain('请稍后再试');
    });

    test('应该生成6位数字验证码', async () => {
      const phoneNumber = '13800138002';
      
      await authService.sendVerificationCode(phoneNumber);
      const savedCode = await database.getVerificationCode(phoneNumber);
      
      expect(savedCode.code).toMatch(/^\d{6}$/);
      expect(savedCode.code.length).toBe(6);
    });
  });

  describe('login', () => {
    beforeEach(async () => {
      // 为测试准备验证码
      await authService.sendVerificationCode('13800138003');
    });

    test('应该使用有效的手机号和验证码成功登录', async () => {
      const phoneNumber = '13800138003';
      const savedCode = await database.getVerificationCode(phoneNumber);
      
      const result = await authService.login(phoneNumber, savedCode.code);
      
      expect(result.success).toBe(true);
      expect(result.message).toBe('登录成功');
      expect(result.data).toHaveProperty('user');
      expect(result.data).toHaveProperty('token');
      expect(result.data.user.phoneNumber).toBe(phoneNumber);
      expect(result.data.token).toBeDefined();
    });

    test('应该拒绝错误的验证码', async () => {
      const phoneNumber = '13800138003';
      
      const result = await authService.login(phoneNumber, '000000');
      
      expect(result.success).toBe(false);
      expect(result.message).toContain('验证码错误');
    });

    test('应该拒绝过期的验证码', async () => {
      const phoneNumber = '13800138004';
      
      // 模拟过期验证码
      await database.saveVerificationCode(phoneNumber, '123456', new Date(Date.now() - 6 * 60 * 1000)); // 6分钟前
      
      const result = await authService.login(phoneNumber, '123456');
      
      expect(result.success).toBe(false);
      expect(result.message).toContain('验证码已过期');
    });

    test('应该在登录成功后创建用户记录（如果不存在）', async () => {
      const newPhoneNumber = '13800138005';
      
      await authService.sendVerificationCode(newPhoneNumber);
      const savedCode = await database.getVerificationCode(newPhoneNumber);
      
      const result = await authService.login(newPhoneNumber, savedCode.code);
      
      expect(result.success).toBe(true);
      
      // 验证用户已创建
      const user = await database.getUserByPhone(newPhoneNumber);
      expect(user).toBeDefined();
      expect(user.phone_number).toBe(newPhoneNumber);
    });

    test('应该在登录成功后清除已使用的验证码', async () => {
      const phoneNumber = '13800138006';
      
      await authService.sendVerificationCode(phoneNumber);
      const savedCode = await database.getVerificationCode(phoneNumber);
      
      await authService.login(phoneNumber, savedCode.code);
      
      // 验证验证码已被清除
      const codeAfterLogin = await database.getVerificationCode(phoneNumber);
      expect(codeAfterLogin).toBeNull();
    });
  });

  describe('verifyToken', () => {
    let validToken;
    let userId;

    beforeEach(async () => {
      // 创建有效token
      const phoneNumber = '13800138007';
      await authService.sendVerificationCode(phoneNumber);
      const savedCode = await database.getVerificationCode(phoneNumber);
      const loginResult = await authService.login(phoneNumber, savedCode.code);
      
      validToken = loginResult.data.token;
      userId = loginResult.data.user.id;
    });

    test('应该成功验证有效的JWT token', async () => {
      const result = await authService.verifyToken(validToken);
      
      expect(result.success).toBe(true);
      expect(result.message).toBe('Token有效');
      expect(result.data).toHaveProperty('user');
      expect(result.data.user.id).toBe(userId);
    });

    test('应该拒绝无效的JWT token', async () => {
      const invalidTokens = ['invalid.token', 'malformed', '', null, undefined];
      
      for (const token of invalidTokens) {
        const result = await authService.verifyToken(token);
        expect(result.success).toBe(false);
        expect(result.message).toContain('Token无效');
      }
    });

    test('应该拒绝过期的JWT token', async () => {
      // 生成过期token
      const expiredToken = authService.generateJWT({ id: userId, phoneNumber: '13800138007' }, '0s');
      
      // 等待token过期
      await new Promise(resolve => setTimeout(resolve, 100));
      
      const result = await authService.verifyToken(expiredToken);
      
      expect(result.success).toBe(false);
      expect(result.message).toContain('Token已过期');
    });
  });

  describe('generateVerificationCode', () => {
    test('应该生成6位数字验证码', () => {
      const code = authService.generateVerificationCode();
      
      expect(code).toMatch(/^\d{6}$/);
      expect(code.length).toBe(6);
    });

    test('应该生成不同的验证码', () => {
      const codes = new Set();
      
      for (let i = 0; i < 100; i++) {
        codes.add(authService.generateVerificationCode());
      }
      
      // 100次生成应该有多个不同的验证码
      expect(codes.size).toBeGreaterThan(1);
    });
  });

  describe('generateJWT', () => {
    test('应该生成有效的JWT token', () => {
      const payload = { id: '123', phoneNumber: '13800138000' };
      const token = authService.generateJWT(payload);
      
      expect(token).toBeDefined();
      expect(typeof token).toBe('string');
      expect(token.split('.')).toHaveLength(3); // JWT格式：header.payload.signature
    });

    test('应该生成包含正确payload的token', async () => {
      const payload = { id: '123', phoneNumber: '13800138000' };
      const token = authService.generateJWT(payload);
      
      const verifyResult = await authService.verifyToken(token);
      
      expect(verifyResult.success).toBe(true);
      expect(verifyResult.data.user.id).toBe(payload.id);
      expect(verifyResult.data.user.phoneNumber).toBe(payload.phoneNumber);
    });
  });
});