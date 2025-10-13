const request = require('supertest');
const app = require('../../src/app');

describe('Authentication Routes', () => {
  
  describe('POST /api/auth/send-verification-code', () => {
    
    // 基于 API-POST-SendVerificationCode 的验收标准
    it('应该在手机号格式正确时生成6位验证码并存储到数据库', async () => {
      const response = await request(app)
        .post('/api/auth/send-verification-code')
        .send({ phoneNumber: '13812345678' });
      
      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('message', '验证码已发送');
      expect(response.body).toHaveProperty('countdown', 60);
      
      // TODO: 验证验证码是否在控制台打印
      // TODO: 验证验证码是否存储到数据库
      // TODO: 验证验证码是否为6位数字
    });

    it('应该在手机号格式错误时返回400错误', async () => {
      const response = await request(app)
        .post('/api/auth/send-verification-code')
        .send({ phoneNumber: '123' });
      
      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error', '请输入正确的手机号码');
    });

    it('应该返回60秒倒计时信息', async () => {
      const response = await request(app)
        .post('/api/auth/send-verification-code')
        .send({ phoneNumber: '13812345678' });
      
      expect(response.status).toBe(200);
      expect(response.body.countdown).toBe(60);
    });

    it('应该在请求过于频繁时返回429错误', async () => {
      // 连续发送两次请求
      await request(app)
        .post('/api/auth/send-verification-code')
        .send({ phoneNumber: '13812345678' });
      
      const response = await request(app)
        .post('/api/auth/send-verification-code')
        .send({ phoneNumber: '13812345678' });
      
      expect(response.status).toBe(429);
      expect(response.body).toHaveProperty('error', '请求过于频繁，请稍后再试');
    });
  });

  describe('POST /api/auth/login', () => {
    
    // 基于 API-POST-Login 的验收标准
    it('应该在手机号未注册时返回404错误', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({ 
          phoneNumber: '13999999999', 
          verificationCode: '123456' 
        });
      
      expect(response.status).toBe(404);
      expect(response.body).toHaveProperty('error', '该手机号未注册，请先完成注册');
    });

    it('应该在验证码错误时返回400错误', async () => {
      // 假设这个手机号已注册
      const response = await request(app)
        .post('/api/auth/login')
        .send({ 
          phoneNumber: '13812345678', 
          verificationCode: '000000' 
        });
      
      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error', '验证码错误');
    });

    it('应该在验证码过期时返回401错误', async () => {
      // 使用过期的验证码 654321
      const response = await request(app)
        .post('/api/auth/login')
        .send({ 
          phoneNumber: '13812345678', 
          verificationCode: '654321' 
        });
      
      expect(response.status).toBe(401);
      expect(response.body).toHaveProperty('error', '验证码已过期');
    });

    it('应该在验证成功时返回登录令牌和用户信息', async () => {
      // 假设这个手机号已注册且验证码正确
      const response = await request(app)
        .post('/api/auth/login')
        .send({ 
          phoneNumber: '13812345678', 
          verificationCode: '123456' 
        });
      
      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('message', '登录成功');
      expect(response.body).toHaveProperty('token');
      expect(response.body).toHaveProperty('userId');
      expect(typeof response.body.token).toBe('string');
      expect(typeof response.body.userId).toBe('string');
    });
  });
});