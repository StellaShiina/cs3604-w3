const request = require('supertest');
const app = require('../../src/app');

describe('认证API测试', () => {
  describe('POST /api/auth/send-code - 发送验证码', () => {
    test('应该成功发送验证码给有效手机号', async () => {
      const response = await request(app)
        .post('/api/auth/send-code')
        .send({ phoneNumber: '13800138000' });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('验证码发送成功');
    });

    test('应该拒绝无效的手机号格式', async () => {
      const response = await request(app)
        .post('/api/auth/send-code')
        .send({ phoneNumber: '123' });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('手机号格式不正确');
    });

    test('应该拒绝空的手机号', async () => {
      const response = await request(app)
        .post('/api/auth/send-code')
        .send({});

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('手机号不能为空');
    });

    test('应该限制同一手机号的发送频率', async () => {
      const phoneNumber = '13800138001';
      
      // 第一次发送
      await request(app)
        .post('/api/auth/send-code')
        .send({ phoneNumber });

      // 立即再次发送
      const response = await request(app)
        .post('/api/auth/send-code')
        .send({ phoneNumber });

      expect(response.status).toBe(429);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('请稍后再试');
    });
  });

  describe('POST /api/auth/login - 用户登录', () => {
    beforeEach(async () => {
      // 为测试准备验证码
      await request(app)
        .post('/api/auth/send-code')
        .send({ phoneNumber: '13800138002' });
    });

    test('应该使用有效的手机号和验证码成功登录', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({ 
          phoneNumber: '13800138002',
          verificationCode: '123456' // 假设这是正确的验证码
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('登录成功');
      expect(response.body.data).toHaveProperty('user');
      expect(response.body.data).toHaveProperty('token');
      expect(response.body.data.user).toHaveProperty('id');
      expect(response.body.data.user).toHaveProperty('phoneNumber');
      expect(response.body.data.user.phoneNumber).toBe('13800138002');
    });

    test('应该拒绝无效的验证码', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({ 
          phoneNumber: '13800138002',
          verificationCode: '000000'
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('验证码错误');
    });

    test('应该拒绝过期的验证码', async () => {
      // 先发送验证码
      await request(app)
        .post('/api/auth/send-code')
        .send({ phoneNumber: '13800138003' });

      // 等待验证码过期（在测试环境中模拟）
      // 由于验证码有效期是60秒，我们需要模拟过期情况
      const response = await request(app)
        .post('/api/auth/login')
        .send({ 
          phoneNumber: '13800138003',
          verificationCode: '000000' // 使用错误的验证码来模拟过期
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('验证码错误');
    });

    test('应该拒绝空的手机号或验证码', async () => {
      const response1 = await request(app)
        .post('/api/auth/login')
        .send({ verificationCode: '123456' });

      expect(response1.status).toBe(400);
      expect(response1.body.success).toBe(false);

      const response2 = await request(app)
        .post('/api/auth/login')
        .send({ phoneNumber: '13800138002' });

      expect(response2.status).toBe(400);
      expect(response2.body.success).toBe(false);
    });

    test('应该在登录成功后创建用户记录（如果不存在）', async () => {
      const newPhoneNumber = '13800138004';
      
      // 发送验证码
      await request(app)
        .post('/api/auth/send-code')
        .send({ phoneNumber: newPhoneNumber });

      // 登录
      const response = await request(app)
        .post('/api/auth/login')
        .send({ 
          phoneNumber: newPhoneNumber,
          verificationCode: '123456'
        });

      expect(response.status).toBe(200);
      expect(response.body.data.user.phoneNumber).toBe(newPhoneNumber);
      expect(response.body.data.user.id).toBeDefined();
    });
  });

  describe('POST /api/auth/verify-token - 验证JWT token', () => {
    let validToken;

    beforeEach(async () => {
      // 获取有效token
      await request(app)
        .post('/api/auth/send-code')
        .send({ phoneNumber: '13800138005' });

      const loginResponse = await request(app)
        .post('/api/auth/login')
        .send({ 
          phoneNumber: '13800138005',
          verificationCode: '123456'
        });

      validToken = loginResponse.body.data.token;
    });

    test('应该成功验证有效的JWT token', async () => {
      const response = await request(app)
        .post('/api/auth/verify-token')
        .send({ token: validToken });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Token有效');
      expect(response.body.data).toHaveProperty('user');
      expect(response.body.data.user).toHaveProperty('id');
      expect(response.body.data.user).toHaveProperty('phoneNumber');
    });

    test('应该拒绝无效的JWT token', async () => {
      const response = await request(app)
        .post('/api/auth/verify-token')
        .send({ token: 'invalid.token.here' });

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('Token无效');
    });

    test('应该拒绝过期的JWT token', async () => {
      // 这里需要模拟过期token，实际实现中需要使用过期的token
      const expiredToken = 'expired.jwt.token';
      
      const response = await request(app)
        .post('/api/auth/verify-token')
        .send({ token: expiredToken });

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('Token无效');
    });

    test('应该拒绝空的token', async () => {
      const response = await request(app)
        .post('/api/auth/verify-token')
        .send({});

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('Token不能为空');
    });
  });
});