const jwt = require('jsonwebtoken');

class AuthService {
  constructor(userModel, verificationCodeModel) {
    this.userModel = userModel;
    this.verificationCodeModel = verificationCodeModel;
    this.jwtSecret = process.env.JWT_SECRET || 'taobei-secret-key';
    this.sendCodeLimits = new Map(); // 存储发送验证码的频率限制
  }

  // 发送验证码服务 - 用于注册
  async sendVerificationCode(phoneNumber) {
    try {
      // 验证手机号格式
      if (!this.validatePhoneNumber(phoneNumber)) {
        return {
          success: false,
          message: '手机号格式不正确',
          statusCode: 400
        };
      }

      // 检查用户是否已存在（注册场景下，已存在的用户不能再注册）
      const existingUser = await this.userModel.findByPhone(phoneNumber);
      if (existingUser) {
        return {
          success: false,
          message: '该手机号已注册，请直接登录',
          statusCode: 409
        };
      }

      // 检查发送频率限制（60秒内只能发送一次）
      const now = Date.now();
      const lastSendTime = this.sendCodeLimits.get(phoneNumber);
      if (lastSendTime && now - lastSendTime < 60000) {
        return {
          success: false,
          message: '验证码发送过于频繁，请稍后再试',
          statusCode: 429
        };
      }

      // 生成验证码
      const code = this.verificationCodeModel.generateCode();
      console.log(`AuthService - 生成验证码: ${code} for ${phoneNumber}`);
      
      // 保存验证码到数据库
      const saved = await this.verificationCodeModel.save(phoneNumber, code);
      console.log(`AuthService - 验证码保存结果: ${saved}`);
      
      if (!saved) {
        return {
          success: false,
          message: '验证码保存失败'
        };
      }

      // 记录发送时间
      this.sendCodeLimits.set(phoneNumber, now);

      // 在实际项目中，这里应该调用短信服务发送验证码
      // 为了测试方便，我们在控制台输出验证码
      console.log(`验证码已发送到 ${phoneNumber}: ${code}`);

      return {
        success: true,
        message: '验证码发送成功'
      };
    } catch (error) {
      console.error('发送验证码失败:', error);
      return {
        success: false,
        message: '验证码发送失败'
      };
    }
  }

  // 发送登录验证码服务 - 用于登录
  async sendLoginVerificationCode(phoneNumber) {
    try {
      // 验证手机号格式
      if (!this.validatePhoneNumber(phoneNumber)) {
        return {
          success: false,
          message: '手机号格式不正确',
          statusCode: 400
        };
      }

      // 检查用户是否存在（登录场景下，只有已注册用户才能获取验证码）
      const existingUser = await this.userModel.findByPhone(phoneNumber);
      if (!existingUser) {
        return {
          success: false,
          message: '该手机号未注册，请先注册',
          statusCode: 404
        };
      }

      // 检查发送频率限制（60秒内只能发送一次）
      const now = Date.now();
      const lastSendTime = this.sendCodeLimits.get(phoneNumber);
      if (lastSendTime && now - lastSendTime < 60000) {
        return {
          success: false,
          message: '验证码发送过于频繁，请稍后再试',
          statusCode: 429
        };
      }

      // 生成验证码
      const code = this.verificationCodeModel.generateCode();
      console.log(`AuthService - 生成登录验证码: ${code} for ${phoneNumber}`);
      
      // 保存验证码到数据库
      const saved = await this.verificationCodeModel.save(phoneNumber, code);
      console.log(`AuthService - 登录验证码保存结果: ${saved}`);
      
      if (!saved) {
        return {
          success: false,
          message: '验证码保存失败'
        };
      }

      // 记录发送时间
      this.sendCodeLimits.set(phoneNumber, now);

      // 在实际项目中，这里应该调用短信服务发送验证码
      // 为了测试方便，我们在控制台输出验证码
      console.log(`登录验证码已发送到 ${phoneNumber}: ${code}`);

      return {
        success: true,
        message: '验证码发送成功'
      };
    } catch (error) {
      console.error('发送登录验证码失败:', error);
      return {
        success: false,
        message: '验证码发送失败'
      };
    }
  }

