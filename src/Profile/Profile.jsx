/**
 * Profile — matches D2D design screenshots exactly
 * - Profile hero with avatar, name, location
 * - My orders tab (Recent Orders list with status badges)
 * - My product Listings tab
 * - Account settings (Edit Profile, Change Password, Edit Addresses)
 * - MY ACTIVITY stats
 * - PREFERENCES (Language, Notifications, Dark Mode)
 */
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useLang } from '../i18n/LangContext';
import './Profile.css';

const MOCK_ORDERS = [
  { id:1, item:'Paddy seeds (IR36) 50kg',  seller:'Ravi kumar', date:'12 Mar 2025', price:900,   status:'Delivered' },
  { id:2, item:'Urea fertilizer 50kg',     seller:'Ravi kumar', date:'12 May 2025', price:1200,  status:'Delivered' },
  { id:3, item:'Organic compost',          seller:'Murugan',    date:'30 Apr 2026', price:360,   status:'Delivered' },
  { id:4, item:'Paddy seeds (IR36) 50kg',  seller:'Ravi kumar', date:'27 Mar 2026', price:900,   status:'In transit' },
];

const MOCK_LISTINGS = [
  { id:1, name:'Paddy seeds (IR36) 1,420kg', from:'Ravi kumar', date:'12 Mar 2025', price:2100, unit:'Quintal', status:'Sold' },
  { id:2, name:'Onion',                      from:'Murugan',    date:'30 Apr 2026', price:4200, unit:'Quintal', status:'On sale' },
];

const STATUS_BADGE = {
  'Delivered':  { cls: 'badge-delivered',  label: 'Delivered'  },
  'In transit': { cls: 'badge-in-transit', label: 'In transit' },
  'Sold':       { cls: 'badge-sold',       label: 'Sold'       },
  'On sale':    { cls: 'badge-on-sale',    label: 'On sale'    },
};

