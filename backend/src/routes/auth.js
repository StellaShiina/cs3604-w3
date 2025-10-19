const express = require('express');
const router = express.Router();
const Database = require('../config/database');
const User = require('../models/User');
const VerificationCode = require('../models/VerificationCode');
const AuthService = require('../services/AuthService');

// 初始化数据库和服务
const database = new Database();
const userModel = new User(database);
const verificationCodeModel = new VerificationCode(database);
const authService = new AuthService(userModel, verificationCodeModel);

// API-POST-SendVerificationCode: 发送验证码接口
router.post('/send-verification-code', async (req, res) => {
  try {
    const { phoneNumber } = req.body;

    // 验证请求参数
    if (!phoneNumber) {
      return res.status(400).json({
        success: false,
        error: '手机号不能为空'
      });
    }

    // 调用服务层发送验证码（注册用）
    const result = await authService.sendVerificationCode(phoneNumber);

    if (result.success) {
      res.status(200).json({
        success: true,
        message: result.message
      });
    } else {
      const statusCode = result.statusCode || 400;
      res.status(statusCode).json({
        success: false,
        error: result.message
      });
    }
  } catch (error) {
    console.error('发送验证码接口错误:', error);
    res.status(500).json({
      success: false,
      error: '服务器内部错误'
    });
  }
});

// API-POST-SendLoginVerificationCode: 发送登录验证码接口
router.post('/send-login-verification-code', async (req, res) => {
  try {
    const { phoneNumber } = req.body;

    // 验证请求参数
    if (!phoneNumber) {
      return res.status(400).json({
        success: false,
        error: '手机号不能为空'
      });
    }

    // 调用服务层发送登录验证码
    const result = await authService.sendLoginVerificationCode(phoneNumber);

    if (result.success) {
      res.status(200).json({
        success: true,
        message: result.message
      });
    } else {
      const statusCode = result.statusCode || 400;
      res.status(statusCode).json({
        success: false,
        error: result.message
      });
    }
  } catch (error) {
    console.error('发送登录验证码接口错误:', error);
    res.status(500).json({
      success: false,
      error: '服务器内部错误'
    });
  }
});

// API-POST-Login: 用户登录接口
router.post('/login', async (req, res) => {
  try {
    const { phoneNumber, verificationCode } = req.body;

    // 验证请求参数
    if (!phoneNumber || !verificationCode) {
      return res.status(400).json({
        success: false,
        error: '手机号和验证码不能为空'
      });
    }

    // 调用服务层登录
    const result = await authService.login(phoneNumber, verificationCode);

    if (result.success) {
      res.status(200).json({
        success: true,
        message: result.message,
        data: result.data
      });
    } else {
      const statusCode = result.statusCode || 400;
      res.status(statusCode).json({
        success: false,
        error: result.message
      });
    }
  } catch (error) {
    console.error('登录接口错误:', error);
    res.status(500).json({
      success: false,
      error: '服务器内部错误'
    });
  }
});

// API-POST-Register: 用户注册接口
router.post('/register', async (req, res) => {
  try {
    const { phoneNumber, verificationCode, agreeToTerms } = req.body;

    // 验证请求参数
    if (!phoneNumber || !verificationCode || agreeToTerms === undefined) {
      return res.status(400).json({
        success: false,
        error: '手机号、验证码和用户协议同意不能为空'
      });
    }

    // 检查是否同意用户协议
    if (!agreeToTerms) {
      return res.status(400).json({
        success: false,
        error: '必须同意用户协议才能注册'
      });
    }

    // 调用服务层注册
    const result = await authService.register(phoneNumber, verificationCode, agreeToTerms);

    if (result.success) {
      res.status(201).json({
        success: true,
        message: result.message,
        data: result.data
      });
    } else {
      const statusCode = result.statusCode || 400;
      res.status(statusCode).json({
        success: false,
        error: result.message
      });
    }
  } catch (error) {
    console.error('注册接口错误:', error);
    res.status(500).json({
      success: false,
      error: '服务器内部错误'
    });
  }
});

module.exports = router;