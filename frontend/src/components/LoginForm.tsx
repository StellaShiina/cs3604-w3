import React, { useState } from 'react';
import PhoneInput from './PhoneInput';
import VerificationCodeInput from './VerificationCodeInput';
import { authService } from '../services/authService';

interface LoginFormProps {
  onLoginSuccess?: (token: string) => void;
  onLoginError?: (error: string) => void;
}

const LoginForm: React.FC<LoginFormProps> = ({
  onLoginSuccess,
  onLoginError
}) => {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [isPhoneValid, setIsPhoneValid] = useState(false);
  const [isCodeValid, setIsCodeValid] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSendingCode, setIsSendingCode] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [errorMessage, setErrorMessage] = useState('');

  // 处理手机号验证
  const handlePhoneValidation = (isValid: boolean, errorMessage?: string) => {
    setIsPhoneValid(isValid);
    if (errorMessage) {
      setErrorMessage(errorMessage);
    } else {
      setErrorMessage('');
    }
  };

  // 处理验证码验证
  const handleCodeValidation = (isValid: boolean, errorMessage?: string) => {
    setIsCodeValid(isValid);
    if (errorMessage) {
      setErrorMessage(errorMessage);
    } else {
      setErrorMessage('');
    }
  };

  // 发送验证码
  const handleSendCode = async () => {
    if (!isPhoneValid || !phoneNumber) {
      setErrorMessage('请输入正确的手机号');
      return;
    }

    setIsSendingCode(true);
    setErrorMessage('');

    try {
      await authService.sendVerificationCode(phoneNumber);
      
      // 开始倒计时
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
      
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : '发送验证码失败');
    } finally {
      setIsSendingCode(false);
    }
  };

  // 处理登录
  const handleLogin = async () => {
    if (!isPhoneValid || !phoneNumber) {
      setErrorMessage('请输入正确的手机号');
      return;
    }

    if (!isCodeValid || !verificationCode) {
      setErrorMessage('请输入正确的验证码');
      return;
    }

    setIsLoading(true);
    setErrorMessage('');

    try {
      const response = await authService.login(phoneNumber, verificationCode);
      
      if (response.success && response.token) {
        onLoginSuccess?.(response.token);
      } else {
        setErrorMessage(response.message || '登录失败');
        onLoginError?.(response.message || '登录失败');
      }
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : '登录失败';
      setErrorMessage(errorMsg);
      onLoginError?.(errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  const canSendCode = isPhoneValid && phoneNumber && countdown === 0 && !isSendingCode;
  const canLogin = isPhoneValid && isCodeValid && phoneNumber && verificationCode && !isLoading;

  return (
    <div className="login-form">
      <div className="form-group">
        <PhoneInput
          value={phoneNumber}
          onChange={setPhoneNumber}
          onValidation={handlePhoneValidation}
          disabled={isLoading}
        />
      </div>

      <div className="form-group">
        <div className="verification-code-group">
          <VerificationCodeInput
            value={verificationCode}
            onChange={setVerificationCode}
            onValidation={handleCodeValidation}
            disabled={isLoading}
          />
          <button
            type="button"
            className={`send-code-btn ${!canSendCode ? 'disabled' : ''}`}
            onClick={handleSendCode}
            disabled={!canSendCode}
          >
            {isSendingCode ? '发送中...' : countdown > 0 ? `${countdown}s` : '获取验证码'}
          </button>
        </div>
      </div>

      {errorMessage && (
        <div className="error-message">{errorMessage}</div>
      )}

      <button
        type="button"
        className={`login-btn ${!canLogin ? 'disabled' : ''}`}
        onClick={handleLogin}
        disabled={!canLogin}
      >
        {isLoading ? '登录中...' : '登录'}
      </button>
    </div>
  );
};

export default LoginForm;