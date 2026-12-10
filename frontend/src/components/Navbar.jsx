
import { useState, useEffect } from 'react';

import {
  HeartHandshake,
  Menu,
  X,
  LogOut,
  UserRound
} from 'lucide-react';

import {
  Link,
  NavLink,
  useLocation,
  useNavigate
} from 'react-router-dom';

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [user, setUser] = useState(null);

  const location = useLocation();
  const navigate = useNavigate();

  const closeMenu = () => setMenuOpen(false);

  // Check whether someone is logged in.
  useEffect(() => {
    const syncUser = () => {
      const storedUser = localStorage.getItem('foodlink_user');

      try {
        setUser(storedUser ? JSON.parse(storedUser) : null);
      } catch {
        setUser(null);
      }
    };

    syncUser();

    // Update navigation after login/logout.
    window.addEventListener('storage', syncUser);
    window.addEventListener('foodlink-auth-change', syncUser);

    return () => {
      window.removeEventListener('storage', syncUser);
      window.removeEventListener('foodlink-auth-change', syncUser);
    };
  }, [location.pathname]);

  // Log out the current user.
  const handleLogout = () => {
    localStorage.removeItem('foodlink_token');
    localStorage.removeItem('foodlink_user');

    setUser(null);
    closeMenu();

    window.dispatchEvent(new Event('foodlink-auth-change'));

    navigate('/');
  };

  return (
    <header className="navbar">

      {/* BRAND */}
      <Link to="/" className="brand" onClick={closeMenu}>
        <span className="brand-mark">
          <HeartHandshake size={25} />
        </span>

        <span>
          Food<span>Link</span>
        </span>
      </Link>

      {/* MAIN NAVIGATION */}
      <nav className={`nav-links ${menuOpen ? 'is-open' : ''}`}>

        <NavLink to="/how-it-works" onClick={closeMenu}>
          How it works
        </NavLink>

        <NavLink to="/impact" onClick={closeMenu}>
          Our impact
        </NavLink>

        <NavLink to="/about" onClick={closeMenu}>
          About
        </NavLink>

        <NavLink
          to="/dashboard"
          onClick={closeMenu}
          className="nav-dashboard"
        >
          Dashboard
        </NavLink>

        {/* MOBILE AUTH LINKS */}
        <div className="mobile-auth-links">

          {user ? (
            <>
              <Link to="/profile" onClick={closeMenu}>
                <UserRound size={17} />
                My Profile
              </Link>

              <button
                type="button"
                className="nav-mobile-logout"
                onClick={handleLogout}
              >
                <LogOut size={17} />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" onClick={closeMenu}>
                Sign in
              </Link>

              <Link to="/register" onClick={closeMenu}>
                Create account
              </Link>
            </>
          )}

        </div>
      </nav>

      {/* DESKTOP AUTH ACTIONS */}
      <div className="nav-auth-actions">

        {user ? (
          <>
            <Link to="/profile" className="nav-login">
              <UserRound size={17} />
              My Profile
            </Link>

            <button
              type="button"
              className="nav-cta nav-logout"
              onClick={handleLogout}
            >
              <LogOut size={17} />
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="nav-login">
              Sign in
            </Link>

            <Link to="/register" className="nav-cta">
              Get started
            </Link>
          </>
        )}

      </div>

      {/* MOBILE MENU BUTTON */}
      <button
        className="mobile-menu"
        type="button"
        aria-label={menuOpen ? 'Close menu' : 'Open menu'}
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen(!menuOpen)}
      >
        {menuOpen ? <X size={23} /> : <Menu size={23} />}
      </button>

    </header>
  );
}
