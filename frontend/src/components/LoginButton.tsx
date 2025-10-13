import React, { useState } from 'react'

interface LoginButtonProps {
  phoneNumber: string
  verificationCode: string
  onLogin: (phoneNumber: string, verificationCode: string) => Promise<void>
  disabled?: boolean
}

const LoginButton: React.FC<LoginButtonProps> = ({ 
  phoneNumber, 
  verificationCode, 
  onLogin, 
  disabled = false 
}) => {
  const [isLoading, setIsLoading] = useState(false)

  const handleLogin = async () => {
    if (!phoneNumber || !verificationCode || disabled || isLoading) {
      return
    }

    setIsLoading(true)
    try {
      await onLogin(phoneNumber, verificationCode)
    } catch (error) {
      console.error('登录失败:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const isDisabled = disabled || isLoading || !phoneNumber || !verificationCode

  return (
    <button
      className="login-button"
      onClick={handleLogin}
      disabled={isDisabled}
    >
      {isLoading ? '登录中...' : '登录'}
    </button>
  )
}

export default LoginButton