import React, { useState, useEffect } from 'react';

interface PhoneInputProps {
  value: string;
  onChange: (value: string) => void;
  onValidation?: (isValid: boolean, errorMessage?: string) => void;
  disabled?: boolean;
}

const PhoneInput: React.FC<PhoneInputProps> = ({
  value,
  onChange,
  onValidation,
  disabled = false
}) => {
  const [isValid, setIsValid] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  // 验证手机号格式
  const validatePhoneNumber = (phoneNumber: string): boolean => {
    const phoneRegex = /^1[3-9]\d{9}$/;
    return phoneRegex.test(phoneNumber);
  };

  // 处理输入变化
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    
    // 只允许输入数字
    const numericValue = newValue.replace(/\D/g, '');
    
    // 限制长度为11位
    const limitedValue = numericValue.slice(0, 11);
    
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

    const valid = validatePhoneNumber(value);
    setIsValid(valid);
    
    if (!valid) {
      setErrorMessage('请输入正确的手机号码');
      onValidation?.(false, '请输入正确的手机号码');
    } else {
      setErrorMessage('');
      onValidation?.(true);
    }
  }, [value, onValidation]);

  return (
    <div className="phone-input-container">
      <input
        type="tel"
        className={`phone-input ${!isValid ? 'error' : ''}`}
        placeholder="请输入手机号"
        value={value}
        onChange={handleChange}
        disabled={disabled}
        maxLength={11}
      />
      {!isValid && errorMessage && (
        <div className="error-message">{errorMessage}</div>
      )}
    </div>
  );
};

export default PhoneInput;