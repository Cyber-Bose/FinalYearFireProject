import React, { useState } from 'react';
import Dashboard from './pages/Dashboard';
import Auth from './pages/Auth';

function App() {
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem('ignis_guard_user');
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });

  const handleLogin = (userData) => {
    setUser(userData);
    localStorage.setItem('ignis_guard_user', JSON.stringify(userData));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('ignis_guard_user');
  };

  if (!user) {
    return <Auth onLogin={handleLogin} />;
  }

  return <Dashboard user={user} onLogout={handleLogout} />;
}

export default App;

