const express = require('express');
const Database = require('../models/database');
const jwt = require('jsonwebtoken');
const router = express.Router();

const db = new Database();

// 手机号格式验证函数
function validatePhoneNumber(phoneNumber) {
  const phoneRegex = /^1[3-9]\d{9}$/;
  return phoneRegex.test(phoneNumber);
}

// 生成6位验证码
function generateVerificationCode() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

// 存储请求频率限制
const requestLimits = new Map();

// API-POST-SendVerificationCode
router.post('/send-verification-code', async (req, res) => {
  try {
    const { phoneNumber } = req.body;
    
    // 验证手机号格式
    if (!validatePhoneNumber(phoneNumber)) {
      return res.status(400).json({ error: '请输入正确的手机号码' });
    }
    
    // 检查请求频率限制
    const now = Date.now();
    const lastRequest = requestLimits.get(phoneNumber);
    if (lastRequest && now - lastRequest < 60000) {
      return res.status(429).json({ error: '请求过于频繁，请稍后再试' });
    }
    
    // 生成验证码
    const code = generateVerificationCode();
    
    // 存储验证码到数据库
    await db.storeVerificationCode(phoneNumber, code);
    
    // 记录请求时间
    requestLimits.set(phoneNumber, now);
    
    // 开发环境下在控制台打印验证码
    if (process.env.NODE_ENV !== 'production') {
      console.log(`验证码发送到 ${phoneNumber}: ${code}`);
    }
    
    res.status(200).json({ 
      message: '验证码已发送', 
      countdown: 60 
    });
    
  } catch (error) {
    console.error('发送验证码错误:', error);
    res.status(500).json({ error: '服务器内部错误' });
  }
});

// API-POST-Login
router.post('/login', async (req, res) => {
  try {
    const { phoneNumber, verificationCode } = req.body;
    
    // 验证手机号格式
    if (!validatePhoneNumber(phoneNumber)) {
      return res.status(400).json({ error: '请输入正确的手机号码' });
    }
    
    // 检查用户是否已注册
    const user = await db.findUserByPhone(phoneNumber);
    if (!user) {
      return res.status(404).json({ error: '该手机号未注册，请先完成注册' });
    }
    
    // 验证验证码
    const codeResult = await db.verifyCode(phoneNumber, verificationCode);
    if (!codeResult.valid) {
      if (codeResult.reason === 'expired') {
        return res.status(401).json({ error: '验证码已过期' });
      } else {
        return res.status(400).json({ error: '验证码错误' });
      }
    }
    
    // 生成JWT令牌
    const token = jwt.sign(
      { userId: user.id, phoneNumber: user.phone_number },
      process.env.JWT_SECRET || 'default-secret',
      { expiresIn: '24h' }
    );
    
    res.status(200).json({
      message: '登录成功',
      token: token,
      userId: user.id.toString()
    });
    
  } catch (error) {
    console.error('登录错误:', error);
    res.status(500).json({ error: '服务器内部错误' });
  }
});

module.exports = router;