const request = require('supertest');
const app = require('../../src/app');

describe('Auth Routes', () => {
  describe('POST /api/auth/send-verification-code', () => {
    test('应该成功发送验证码', async () => {
      const phoneNumber = '13800138000';

      const response = await request(app)
        .post('/api/auth/send-verification-code')
        .send({ phoneNumber });

      // 验收标准：成功时返回200状态码和成功消息
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('验证码发送成功');
    });

    test('应该拒绝无效的手机号格式', async () => {
      const invalidPhone = 'invalid-phone';

      const response = await request(app)
        .post('/api/auth/send-verification-code')
        .send({ phoneNumber: invalidPhone });

      // 验收标准：无效手机号返回400状态码和错误消息
      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('手机号格式不正确');
    });

    test('应该拒绝缺少手机号的请求', async () => {
      const response = await request(app)
        .post('/api/auth/send-verification-code')
        .send({});

      // 验收标准：缺少必需参数返回400状态码
      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('手机号不能为空');
    });

    test('应该限制验证码发送频率', async () => {
      const phoneNumber = '13800138001';

      // 第一次发送
      await request(app)
        .post('/api/auth/send-verification-code')
        .send({ phoneNumber });

      // 立即再次发送
      const response = await request(app)
        .post('/api/auth/send-verification-code')
        .send({ phoneNumber });

      // 验收标准：频率限制返回429状态码
      expect(response.status).toBe(429);
      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('验证码发送过于频繁，请稍后再试');
    });
  });

  describe('POST /api/auth/login', () => {
    it('应该成功登录已存在的用户', async () => {
      // 使用同一个手机号进行注册和登录
      const phoneNumber = '13800138040';
      const verificationCode = '123456';

      // 1. 先发送验证码
      const sendCodeResponse = await request(app)
        .post('/api/auth/send-verification-code')
        .send({ phoneNumber });
      
      expect(sendCodeResponse.status).toBe(200);
      
      // 等待验证码保存完成
      await new Promise(resolve => setTimeout(resolve, 500));

      // 2. 注册用户
      const registerResponse = await request(app)
        .post('/api/auth/register')
        .send({
          phoneNumber,
          verificationCode,
          agreeToTerms: true
        });

      expect(registerResponse.status).toBe(201);
      
      // 等待注册完成和频率限制重置
      await new Promise(resolve => setTimeout(resolve, 61000));

      // 3. 为已注册用户发送登录验证码
      const sendLoginCodeResponse = await request(app)
        .post('/api/auth/send-verification-code')
        .send({ phoneNumber });
      
      expect(sendLoginCodeResponse.status).toBe(200);
      
      // 等待验证码保存完成
      await new Promise(resolve => setTimeout(resolve, 500));

      // 4. 执行登录
      const loginResponse = await request(app)
        .post('/api/auth/login')
        .send({
          phoneNumber,
          verificationCode: '123456'
        });

      console.log('Login response:', loginResponse.status, loginResponse.body);

      // 验收标准：成功登录返回200状态码、用户信息和JWT token
      expect(loginResponse.status).toBe(200);
      expect(loginResponse.body.success).toBe(true);
      expect(loginResponse.body.data.user).toBeDefined();
      expect(loginResponse.body.data.user.id).toBeDefined();
      expect(loginResponse.body.data.user.phoneNumber).toBe(phoneNumber);
      expect(loginResponse.body.data.token).toBeDefined();
      
      // 验证JWT token格式
      const token = loginResponse.body.data.token;
      expect(token).toMatch(/^[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+$/);
    }, 70000); // 增加超时时间到70秒

    test('应该拒绝错误的验证码', async () => {
      const phoneNumber = '13800138003';
      const wrongCode = '000000';

      // 先注册一个用户
      await request(app)
        .post('/api/auth/send-verification-code')
        .send({ phoneNumber });

      // 等待数据库操作完成
      await new Promise(resolve => setTimeout(resolve, 100));
      
      // 从数据库获取实际的验证码
      const Database = require('../../src/config/database');
      const database = new Database();
      
      // 等待数据库初始化完成
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const getCodeSql = 'SELECT code FROM verification_codes WHERE phone_number = ? ORDER BY created_at DESC LIMIT 1';
      const codeRow = await new Promise((resolve, reject) => {
        database.getDb().get(getCodeSql, [phoneNumber], (err, row) => {
          if (err) reject(err);
          else resolve(row);
        });
      });
      
      const verificationCode = codeRow ? codeRow.code : '123456';

      // 先注册用户
      await request(app)
        .post('/api/auth/register')
        .send({ phoneNumber, verificationCode, agreeToTerms: true });

      // 然后用错误的验证码登录
      const response = await request(app)
        .post('/api/auth/login')
        .send({ phoneNumber, verificationCode: wrongCode });

      // 验收标准：错误验证码返回400状态码
      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('验证码错误或已过期');
    });

    test('应该拒绝不存在的用户登录', async () => {
      const phoneNumber = '13800138004';

      // 先发送验证码
      await request(app)
        .post('/api/auth/send-verification-code')
        .send({ phoneNumber });

      // 等待数据库操作完成
      await new Promise(resolve => setTimeout(resolve, 100));
      
      // 从数据库获取实际的验证码
      const Database = require('../../src/config/database');
      const database = new Database();
      
      // 等待数据库初始化完成
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const getCodeSql = 'SELECT code FROM verification_codes WHERE phone_number = ? ORDER BY created_at DESC LIMIT 1';
      const codeRow = await new Promise((resolve, reject) => {
        database.getDb().get(getCodeSql, [phoneNumber], (err, row) => {
          if (err) reject(err);
          else resolve(row);
        });
      });
      
      const verificationCode = codeRow ? codeRow.code : '123456';

      const response = await request(app)
        .post('/api/auth/login')
        .send({ phoneNumber, verificationCode });

      console.log('Login response:', response.status, response.body);

      // 验收标准：用户不存在返回404状态码
      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('用户不存在，请先注册');
    });

    test('应该拒绝缺少必需参数的请求', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({ phoneNumber: '13800138005' }); // 缺少验证码

      // 验收标准：缺少必需参数返回400状态码
      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('手机号和验证码不能为空');
    });
  });

  describe('POST /api/auth/register', () => {
    test('应该成功注册新用户', async () => {
      const phoneNumber = '13800138006';
      const agreeToTerms = true;

      // 先发送验证码
      console.log('测试 - 发送验证码');
      const sendCodeResponse = await request(app)
        .post('/api/auth/send-verification-code')
        .send({ phoneNumber });

      console.log('测试 - 发送验证码响应:', sendCodeResponse.status, sendCodeResponse.body);

      // 等待数据库操作完成
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // 从数据库获取实际的验证码
      const Database = require('../../src/config/database');
      const database = new Database();
      
      // 等待数据库初始化完成
      await database.init();
      
      const getCodeSql = 'SELECT code FROM verification_codes WHERE phone_number = ? ORDER BY created_at DESC LIMIT 1';
      const codeRow = await new Promise((resolve, reject) => {
        database.getDb().get(getCodeSql, [phoneNumber], (err, row) => {
          if (err) reject(err);
          else resolve(row);
        });
      });
      
      const verificationCode = codeRow ? codeRow.code : '123456'; // 如果获取失败则使用默认值

      console.log('注册测试 - 验证码:', verificationCode);
      console.log('注册测试 - 数据库中的验证码记录:', codeRow);

      const response = await request(app)
        .post('/api/auth/register')
        .send({ phoneNumber, verificationCode, agreeToTerms });

      console.log('注册测试 - 响应状态:', response.status);
      console.log('注册测试 - 响应内容:', response.body);

      // 验收标准：成功注册返回201状态码、用户信息和JWT token
      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.user).toBeDefined();
      expect(response.body.data.user.id).toBeDefined();
      expect(response.body.data.user.phoneNumber).toBe(phoneNumber);
      expect(response.body.data.token).toBeDefined();
      expect(typeof response.body.data.token).toBe('string');
    });

    test('应该拒绝重复注册', async () => {
      const phoneNumber = '13800138007';
      const agreeToTerms = true;

      // 先发送验证码
      const codeResponse = await request(app)
        .post('/api/auth/send-verification-code')
        .send({ phoneNumber });
      
      // 等待数据库操作完成
      await new Promise(resolve => setTimeout(resolve, 100));
      
      // 从数据库获取实际的验证码
      const Database = require('../../src/config/database');
      const database = new Database();
      
      // 等待数据库初始化完成
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const getCodeSql = 'SELECT code FROM verification_codes WHERE phone_number = ? ORDER BY created_at DESC LIMIT 1';
      const codeRow = await new Promise((resolve, reject) => {
        database.getDb().get(getCodeSql, [phoneNumber], (err, row) => {
          if (err) reject(err);
          else resolve(row);
        });
      });
      
      const verificationCode = codeRow ? codeRow.code : '123456'; // 如果获取失败则使用默认值
      
      const firstRegister = await request(app)
        .post('/api/auth/register')
        .send({ phoneNumber, verificationCode, agreeToTerms });
      
      console.log('First register response:', firstRegister.status, firstRegister.body);

      // 等待一秒，然后再次发送验证码
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      await request(app)
        .post('/api/auth/send-verification-code')
        .send({ phoneNumber });

      // 等待数据库操作完成
      await new Promise(resolve => setTimeout(resolve, 100));

      // 获取新的验证码
      const newCodeRow = await new Promise((resolve, reject) => {
        database.getDb().get(getCodeSql, [phoneNumber], (err, row) => {
          if (err) reject(err);
          else resolve(row);
        });
      });
      
      const newVerificationCode = newCodeRow ? newCodeRow.code : '123456'; // 如果获取失败则使用默认值

      const response = await request(app)
        .post('/api/auth/register')
        .send({ phoneNumber, verificationCode: newVerificationCode, agreeToTerms });

      console.log('Second register response:', response.status, response.body);

      // 验收标准：重复注册返回409状态码
      expect(response.status).toBe(409);
      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('用户已存在');
    });

    test('应该拒绝未同意用户协议的注册', async () => {
      const phoneNumber = '13800138008';
      const verificationCode = '123456';
      const agreeToTerms = false;

      const response = await request(app)
        .post('/api/auth/register')
        .send({ phoneNumber, verificationCode, agreeToTerms });

      // 验收标准：未同意协议返回400状态码
      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('必须同意用户协议才能注册');
    });

    test('应该拒绝错误的验证码', async () => {
      const phoneNumber = '13800138009';
      const wrongCode = '000000';
      const agreeToTerms = true;

      const response = await request(app)
        .post('/api/auth/register')
        .send({ phoneNumber, verificationCode: wrongCode, agreeToTerms });

      // 验收标准：错误验证码返回400状态码
      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('验证码错误或已过期');
    });

    test('应该拒绝缺少必需参数的请求', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({ phoneNumber: '13800138010' }); // 缺少验证码和协议同意

      // 验收标准：缺少必需参数返回400状态码
      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('手机号、验证码和用户协议同意不能为空');
    });
  });
});