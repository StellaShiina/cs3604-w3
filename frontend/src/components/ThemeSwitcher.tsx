import React, { useEffect, useState } from 'react';

const ThemeSwitcher: React.FC = () => {
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'system');

  useEffect(() => {
    const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    const currentTheme = theme === 'system' ? systemTheme : theme;
    document.documentElement.setAttribute('data-theme', currentTheme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  return (
    <div className="theme-switcher">
      <select value={theme} onChange={(e) => setTheme(e.target.value)}>
        <option value="light">亮色</option>
        <option value="dark">暗色</option>
        <option value="system">跟随系统</option>
      </select>
    </div>
  );
};

export default ThemeSwitcher;