import React, { useState, useEffect } from 'react';

interface VerificationCodeInputProps {
  value: string;
  onChange: (value: string) => void;
  onValidation?: (isValid: boolean, errorMessage?: string) => void;
  disabled?: boolean;
}

const VerificationCodeInput: React.FC<VerificationCodeInputProps> = ({
  value,
  onChange,
  onValidation,
  disabled = false
}) => {
  const [isValid, setIsValid] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  // 验证验证码格式
  const validateVerificationCode = (code: string): boolean => {
    // 验证码应该是6位数字
    const codeRegex = /^\d{6}$/;
    return codeRegex.test(code);
  };

  // 处理输入变化
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    
    // 只允许输入数字
    const numericValue = newValue.replace(/\D/g, '');
    
    // 限制长度为6位
    const limitedValue = numericValue.slice(0, 6);
    
    onChange(limitedValue);
  };

  // 验证逻辑
  useEffect(() => {
    if (value.length === 0) {
      setIsValid(true);
      setErrorMessage('');
      onValidation?.(true);
      return;
    }

    const valid = validateVerificationCode(value);
    setIsValid(valid);
    
    if (!valid) {
      if (value.length < 6) {
        setErrorMessage('请输入6位验证码');
        onValidation?.(false, '请输入6位验证码');
      } else {
        setErrorMessage('验证码格式不正确');
        onValidation?.(false, '验证码格式不正确');
      }
    } else {
      setErrorMessage('');
      onValidation?.(true);
    }
  }, [value, onValidation]);

  return (
    <div className="verification-code-input-container">
      <input
        type="text"
        className={`verification-code-input ${!isValid ? 'error' : ''}`}
        placeholder="请输入验证码"
        value={value}
        onChange={handleChange}
        disabled={disabled}
        maxLength={6}
      />
      {!isValid && errorMessage && (
        <div className="error-message">{errorMessage}</div>
      )}
    </div>
  );
};

export default VerificationCodeInput;