const Profile = () => {
  const { lang, toggleLang } = useLang();
  const navigate = useNavigate();
  const [tab,       setTab]       = useState('orders');
  const [user,      setUser]      = useState({ name: 'Manigandan', location: 'Salem, Gangavalli.', role: 'Farmer', verified: true });
  const [notifOn,   setNotifOn]   = useState(true);
  const [darkMode,  setDarkMode]  = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem('d2d_user');
    if (stored) {
      const u = JSON.parse(stored);
      setUser(prev => ({ ...prev, ...u }));
    }
  }, []);

  useEffect(() => {
    document.body.classList.toggle('dark-mode', darkMode);
  }, [darkMode]);

  const logout = () => {
    localStorage.removeItem('d2d_token');
    localStorage.removeItem('d2d_user');
    navigate('/Login');
  };

  return (
    <div className="profile-page">

      {/* ═══ PROFILE HERO ═══ */}
      <div className="profile-hero">
        <div className="profile-avatar-wrap">
          <div className="profile-avatar">
            <i className="fa-solid fa-user"></i>
          </div>
        </div>
        <div className="profile-hero-info">
          <div className="profile-hero-name">{user.name}</div>
          <div className="profile-hero-loc">
            <i className="fa-solid fa-location-dot" style={{color:'#ef4444', fontSize:12}}></i>
            {user.location || 'Tamil Nadu'}
          </div>
          {(user.role || user.verified) && (
            <div className="profile-hero-tags">
              {user.role && <span className="profile-tag-pill">{user.role}</span>}
              {user.verified && <span className="profile-tag-pill verified"><i className="fa-solid fa-circle-check"></i> Verified</span>}
            </div>
          )}
        </div>
        <button className="profile-hero-arrow">
          <i className="fa-solid fa-chevron-right"></i>
        </button>
      </div>

      <div className="profile-body">

        {/* ═══ TAB SWITCHER ═══ */}
        <div className="profile-tabs-row">
          <button
            className={`profile-tab-btn ${tab === 'orders' ? 'active' : ''}`}
            onClick={() => setTab('orders')}
          >My orders</button>
          <button
            className={`profile-tab-btn ${tab === 'listings' ? 'active' : ''}`}
            onClick={() => setTab('listings')}
          >My product Listings</button>
        </div>

        {/* ═══ ORDERS TAB ═══ */}
        {tab === 'orders' && (
          <div className="profile-card fade-up">
            <div className="profile-card-title">Recent Orders – {MOCK_ORDERS.length}</div>
            {MOCK_ORDERS.map((o, i) => (
              <div key={o.id} className={`order-row ${i < MOCK_ORDERS.length - 1 ? 'border-bottom-row' : ''}`}>
                <div className="order-left">
                  <div className="order-item-name">{o.item}</div>
                  <div className="order-seller-date">From {o.seller}. {o.date}</div>
                </div>
                <div className="order-right">
                  <div className="order-price">
                    <i className="fa-solid fa-indian-rupee-sign rs-icon"></i>
                    {o.price.toLocaleString()}
                  </div>
                  <span className={`order-status-badge ${STATUS_BADGE[o.status]?.cls}`}>
                    {STATUS_BADGE[o.status]?.label || o.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ═══ LISTINGS TAB ═══ */}
        {tab === 'listings' && (
          <div className="profile-card fade-up">
            <div className="profile-card-title">My Product Listings – {MOCK_LISTINGS.length}</div>
            {MOCK_LISTINGS.map((l, i) => (
              <div key={l.id} className={`order-row ${i < MOCK_LISTINGS.length - 1 ? 'border-bottom-row' : ''}`}>
                <div className="order-left">
                  <div className="order-item-name">{l.name}</div>
                  <div className="order-seller-date">From {l.from}. {l.date}</div>
                </div>
                <div className="order-right">
                  <div className="listing-unit-price">
                    <span className="listing-unit">{l.unit}</span>
                    <span className="order-price">
                      <i className="fa-solid fa-indian-rupee-sign rs-icon"></i>{l.price.toLocaleString()}
                    </span>
                  </div>
                  <span className={`order-status-badge ${STATUS_BADGE[l.status]?.cls}`}>
                    {STATUS_BADGE[l.status]?.label || l.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ═══ ACCOUNT SETTINGS (from design image 3) ═══ */}
        <div className="settings-section-label">
          <i className="fa-solid fa-user settings-section-icon"></i> Account
        </div>
        <div className="settings-card">
          {[
            { icon: '✏️', iconBg: '#dbeafe', title: 'Edit Profile',     sub: 'Name, phone, district' },
            { icon: '🔒', iconBg: '#fef9c3', title: 'Change Password',  sub: 'Update your password' },
            { icon: '📍', iconBg: '#fee2e2', title: 'Edit Addresses',   sub: 'Delivery locations' },
          ].map(item => (
            <button key={item.title} className="settings-row">
              <div className="settings-emoji-icon" style={{background: item.iconBg}}>{item.icon}</div>
              <div className="settings-row-text">
                <div className="settings-row-title">{item.title}</div>
                <div className="settings-row-sub">{item.sub}</div>
              </div>
              <i className="fa-solid fa-chevron-right settings-arrow"></i>
            </button>
          ))}
        </div>

        {/* ═══ MY ACTIVITY ═══ */}
        <div className="settings-section-label">
          <i className="fa-solid fa-chart-bar settings-section-icon"></i> MY ACTIVITY
        </div>
        <div className="activity-stats-card">
          <div className="activity-stat-item">
            <div className="activity-stat-val">{MOCK_ORDERS.length} total orders</div>
            <div className="activity-stat-key">My orders</div>
          </div>
          <div className="activity-stat-divider"></div>
          <div className="activity-stat-item">
            <div className="activity-stat-val">{MOCK_LISTINGS.length} active listings</div>
            <div className="activity-stat-key">My product listings</div>
          </div>
          <div className="activity-stat-divider"></div>
          <div className="activity-stat-item">
            <div className="activity-stat-val">12 saved item</div>
            <div className="activity-stat-key">Saved listings</div>
          </div>
        </div>

        {/* ═══ PREFERENCES ═══ */}
        <div className="settings-section-label">
          <i className="fa-solid fa-gear settings-section-icon"></i> PREFERENCES
        </div>
        <div className="settings-card">
          {/* Language */}
          <div className="settings-row">
            <div className="settings-emoji-icon" style={{background:'#dbeafe'}}>🌐</div>
            <div className="settings-row-text">
              <div className="settings-row-title">Language</div>
              <div className="settings-row-sub">{lang === 'en' ? 'English' : 'தமிழ்'}</div>
            </div>
            <div className="lang-mini-switch">
              <button className={`lang-mini-btn ${lang==='en'?'active':''}`} onClick={() => lang!=='en' && toggleLang()}>EN</button>
              <button className={`lang-mini-btn ${lang==='ta'?'active':''}`} onClick={() => lang!=='ta' && toggleLang()}>த</button>
            </div>
          </div>

          {/* Notifications */}
          <div className="settings-row">
            <div className="settings-emoji-icon" style={{background:'#fef9c3'}}>🔔</div>
            <div className="settings-row-text">
              <div className="settings-row-title">Notifications</div>
              <div className="settings-row-sub">Order updates &amp; alerts</div>
            </div>
            <label className="toggle-switch">
              <input type="checkbox" checked={notifOn} onChange={e => setNotifOn(e.target.checked)} />
              <span className="toggle-slider"></span>
            </label>
          </div>

          {/* Dark Mode */}
          <div className="settings-row" style={{borderBottom:'none'}}>
            <div className="settings-emoji-icon" style={{background:'#ede9fe'}}>🌙</div>
            <div className="settings-row-text">
              <div className="settings-row-title">Dark Mode</div>
              <div className="settings-row-sub">{darkMode ? 'Dark mode' : 'Light mode'}</div>
            </div>
            <label className="toggle-switch">
              <input type="checkbox" checked={darkMode} onChange={e => setDarkMode(e.target.checked)} />
              <span className="toggle-slider"></span>
            </label>
          </div>
        </div>

        {/* ═══ LOGOUT ═══ */}
        <button className="logout-btn" onClick={logout}>
          <i className="fa-solid fa-right-from-bracket me-2"></i>Logout
        </button>

      </div>
    </div>
  );
};

export default Profile;