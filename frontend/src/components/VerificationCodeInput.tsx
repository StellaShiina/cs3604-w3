import React, { useState, useEffect } from 'react';

interface VerificationCodeInputProps {
  phoneNumber: string;
  onCodeChange: (code: string) => void;
  onSendCode: (phoneNumber: string) => void;
  countdown?: number;
  error?: string;
}

const VerificationCodeInput: React.FC<VerificationCodeInputProps> = ({
  phoneNumber,
  onCodeChange,
  onSendCode,
  countdown = 0,
  error
}) => {
  const [code, setCode] = useState('');
  const [internalCountdown, setInternalCountdown] = useState(countdown);

  useEffect(() => {
    setInternalCountdown(countdown);
  }, [countdown]);

  const handleCodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '').slice(0, 6);
    setCode(value);
    // TODO: 实现验证码变化回调
    // 当前不调用onCodeChange，测试应该失败
  };

  const handleSendCode = () => {
    // TODO: 实现发送验证码逻辑
    // 当前不调用onSendCode，测试应该失败
  };

  const isValidPhoneNumber = (phone: string) => {
    // TODO: 实现手机号验证逻辑
    // 当前返回false，测试应该失败
    return false;
  };

  return (
    <div className="verification-code-input">
      <div className="input-group">
        <input
          type="text"
          value={code}
          onChange={handleCodeChange}
          placeholder="请输入6位验证码"
          maxLength={6}
          className={error ? 'error' : ''}
        />
        <button
          type="button"
          onClick={handleSendCode}
          disabled={internalCountdown > 0 || !isValidPhoneNumber(phoneNumber)}
          className="send-code-button"
        >
          {internalCountdown > 0 ? `重新发送(${internalCountdown}s)` : '发送验证码'}
        </button>
      </div>
      {error && <div className="error-message">{error}</div>}
    </div>
  );
};

export default VerificationCodeInput;