import React, { useState } from 'react';
import PhoneNumberInput from '../components/PhoneNumberInput';
import VerificationCodeInput from '../components/VerificationCodeInput';
import './LoginPage.css';

const LoginPage: React.FC = () => {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [isPhoneValid, setIsPhoneValid] = useState(false);
  const [isCodeValid, setIsCodeValid] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [loginType, setLoginType] = useState<'sms' | 'password'>('sms');

  const handleSendCode = async () => {
    if (!isPhoneValid) return;
    
    setLoading(true);
    setError('');
    
    try {
      const response = await fetch('/api/auth/send-verification-code', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ phoneNumber }),
      });
      
      const data = await response.json();
      
      if (response.ok) {
        setCountdown(60);
        const timer = setInterval(() => {
          setCountdown((prev) => {
            if (prev <= 1) {
              clearInterval(timer);
              return 0;
            }
            return prev - 1;
          });
        }, 1000);
      } else {
        setError(data.error || '发送验证码失败');
      }
    } catch (err) {
      setError('网络错误，请重试');
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async () => {
    if (!isPhoneValid || !isCodeValid) return;
    
    setLoading(true);
    setError('');
    
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ phoneNumber, verificationCode }),
      });
      
      const data = await response.json();
      
      if (response.ok) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('userId', data.userId);
        // 登录成功，可以跳转到主页
        console.log('登录成功:', data);
      } else {
        setError(data.error || '登录失败');
      }
    } catch (err) {
      setError('网络错误，请重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-content">
        {/* 左侧二维码登录 */}
        <div className="qr-login-section">
          <h2>手机扫码登录</h2>
          <div className="qr-code">
            <div className="qr-placeholder">
              {/* 这里可以放置实际的二维码 */}
              <div className="qr-grid">
                {Array.from({ length: 100 }).map((_, i) => (
                  <div key={i} className={`qr-dot ${Math.random() > 0.5 ? 'filled' : ''}`}></div>
                ))}
              </div>
            </div>
          </div>
          <p className="qr-tip">打开淘宝APP一点击右上角扫一扫</p>
          <div className="qr-footer">
            <span>怎么扫码登录？</span>
          </div>
        </div>

        {/* 右侧表单登录 */}
        <div className="form-login-section">
          <div className="login-tabs">
            <button 
              className={`tab-button ${loginType === 'password' ? 'active' : ''}`}
              onClick={() => setLoginType('password')}
            >
              密码登录
            </button>
            <button 
              className={`tab-button ${loginType === 'sms' ? 'active' : ''}`}
              onClick={() => setLoginType('sms')}
            >
              短信登录
            </button>
          </div>

          <div className="login-form">
            <div className="phone-input-container">
              <PhoneNumberInput
                value={phoneNumber}
                onChange={setPhoneNumber}
                onValidationChange={setIsPhoneValid}
                placeholder="请输入手机号"
              />
            </div>

            {loginType === 'sms' ? (
              <div className="code-input-container">
                <VerificationCodeInput
                  value={verificationCode}
                  onChange={setVerificationCode}
                  onValidationChange={setIsCodeValid}
                  placeholder="请输入验证码"
                />
                <button
                  className="get-code-btn"
                  onClick={handleSendCode}
                  disabled={!isPhoneValid || countdown > 0 || loading}
                >
                  {countdown > 0 ? `${countdown}s` : '获取验证码'}
                </button>
              </div>
            ) : (
              <div className="password-input-container">
                <input
                  type="password"
                  className="password-input"
                  placeholder="请输入密码"
                />
              </div>
            )}

            {error && <div className="error-message">{error}</div>}

            <button
              className="login-btn"
              onClick={handleLogin}
              disabled={!isPhoneValid || (loginType === 'sms' && !isCodeValid) || loading}
            >
              {loading ? '登录中...' : '登录'}
            </button>

            <div className="login-footer">
              <div className="social-login">
                <span className="social-icon qq">QQ</span>
                <span className="social-icon weibo">微博</span>
              </div>
              <div className="register-links">
                <span>忘记账号</span>
                <span>免费注册</span>
              </div>
            </div>

            <div className="agreement">
              <label>
                <input type="checkbox" defaultChecked />
                已阅读并同意淘宝网下列协议：
                <a href="#">《淘宝服务协议》</a>、
                <a href="#">《隐私权政策》</a>、
                <a href="#">《法律声明》</a>、
                <a href="#">《支付宝服务协议》</a>
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;