  // 用户登录服务
  async login(phoneNumber, verificationCode) {
    try {
      console.log('登录服务 - 输入参数:', { phoneNumber, verificationCode });
      
      // 验证输入参数
      if (!phoneNumber || !verificationCode) {
        return {
          success: false,
          message: '手机号和验证码不能为空'
        };
      }

      // 验证手机号格式
      if (!this.validatePhoneNumber(phoneNumber)) {
        return {
          success: false,
          message: '手机号格式不正确'
        };
      }

      console.log('登录服务 - 开始验证验证码');
      // 验证验证码
      const isValidCode = await this.verificationCodeModel.verify(phoneNumber, verificationCode);
      console.log('登录服务 - 验证码验证结果:', isValidCode);
      if (!isValidCode) {
        return {
          success: false,
          message: '验证码错误或已过期'
        };
      }

      console.log('登录服务 - 查找用户');
      // 查找用户
      const user = await this.userModel.findByPhone(phoneNumber);
      console.log('登录服务 - 用户查找结果:', user);
      if (!user) {
        return {
          success: false,
          statusCode: 404,
          message: '用户不存在，请先注册'
        };
      }

      // 生成JWT token
      const token = this.generateToken(user.id);

      return {
        success: true,
        message: '登录成功',
        data: {
          token,
          user: {
            id: user.id,
            phoneNumber: user.phoneNumber
          }
        }
      };
    } catch (error) {
      console.error('登录失败:', error);
      return {
        success: false,
        message: '登录失败'
      };
    }
  }

  // 用户注册服务
  async register(phoneNumber, verificationCode, agreeToTerms) {
    try {
      console.log('注册服务 - 输入参数:', { phoneNumber, verificationCode, agreeToTerms });
      
      // 验证输入参数
      if (!phoneNumber || !verificationCode || !agreeToTerms) {
        console.log('注册服务 - 参数验证失败');
        return {
          success: false,
          message: '手机号、验证码和用户协议同意不能为空'
        };
      }

      // 验证手机号格式
      if (!this.validatePhoneNumber(phoneNumber)) {
        console.log('注册服务 - 手机号格式验证失败');
        return {
          success: false,
          message: '手机号格式不正确'
        };
      }

      // 检查是否同意用户协议
      if (!agreeToTerms) {
        console.log('注册服务 - 用户协议未同意');
        return {
          success: false,
          message: '必须同意用户协议才能注册'
        };
      }

      // 检查用户是否已存在（在验证码验证之前）
      console.log('注册服务 - 检查用户是否存在');
      const existingUser = await this.userModel.findByPhone(phoneNumber);
      console.log('注册服务 - 用户存在检查结果:', !!existingUser);
      if (existingUser) {
        return {
          success: false,
          message: '用户已存在',
          statusCode: 409
        };
      }

      // 验证验证码
      console.log('注册服务 - 开始验证验证码');
      const isValidCode = await this.verificationCodeModel.verify(phoneNumber, verificationCode);
      console.log('注册服务 - 验证码验证结果:', isValidCode);
      if (!isValidCode) {
        return {
          success: false,
          message: '验证码错误或已过期'
        };
      }

      // 创建新用户
      console.log('注册服务 - 创建新用户');
      const newUser = await this.userModel.create(phoneNumber);
      console.log('注册服务 - 用户创建成功:', newUser);
      
      // 生成JWT token
      const token = this.generateToken(newUser.id);

      return {
        success: true,
        message: '注册成功',
        data: {
          token,
          user: {
            id: newUser.id,
            phoneNumber: newUser.phoneNumber
          }
        }
      };
    } catch (error) {
      console.error('注册失败:', error);
      return {
        success: false,
        message: error.message || '注册失败'
      };
    }
  }

  // 生成JWT token
  generateToken(userId) {
    try {
      return jwt.sign(
        { userId, timestamp: Date.now() },
        this.jwtSecret,
        { expiresIn: '7d' }
      );
    } catch (error) {
      console.error('生成token失败:', error);
      return null;
    }
  }

  // 验证手机号格式
  validatePhoneNumber(phoneNumber) {
    return phoneNumber && /^1[3-9]\d{9}$/.test(phoneNumber);
  }
}

module.exports = AuthService;