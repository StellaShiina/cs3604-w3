import React from 'react'
import LoginEntryButton from '../components/LoginEntryButton'

const HomePage: React.FC = () => {
  return (
    <div className="home-page">
      <h1>淘贝应用</h1>
      <div className="login-section">
        <LoginEntryButton onNavigateToLogin={() => {
          // TODO: 实现导航到登录页面
          console.log('导航到登录页面 - 功能未实现');
        }} />
      </div>
    </div>
  )
}

export default HomePage