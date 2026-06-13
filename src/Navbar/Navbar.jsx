/**
 * Navbar — responsive top bar + mobile bottom tab bar
 * Matches D2D design: Home | Seasons | Fertilizer | Direct Buy | AI Chat | Products
 */
import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import './Navbar.css';
import { useLang } from '../i18n/LangContext';

const NAV_TABS = [
  { to: '/',               icon: 'fa-house',         emoji: '🏠', label: 'Home'       },
  { to: '/PlantingSeason', icon: 'fa-seedling',      emoji: '🌱', label: 'Seasons'    },
  { to: '/Fertilizer',     icon: 'fa-leaf',          emoji: '🌿', label: 'Fertilizer' },
  { to: '/Dealer',         icon: 'fa-cart-shopping', emoji: '🛒', label: 'Direct Buy' },
  { to: '/Chat',           icon: 'fa-robot',         emoji: '🤖', label: 'AI Chat'    },
  { to: '/Products',       icon: 'fa-store',         emoji: '🏪', label: 'Products'   },
];

const Navbar = () => {
  const [scrolled,    setScrolled]    = useState(false);
  const [menuOpen,    setMenuOpen]    = useState(false);
  const [searchVal,   setSearchVal]   = useState('');
  const location = useLocation();
  const navigate  = useNavigate();
  const { lang, toggleLang, t } = useLang();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => { setMenuOpen(false); }, [location.pathname]);

  const isActive = (path) =>
    location.pathname === path ? 'nav-link-custom active-link' : 'nav-link-custom';

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchVal.trim()) navigate(`/Products?q=${encodeURIComponent(searchVal.trim())}`);
  };

  return (
    <>
      {/* ── TOP NAVBAR ── */}
      <nav className={`d2d-nav navbar fixed-top ${scrolled ? 'scrolled' : ''}`}>
        <div className="container-fluid px-3 px-lg-4 d-flex align-items-center gap-2 gap-lg-3">

          {/* Brand */}
          <Link to="/" className="navbar-brand d-flex align-items-center gap-2 me-0 me-lg-3 flex-shrink-0">
            <div className="brand-box">D2D</div>
            <span className="brand-tagline d-none d-sm-block">
              <em>Farm</em> <span>To</span> <em>Door</em>
            </span>
          </Link>

          {/* Search */}
          <form className="nav-search-wrap d-flex flex-grow-1" style={{ maxWidth: 340 }} onSubmit={handleSearch}>
            <input
              className="form-control"
              type="search"
              placeholder={t('nav_search_placeholder')}
              value={searchVal}
              onChange={e => setSearchVal(e.target.value)}
            />
            <button className="btn" type="submit">
              <i className="fa-solid fa-magnifying-glass"></i>
            </button>
          </form>

          {/* Desktop links */}
          <ul className="navbar-nav desktop-nav-links d-lg-flex flex-row align-items-center gap-1 ms-auto mb-0">
            {NAV_TABS.map(({ to, label }) => (
              <li className="nav-item" key={to}>
                <Link to={to} className={isActive(to)}>{label}</Link>
              </li>
            ))}
          </ul>

          {/* Right actions */}
          <div className="d-flex align-items-center gap-2 ms-auto ms-lg-2 flex-shrink-0">
            {/* Language toggle */}
            <button
              onClick={toggleLang}
              className="lang-toggle-btn"
              title="Switch language"
            >
              <span className="flag-icon">🇮🇳</span>
              <span className="lang-text">{lang === 'en' ? 'தமிழ்' : 'English'}</span>
            </button>

            {/* Profile icon */}
            <Link to="/Profile" className="profile-icon-btn" title="Profile">
              <i className="fa-solid fa-user"></i>
            </Link>

            {/* Hamburger (mobile only) */}
            <button
              className="hamburger-btn d-lg-none"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label="Menu"
            >
              <i className={`fa-solid ${menuOpen ? 'fa-xmark' : 'fa-bars'}`}></i>
            </button>
          </div>
        </div>

        {/* Mobile dropdown menu */}
        {menuOpen && (
          <div className="mobile-dropdown">
            {NAV_TABS.map(({ to, emoji, label }) => (
              <Link key={to} to={to} className={`mobile-dropdown-link ${location.pathname === to ? 'active' : ''}`}>
                <span>{emoji}</span> {label}
              </Link>
            ))}
            <div className="mobile-dropdown-divider" />
            <Link to="/Login"  className="mobile-dropdown-link"><i className="fa-solid fa-right-to-bracket me-2"></i>Login</Link>
            <Link to="/Signup" className="mobile-dropdown-link"><i className="fa-solid fa-user-plus me-2"></i>Sign Up</Link>
          </div>
        )}
      </nav>

      {/* ── BOTTOM TAB BAR (mobile only) ── */}
      <nav className="bottom-tab-bar">
        {NAV_TABS.map(({ to, icon, emoji, label }) => (
          <Link
            key={to}
            to={to}
            className={`tab-item ${location.pathname === to ? 'active' : ''}`}
          >
            <span className={`tab-icon-wrap ${location.pathname === to ? 'tab-active-bg' : ''}`}>
              <i className={`fa-solid ${icon} tab-fa-icon`}></i>
            </span>
            <span className="tab-label">{label}</span>
          </Link>
        ))}
      </nav>
    </>
  );
};

export default Navbar;