import { useEffect, useLayoutEffect } from 'react';
import {
  HashRouter, Navigate, Route, Routes, useLocation,
} from 'react-router-dom';
import Dashboard from './components/Dashboard';
import Login from './components/Login';
import Navbar from './components/Navbar';
import PrivateRoute from './components/PrivateRoute';
import Sessions from './components/Sessions';
import SqlQuery from './components/SqlQuery';
import UserPage from './components/UserPage';
import Users from './components/Users';
import useTheme from './hooks/useTheme';
import { checkSession } from './services/session';

/** A new page starts at its top, not at the scroll position of the last one. */
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

function App() {
  const { theme } = useTheme();
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);
  useEffect(() => { checkSession(); }, []);

  return (
    <HashRouter>
      <ScrollToTop />
      <Navbar />
      <Routes>
        <Route path="/" element={<Login />} />
        <Route element={<PrivateRoute />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/users" element={<Users />} />
          <Route path="/users/:userId" element={<UserPage />} />
          <Route path="/sessions" element={<Sessions />} />
          <Route path="/query" element={<SqlQuery />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </HashRouter>
  );
}

export default App;
