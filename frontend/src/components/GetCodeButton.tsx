import React, { useState, useEffect } from 'react'

interface GetCodeButtonProps {
  phoneNumber: string
  onSendCode: (phoneNumber: string) => Promise<void>
  disabled?: boolean
  cooldownTime?: number
}

const GetCodeButton: React.FC<GetCodeButtonProps> = ({ 
  phoneNumber, 
  onSendCode, 
  disabled = false,
  cooldownTime = 60
}) => {
  const [countdown, setCountdown] = useState(0)
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    let timer: NodeJS.Timeout
    if (countdown > 0) {
      timer = setTimeout(() => setCountdown(countdown - 1), 1000)
    }
    return () => clearTimeout(timer)
  }, [countdown])

  const handleSendCode = async () => {
    if (!phoneNumber || countdown > 0 || disabled || isLoading) {
      return
    }

    setIsLoading(true)
    try {
      await onSendCode(phoneNumber)
      setCountdown(cooldownTime)
    } catch (error) {
      console.error('发送验证码失败:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const isDisabled = disabled || isLoading || countdown > 0 || !phoneNumber

  return (
    <button
      className="get-code-button"
      onClick={handleSendCode}
      disabled={isDisabled}
    >
      {isLoading ? '发送中...' : countdown > 0 ? `${countdown}s后重新获取` : '获取验证码'}
    </button>
  )
}

export default GetCodeButton