import { createContext, useContext, useEffect, useState } from 'react';
import { Link, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import { api } from './api.js';
import Jobs from './pages/Jobs.jsx';
import JobDetail from './pages/JobDetail.jsx';
import AuthForm from './components/AuthForm.jsx';
import Admin from './pages/Admin.jsx';
import Employer from './pages/Employer.jsx';
import Seeker from './pages/Seeker.jsx';

export default function App() {
  return <AuthProvider><Shell /></AuthProvider>;
}

function Shell() {
  const { user, logout } = useAuth();
  const guard = (role, el) => !user ? <Navigate to="/login" /> : role && user.role !== role ? <Navigate to="/" /> : el;
  return (
    <>
      <nav>
        <div className="wrap">
          <b>Job<span>Portal</span></b>
          <Link to="/">Find jobs</Link>
          {user ?
            <>
              <Link to="/dashboard">{user.role === 'admin' ? 'Admin' : 'Dashboard'}</Link>
              <a href="#" onClick={e => { e.preventDefault(); logout(); }}>Log out</a>
            </> :
            <>
              <Link to="/login">Log in</Link>
              <Link to="/register">Sign up</Link>
            </>}
        </div>
      </nav>
      <main>
        <div className="wrap">
          <Routes>
            <Route path="/" element={<Jobs />} />
            <Route path="/jobs/:id" element={<JobDetail />} />
            <Route path="/login" element={<AuthForm mode="login" />} />
            <Route path="/register" element={<AuthForm mode="register" />} />
            <Route path="/dashboard" element={guard(null, user?.role === 'admin' ? <Admin /> :
              user?.role === 'employer' ? <Employer /> : <Seeker />)} />
          </Routes>
        </div>
      </main>
    </>
  );
}