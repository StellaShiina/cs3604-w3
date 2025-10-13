import React from 'react'

interface LoginEntryButtonProps {
  onNavigateToLogin: () => void
}

const LoginEntryButton: React.FC<LoginEntryButtonProps> = ({ onNavigateToLogin }) => {
  return (
    <button 
      className="login-entry-button"
      onClick={onNavigateToLogin}
    >
      亲，请登录
    </button>
  )
}

export default LoginEntryButton