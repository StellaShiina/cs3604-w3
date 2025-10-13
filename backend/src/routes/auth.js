const express = require('express');
const AuthService = require('../services/authService');

const router = express.Router();

// POST /api/auth/send-code - 发送验证码
router.post('/send-code', async (req, res) => {
  try {
    const { phoneNumber } = req.body;

    if (!phoneNumber) {
      return res.status(400).json({
        success: false,
        message: '手机号不能为空'
      });
    }

    const result = await AuthService.sendVerificationCode(phoneNumber);
    
    if (!result.success) {
      if (result.message.includes('手机号格式不正确')) {
        return res.status(400).json(result);
      }
      if (result.message.includes('请稍后再试')) {
        return res.status(429).json(result);
      }
      return res.status(400).json(result);
    }
    
    res.status(200).json(result);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '服务器内部错误'
    });
  }
});

// POST /api/auth/login - 用户登录
router.post('/login', async (req, res) => {
  try {
    const { phoneNumber, verificationCode } = req.body;

    if (!phoneNumber || !verificationCode) {
      return res.status(400).json({
        success: false,
        message: '请输入正确的手机号码和验证码'
      });
    }

    const result = await AuthService.login(phoneNumber, verificationCode);
    
    if (result.success) {
      res.status(200).json(result);
    } else {
      res.status(400).json(result);
    }
  } catch (error) {
    if (error.message === '手机号格式不正确') {
      return res.status(400).json({
        success: false,
        message: '请输入正确的手机号码和验证码'
      });
    }

    console.error('登录错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器内部错误'
    });
  }
});

// POST /api/auth/verify-token - 验证token
router.post('/verify-token', async (req, res) => {
  try {
    const { token } = req.body;
    
    if (!token) {
      return res.status(400).json({
        success: false,
        message: 'Token不能为空'
      });
    }

    const result = await AuthService.verifyToken(token);
    
    if (result.success) {
      res.status(200).json(result);
    } else {
      res.status(401).json(result);
    }
  } catch (error) {
    console.error('Token验证错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器内部错误'
    });
  }
});

// GET /api/auth/validate-token - 验证token (保持原有接口兼容性)
router.get('/validate-token', async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        valid: false,
        error: 'Token无效或已过期'
      });
    }

    const token = authHeader.substring(7); // 移除 "Bearer " 前缀
    const result = await AuthService.verifyToken(token);
    
    if (result.valid) {
      res.status(200).json({
        valid: true,
        userId: result.userId
      });
    } else {
      res.status(401).json({
        valid: false,
        error: result.error
      });
    }
  } catch (error) {
    console.error('验证token错误:', error);
    res.status(401).json({
      valid: false,
      error: 'Token无效或已过期'
    });
  }
});

module.exports = router;