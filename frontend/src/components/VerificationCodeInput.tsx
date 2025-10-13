import React from 'react';
import './VerificationCodeInput.css';

interface VerificationCodeInputProps {
  value: string;
  onChange: (value: string) => void;
  onValidationChange?: (isValid: boolean) => void;
  placeholder?: string;
  disabled?: boolean;
}

const VerificationCodeInput: React.FC<VerificationCodeInputProps> = ({
  value,
  onChange,
  onValidationChange,
  placeholder = "请输入验证码",
  disabled = false
}) => {
  const validateVerificationCode = (code: string): boolean => {
    const codeRegex = /^\d{6}$/;
    return codeRegex.test(code);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputValue = e.target.value;
    
    // 只允许输入数字，最多6位
    const numericValue = inputValue.replace(/\D/g, '').slice(0, 6);
    
    onChange(numericValue);
    
    // 实时验证
    const isValid = validateVerificationCode(numericValue);
    if (onValidationChange) {
      onValidationChange(isValid);
    }
  };

  const isValid = validateVerificationCode(value);
  const showError = value.length > 0 && !isValid;

  return (
    <div className="verification-code-wrapper">
      <input
        type="text"
        className={`verification-code-input ${showError ? 'error' : ''} ${isValid ? 'valid' : ''}`}
        value={value}
        onChange={handleInputChange}
        placeholder={placeholder}
        disabled={disabled}
        maxLength={6}
        aria-label="验证码"
      />
      {showError && (
        <div className="error-text">
          {value.length < 6 ? '验证码不完整' : '请输入正确的验证码'}
        </div>
      )}
    </div>
  );
};

export default VerificationCodeInput;