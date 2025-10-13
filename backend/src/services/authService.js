const jwt = require('jsonwebtoken');
const { UserModel } = require('../models/User');
const database = require('../models/database');

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '24h';

// 频率限制存储
const rateLimitMap = new Map();

class AuthService {
  static async sendVerificationCode(phoneNumber) {
    try {
      // 验证手机号格式
      if (!this.validatePhoneNumber(phoneNumber)) {
        return { success: false, message: '手机号格式不正确' };
      }

      // 检查频率限制
      const now = Date.now();
      const lastSent = rateLimitMap.get(phoneNumber);
      if (lastSent && (now - lastSent) < 60000) { // 60秒内不能重复发送
        return { success: false, message: '请求过于频繁，请稍后再试' };
      }

      // 生成验证码
      const code = process.env.NODE_ENV === 'test' ? '123456' : this.generateVerificationCode();
      const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5分钟后过期

      // 保存验证码到数据库
      await database.saveVerificationCode(phoneNumber, code, expiresAt);

      // 更新频率限制
      rateLimitMap.set(phoneNumber, now);

      // 模拟发送短信（实际项目中这里会调用短信服务）
      console.log(`验证码已发送到 ${phoneNumber}: ${code}`);

      return { success: true, message: '验证码发送成功' };
    } catch (error) {
      return { success: false, message: error.message };
    }
  }

  static async login(phoneNumber, verificationCode) {
    // 验证手机号格式
    if (!this.validatePhoneNumber(phoneNumber)) {
      throw new Error('手机号格式不正确');
    }

    // 验证验证码
    const verificationResult = await database.verifyCode(phoneNumber, verificationCode);
    if (!verificationResult) {
      return { success: false, message: '验证码错误' };
    }
    
    if (verificationResult.expired) {
      return { success: false, message: '验证码已过期' };
    }

    // 查找或创建用户
    let user = await database.findUserByPhone(phoneNumber);
    if (!user) {
      user = await database.createUser(phoneNumber);
    }

    // 生成JWT token
    const token = this.generateJWT({
      userId: user.id,
      phoneNumber: user.phone_number
    });

    return {
      success: true,
      message: '登录成功',
      data: {
        user: {
          id: user.id,
          phoneNumber: user.phone_number
        },
        token: token
      }
    };
  }

  static async verifyToken(token) {
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      
      return {
        success: true,
        message: 'Token有效',
        data: {
          user: {
            id: decoded.userId || decoded.id,
            phoneNumber: decoded.phoneNumber
          }
        }
      };
    } catch (error) {
      if (error.name === 'TokenExpiredError') {
        return { 
          success: false, 
          message: 'Token已过期' 
        };
      }
      return { 
        success: false, 
        message: 'Token无效或已过期' 
      };
    }
  }

  static generateJWT(payload, expiresIn = JWT_EXPIRES_IN) {
    // 如果传入的是对象，直接使用；如果是字符串或数字，作为userId处理
    const tokenPayload = typeof payload === 'object' ? payload : { userId: payload };
    
    return jwt.sign(
      tokenPayload,
      JWT_SECRET,
      { expiresIn: expiresIn }
    );
  }

  static validatePhoneNumber(phoneNumber) {
    if (!phoneNumber) return false;
    const phoneRegex = /^1[3-9]\d{9}$/;
    return phoneRegex.test(phoneNumber);
  }

  static generateVerificationCode() {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  // 清理过期的频率限制记录
  static cleanupRateLimit() {
    const now = Date.now();
    for (const [phoneNumber, timestamp] of rateLimitMap.entries()) {
      if (now - timestamp > 300000) { // 5分钟后清理
        rateLimitMap.delete(phoneNumber);
      }
    }
  }

  // 清理所有数据（用于测试）
  static async clearAll() {
    await UserModel.clear();
    database.close();
    database.connect();
    rateLimitMap.clear();
  }
}

module.exports = AuthService;