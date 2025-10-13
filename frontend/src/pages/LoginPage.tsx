import React, { useState } from 'react';
import LoginForm from '../components/LoginForm';
import { authService } from '../services/authService';

const LoginPage: React.FC = () => {
  const [loginMessage, setLoginMessage] = useState('');
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const handleLoginSuccess = (token: string) => {
    setLoginMessage('登录成功！');
    setIsLoggedIn(true);
    console.log('登录成功，Token:', token);
  };

  const handleLoginError = (error: string) => {
    setLoginMessage(`登录失败: ${error}`);
    setIsLoggedIn(false);
  };

  const handleLogout = () => {
    authService.logout();
    setIsLoggedIn(false);
    setLoginMessage('');
  };

  return (
    <div className="login-page">
      <div className="login-container">
        <div className="login-header">
          <h1>淘贝</h1>
          <p>手机登录</p>
        </div>

        {!isLoggedIn ? (
          <>
            <LoginForm
              onLoginSuccess={handleLoginSuccess}
              onLoginError={handleLoginError}
            />
            
            {loginMessage && (
              <div className={`message ${loginMessage.includes('成功') ? 'success' : 'error'}`}>
                {loginMessage}
              </div>
            )}
          </>
        ) : (
          <div className="login-success">
            <div className="success-message">
              <h2>登录成功！</h2>
              <p>欢迎使用淘贝</p>
            </div>
            <button 
              className="logout-btn"
              onClick={handleLogout}
            >
              退出登录
            </button>
          </div>
        )}

        <div className="login-footer">
          <div className="other-login-methods">
            <span>其他登录方式</span>
            <div className="qr-code-placeholder">
              <div className="qr-code">
                <div className="qr-inner">二维码登录</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;