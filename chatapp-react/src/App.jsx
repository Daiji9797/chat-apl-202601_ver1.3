import React, { useState, useEffect, useRef } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import LoginForm from './components/LoginForm';
import RegisterForm from './components/RegisterForm';
import ChatPage from './components/ChatPage';
import './App.css';

function StalkerComponent({ stalkerImage }) {
  const stalkerRef = useRef(null);

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (stalkerRef.current) {
        const x = e.clientX;
        const y = e.clientY;
        stalkerRef.current.style.transform = `translate(-50%, -50%) translate3d(${x}px, ${y}px, 0)`;
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  return stalkerImage ? (
    <div
      ref={stalkerRef}
      className="stalker"
      style={{
        backgroundImage: `url('${stalkerImage}')`,
      }}
      id="js-stalker"
    />
  ) : null;
}

function AppContent() {
  const { isLoggedIn, loading, user } = useAuth();
  const [showRegister, setShowRegister] = useState(false);

  if (loading) {
    return <div className="auth-container">読み込み中...</div>;
  }

  if (!isLoggedIn) {
    return showRegister ? (
      <RegisterForm />
    ) : (
      <LoginForm />
    );
  }

  return (
    <>
      <StalkerComponent stalkerImage={user?.stalker_image} />
      <ChatPage />
    </>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
