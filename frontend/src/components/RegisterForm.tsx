import React, { useState } from 'react';

interface RegisterFormProps {
  onSubmit: (phoneNumber: string, verificationCode: string, agreeToTerms: boolean) => void;
  onSendCode: (phoneNumber: string) => void;
  isLoading?: boolean;
  error?: string;
}

const RegisterForm: React.FC<RegisterFormProps> = ({ 
  onSubmit, 
  onSendCode, 
  isLoading = false, 
  error 
}) => {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [agreeToTerms, setAgreeToTerms] = useState(false);
  const [countdown, setCountdown] = useState(0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // 表单验证
    if (!phoneNumber.trim()) {
      return;
    }
    
    if (!verificationCode.trim()) {
      return;
    }
    
    // 手机号格式验证
    if (!/^1[3-9]\d{9}$/.test(phoneNumber)) {
      return;
    }
    
    // 验证码格式验证
    if (!/^\d{6}$/.test(verificationCode)) {
      return;
    }
    
    // 用户协议验证
    if (!agreeToTerms) {
      return;
    }
    
    onSubmit(phoneNumber, verificationCode, agreeToTerms);
  };

  const handleSendCode = () => {
    // 手机号验证
    if (!phoneNumber.trim()) {
      return;
    }
    
    if (!/^1[3-9]\d{9}$/.test(phoneNumber)) {
      return;
    }
    
    // 设置倒计时
    setCountdown(60);
    const timer = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    
    onSendCode(phoneNumber);
  };

  return (
    <div className="register-form">
      <h2>用户注册</h2>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="phoneNumber">手机号</label>
          <input
            type="tel"
            id="phoneNumber"
            value={phoneNumber}
            onChange={(e) => {
              const value = e.target.value;
              // 限制只能输入数字，且最多11位
              if (/^\d{0,11}$/.test(value)) {
                setPhoneNumber(value);
              }
            }}
            placeholder="请输入手机号"
            maxLength={11}
          />
        </div>
        
        <div className="form-group">
          <label htmlFor="verificationCode">验证码</label>
          <div className="verification-input">
            <input
              type="text"
              id="verificationCode"
              value={verificationCode}
              onChange={(e) => {
                const value = e.target.value;
                // 限制只能输入数字，且最多6位
                if (/^\d{0,6}$/.test(value)) {
                  setVerificationCode(value);
                }
              }}
              placeholder="请输入验证码"
              maxLength={6}
            />
            <button
              type="button"
              onClick={handleSendCode}
              disabled={countdown > 0}
            >
              {countdown > 0 ? `${countdown}s` : '获取验证码'}
            </button>
          </div>
        </div>

        <div className="form-group">
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={agreeToTerms}
              onChange={(e) => setAgreeToTerms(e.target.checked)}
            />
            我已阅读并同意《用户协议》和《隐私政策》
          </label>
        </div>

        {error && <div className="error-message">{error}</div>}

        <button 
          type="submit" 
          className="submit-button"
          disabled={isLoading || !agreeToTerms}
        >
          {isLoading ? '注册中...' : '注册'}
        </button>
      </form>
    </div>
  );
};

export default RegisterForm;