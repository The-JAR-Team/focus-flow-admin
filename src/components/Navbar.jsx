import { useState } from 'react';
import { LogOut, Menu, X } from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';
import useSession from '../hooks/useSession';
import { signOut } from '../services/session';
import ThemeToggle from './ThemeToggle';

const LINKS = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/users', label: 'Users' },
  { to: '/sessions', label: 'Sessions' },
  { to: '/query', label: 'SQL query' },
];

function Navbar() {
  const { status } = useSession();
  const [isOpen, setIsOpen] = useState(false); // only matters on small screens
  const [problem, setProblem] = useState(null);
  const close = () => setIsOpen(false);

  if (status !== 'signed-in') {
    return (
      <header className="navbar">
        <div className="navbar-inner signed-out">
          <Link to="/" className="brand">Focus Flow Admin</Link>
          <ThemeToggle />
        </div>
      </header>
    );
  }

  const handleSignOut = () => {
    setProblem(null);
    signOut().catch((error) => setProblem(`You are still signed in. ${error.message}`));
  };

  return (
    <header className="navbar">
      <nav className="navbar-inner" aria-label="Main">
        <Link to="/dashboard" className="brand" onClick={close}>Focus Flow Admin</Link>
        <div className={`navbar-links ${isOpen ? 'open' : ''}`} id="navbar-links">
          {LINKS.map(({ to, label }) => <NavLink key={to} to={to} onClick={close}>{label}</NavLink>)}
        </div>
        <ThemeToggle />
        <button type="button" className="icon-button" onClick={handleSignOut} aria-label="Sign out" title="Sign out">
          <LogOut aria-hidden />
        </button>
        <button
          type="button"
          className="icon-button navbar-menu"
          onClick={() => setIsOpen(!isOpen)}
          aria-expanded={isOpen}
          aria-controls="navbar-links"
          aria-label="Menu"
        >
          {isOpen ? <X aria-hidden /> : <Menu aria-hidden />}
        </button>
      </nav>
      {problem && <p className="notice problem" role="alert">{problem}</p>}
    </header>
  );
}

export default Navbar;
