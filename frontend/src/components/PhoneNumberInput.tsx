import React from 'react';
import './PhoneNumberInput.css';

interface PhoneNumberInputProps {
  value: string;
  onChange: (value: string) => void;
  onValidationChange?: (isValid: boolean) => void;
  placeholder?: string;
  disabled?: boolean;
}

const PhoneNumberInput: React.FC<PhoneNumberInputProps> = ({
  value,
  onChange,
  onValidationChange,
  placeholder = "请输入手机号",
  disabled = false
}) => {
  const validatePhoneNumber = (phone: string): boolean => {
    const phoneRegex = /^1[3-9]\d{9}$/;
    return phoneRegex.test(phone);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputValue = e.target.value;
    
    // 只允许输入数字，最多11位
    const numericValue = inputValue.replace(/\D/g, '').slice(0, 11);
    
    onChange(numericValue);
    
    // 实时验证
    const isValid = validatePhoneNumber(numericValue);
    if (onValidationChange) {
      onValidationChange(isValid);
    }
  };

  const isValid = validatePhoneNumber(value);
  const showError = value.length > 0 && !isValid;

  return (
    <div className="phone-input-wrapper">
      <div className="phone-input-container">
        <select className="country-code" disabled={disabled}>
          <option value="+86">+86</option>
        </select>
        <input
          type="tel"
          className={`phone-input ${showError ? 'error' : ''} ${isValid ? 'valid' : ''}`}
          value={value}
          onChange={handleInputChange}
          placeholder={placeholder}
          disabled={disabled}
          maxLength={11}
          aria-label="手机号"
        />
      </div>
      {showError && (
        <div className="error-text">
          {value.length < 11 ? '手机号码不完整' : '请输入正确的手机号码'}
        </div>
      )}
    </div>
  );
};

export default PhoneNumberInput;