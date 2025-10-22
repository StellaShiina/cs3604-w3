import React from 'react';
import HomePage from './pages/HomePage';
import './App.css';
import ThemeSwitcher from './components/ThemeSwitcher';

const App: React.FC = () => {
  return (
    <div className="App">
      <HomePage />
      <ThemeSwitcher />
    </div>
  );
};

export default App;