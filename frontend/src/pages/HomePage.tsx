import React, { useState } from 'react';
import LoginForm from '../components/LoginForm';
import RegisterForm from '../components/RegisterForm';
import authService from '../services/authService';

interface User {
  id: string;
  phoneNumber: string;
  token: string;
}

const HomePage: React.FC = () => {
  const [currentView, setCurrentView] = useState<'login' | 'register'>('login');
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string>('');

  const handleLogin = async (phoneNumber: string, verificationCode: string) => {
    setIsLoading(true);
    setError('');
    
    try {
      const result = await authService.login(phoneNumber, verificationCode);
      
      if (result.success && result.data) {
        setUser({
          id: result.data.user.id,
          phoneNumber: result.data.user.phoneNumber,
          token: result.data.token
        });
        // 保存token到localStorage
        localStorage.setItem('token', result.data.token);
      } else {
        setError(result.message || '登录失败');
      }
    } catch (error) {
      setError('登录失败，请重试');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (phoneNumber: string, verificationCode: string, agreeToTerms: boolean) => {
    setIsLoading(true);
    setError('');
    
    try {
      const result = await authService.register(phoneNumber, verificationCode, agreeToTerms);
      
      if (result.success && result.data) {
        setUser({
          id: result.data.user.id,
          phoneNumber: result.data.user.phoneNumber,
          token: result.data.token
        });
        // 保存token到localStorage
        localStorage.setItem('token', result.data.token);
      } else {
        setError(result.message || '注册失败');
      }
    } catch (error) {
      setError('注册失败，请重试');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendCode = async (phoneNumber: string) => {
    setError('');
    
    try {
      let result;
      
      // 根据当前视图选择不同的验证码发送方法
      if (currentView === 'login') {
        result = await authService.sendLoginVerificationCode(phoneNumber);
      } else {
        result = await authService.sendVerificationCode(phoneNumber);
      }
      
      if (!result.success) {
        setError(result.message || '发送验证码失败');
      }
    } catch (error) {
      setError('发送验证码失败，请重试');
    }
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('token');
    setError('');
  };

  const switchToRegister = () => {
    setCurrentView('register');
    setError('');
  };

  const switchToLogin = () => {
    setCurrentView('login');
    setError('');
  };

  if (user) {
    return (
      <div className="home-page authenticated">
        <header>
          <h1>欢迎来到淘贝</h1>
          <div className="user-info">
            <span>用户: {user.phoneNumber}</span>
            <button onClick={handleLogout}>退出登录</button>
          </div>
        </header>
        <main>
          <p>您已成功登录淘贝系统</p>
        </main>
      </div>
    );
  }

  return (
    <div className="home-page">
      <header>
        <h1>淘贝</h1>
        <nav>
          <button 
            className={currentView === 'login' ? 'active' : ''}
            onClick={switchToLogin}
          >
            登录
          </button>
          <button 
            className={currentView === 'register' ? 'active' : ''}
            onClick={switchToRegister}
          >
            注册
          </button>
        </nav>
      </header>
      
      <main>
        {currentView === 'login' ? (
          <LoginForm
            onSubmit={handleLogin}
            onSendCode={handleSendCode}
            isLoading={isLoading}
            error={error}
          />
        ) : (
          <RegisterForm
            onSubmit={handleRegister}
            onSendCode={handleSendCode}
            isLoading={isLoading}
            error={error}
          />
        )}
      </main>
    </div>
  );
};

export default HomePage;