import LoginPage from './pages/LoginPage';

function App() {
  const handleLoginSuccess = (data: { token: string; userId: string }) => {
    // TODO: 实现登录成功后的页面跳转逻辑
    console.log('Login successful - navigation not implemented', data);
  };

  const handleNavigateToRegister = () => {
    // TODO: 实现导航到注册页面的逻辑
    console.log('Navigate to register - not implemented');
  };

  return (
    <div className="App">
      <LoginPage 
        onLoginSuccess={handleLoginSuccess}
        onNavigateToRegister={handleNavigateToRegister}
      />
    </div>
  );
}

export default App;