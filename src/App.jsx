
import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { auth } from './config/firebase';
import { Feed } from './pages/Feed/Feed';
import { Compose } from './pages/Compose/Compose';
import { Map } from './pages/Map/MapYandex';
import { UserProfile } from './pages/UserProfile/UserProfile';
import { SinglePost } from './pages/SinglePost/SinglePost';
import Reminders from './pages/Reminders/Reminders';
import { Login } from './pages/Auth/Login';
import { Register } from './pages/Auth/Register';
import { ForgotPassword } from './pages/Auth/ForgotPassword';
import { TwoFactorSetup } from './pages/Auth/TwoFactorSetup';
import Notifications from './pages/Notifications/Notifications';
import './App.css';

const Navigation = ({ currentUser }) => {
  const location = useLocation();

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error('Ошибка при выходе:', error);
    }
  };

  return (
    <>
      {/* Хедер */}
      <header className="header">
        <div className="headerContent">
          <Link to="/" className="logo">
            🐾 Petogram
          </Link>
          
          <div className="headerActions">
            {currentUser ? (
              <>
                <Link to="/compose" className="headerButton">
                  ➕
                </Link>
                <button onClick={handleLogout} className="headerButton">
                  🚪
                </button>
              </>
            ) : (
              <Link to="/login" className="btn btnPrimary">
                Войти
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Футер */}
      <footer className="footer">
        <div className="footerContent">
          <Link 
            to="/" 
            className={`navLink ${location.pathname === '/' ? 'active' : ''}`}
          >
            <span className="navIcon">🏠</span>
            <span>Главная</span>
          </Link>
          
          <Link 
            to="/map" 
            className={`navLink ${location.pathname === '/map' ? 'active' : ''}`}
          >
            <span className="navIcon">🗺️</span>
            <span>Карта</span>
          </Link>
          
          <Link 
            to="/notifications" 
            className={`navLink ${location.pathname === '/notifications' ? 'active' : ''}`}
          >
            <span className="navIcon">🔔</span>
            <span>Уведомления</span>
          </Link>
          
          <Link 
            to="/reminders" 
            className={`navLink ${location.pathname === '/reminders' ? 'active' : ''}`}
          >
            <span className="navIcon">⏰</span>
            <span>Напоминания</span>
          </Link>
          
          {currentUser && (
            <Link 
              to={`/user/${currentUser.uid}`} 
              className={`navLink ${location.pathname.startsWith('/user/') ? 'active' : ''}`}
            >
              <span className="navIcon">👤</span>
              <span>Профиль</span>
            </Link>
          )}
        </div>
      </footer>
    </>
  );
};

const ProtectedRoute = ({ children, currentUser }) => {
  if (!currentUser) {
    return (
      <div className="pageContainer">
        <div className="card p6 textCenter">
          <h2>Требуется авторизация</h2>
          <p className="textGray mb4">
            Пожалуйста, войдите в аккаунт для доступа к этой странице
          </p>
          <Link to="/login" className="btn btnPrimary">
            Войти
          </Link>
        </div>
      </div>
    );
  }
  return children;
};

function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="app">
        <div className="main">
          <div className="pageContainer">
            <div className="loading">
              Загрузка приложения...
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <Router>
      <div className="app">
        <Navigation currentUser={currentUser} />
        
        <main className="main">
          <Routes>
            <Route path="/" element={<Feed currentUser={currentUser} />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/two-factor-setup" element={<TwoFactorSetup />} />
            
            <Route 
              path="/compose" 
              element={
                <ProtectedRoute currentUser={currentUser}>
                  <Compose currentUser={currentUser} />
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/map" 
              element={
                <ProtectedRoute currentUser={currentUser}>
                  <Map currentUser={currentUser} />
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/reminders" 
              element={
                <ProtectedRoute currentUser={currentUser}>
                  <Reminders currentUser={currentUser} />
                </ProtectedRoute>
              } 
            />
            

            
            <Route 
              path="/notifications" 
              element={
                <ProtectedRoute currentUser={currentUser}>
                  <Notifications currentUser={currentUser} />
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/user/:userId" 
              element={
                <ProtectedRoute currentUser={currentUser}>
                  <UserProfile currentUser={currentUser} />
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/post/:id" 
              element={
                <ProtectedRoute currentUser={currentUser}>
                  <SinglePost currentUser={currentUser} />
                </ProtectedRoute>
              } 
            />
          </Routes>
        </main>
        

      </div>
    </Router>
  );
}

export default App;
