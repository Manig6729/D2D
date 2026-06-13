/**
 * Settings Page — D2D Farm to Door
 * Sections: Account, Preferences, Support, About, Logout
 */
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Settings.css';
import { useLang } from '../i18n/LangContext';

/* ── helpers ── */
const user = () => ({
  name:     localStorage.getItem('d2d_name')     || 'Farmer',
  phone:    localStorage.getItem('d2d_phone')    || '',
  district: localStorage.getItem('d2d_district') || 'Tamil Nadu',
});

/* ── sub-components ── */

const SectionHeader = ({ icon, title }) => (
  <div className="settings-section-header">
    <span className="settings-section-icon">{icon}</span>
    <span className="settings-section-title">{title}</span>
  </div>
);

const SettingsRow = ({ icon, label, sublabel, onClick, rightEl, danger, noBorder }) => (
  <button
    className={`settings-row ${danger ? 'danger' : ''} ${noBorder ? 'no-border' : ''}`}
    onClick={onClick}
  >
    <span className={`settings-row-icon ${danger ? 'danger' : ''}`}>{icon}</span>
    <span className="settings-row-body">
      <span className="settings-row-label">{label}</span>
      {sublabel && <span className="settings-row-sub">{sublabel}</span>}
    </span>
    <span className="settings-row-right">
      {rightEl ?? <span className="settings-row-arrow">›</span>}
    </span>
  </button>
);

const Toggle = ({ on, onToggle }) => (
  <button
    onClick={onToggle}
    className={`settings-toggle ${on ? 'on' : 'off'}`}
    aria-checked={on}
    role="switch"
  >
    <span className="settings-toggle-thumb" />
  </button>
);

/* ── Modal ── */
const Modal = ({ title, children, onClose }) => (
  <div className="settings-modal-backdrop" onClick={onClose}>
    <div className="settings-modal" onClick={e => e.stopPropagation()}>
      <div className="settings-modal-header">
        <span className="settings-modal-title">{title}</span>
        <button className="settings-modal-close" onClick={onClose}>✕</button>
      </div>
      <div className="settings-modal-body">{children}</div>
    </div>
  </div>
);

/* ── Feedback Form ── */
const FeedbackForm = ({ onClose }) => {
  const [type, setType]       = useState('suggestion');
  const [msg, setMsg]         = useState('');
  const [sent, setSent]       = useState(false);

  const send = () => {
    if (!msg.trim()) return;
    setSent(true);
    setTimeout(onClose, 1800);
  };

  if (sent) return (
    <div className="settings-feedback-success">
      <span>✅</span>
      <p>Thank you! Your feedback has been sent.</p>
    </div>
  );

  return (
    <div className="settings-feedback-form">
      <div className="settings-chip-row">
        {['suggestion','bug','question','other'].map(k => (
          <button
            key={k}
            className={`settings-chip ${type === k ? 'active' : ''}`}
            onClick={() => setType(k)}
          >
            {{ suggestion:'💡 Suggestion', bug:'🐛 Bug', question:'❓ Question', other:'💬 Other' }[k]}
          </button>
        ))}
      </div>
      <textarea
        className="settings-textarea"
        placeholder="Tell us what's on your mind…"
        rows={4}
        value={msg}
        onChange={e => setMsg(e.target.value)}
      />
      <button className="settings-submit-btn" onClick={send}>Send Feedback</button>
    </div>
  );
};

/* ── Help Accordion ── */
const FAQ_ITEMS = [
  { q: 'How do I place an order?',         a: 'Go to the Dealer or Fertilizer page, browse products, and tap "Order Now". Fill in your details and submit.' },
  { q: 'How do I contact a seller?',       a: 'On each product listing you will see the seller\'s phone number. Tap to call directly.' },
  { q: 'Can I use this app in Tamil?',     a: 'Yes! Tap the 🇮🇳 தமிழ் button in the top bar to switch to Tamil language.' },
  { q: 'How do I track my order?',         a: 'Go to Profile → My Orders to see the latest status of your orders.' },
  { q: 'I forgot my password. What now?',  a: 'On the Login page, tap "Forgot Password" and enter your registered phone number.' },
];

const HelpFAQ = () => {
  const [open, setOpen] = useState(null);
  return (
    <div className="settings-faq">
      {FAQ_ITEMS.map((item, i) => (
        <div key={i} className={`settings-faq-item ${open === i ? 'open' : ''}`}>
          <button className="settings-faq-q" onClick={() => setOpen(open === i ? null : i)}>
            <span>{item.q}</span>
            <span className="settings-faq-chevron">{open === i ? '▲' : '▼'}</span>
          </button>
          {open === i && <div className="settings-faq-a">{item.a}</div>}
        </div>
      ))}
    </div>
  );
};

/* ── Logout Confirm ── */
const LogoutConfirm = ({ onConfirm, onClose }) => (
  <div className="settings-logout-confirm">
    <div className="settings-logout-icon">👋</div>
    <p>Are you sure you want to log out of your D2D account?</p>
    <div className="settings-logout-actions">
      <button className="settings-cancel-btn" onClick={onClose}>Cancel</button>
      <button className="settings-logout-btn" onClick={onConfirm}>Yes, Log Out</button>
    </div>
  </div>
);

/* ════════════════════════
   MAIN COMPONENT
════════════════════════ */
const Settings = () => {
  const navigate = useNavigate();
  const { lang, toggleLang } = useLang();
  const u = user();

  const [modal,        setModal]        = useState(null); // 'feedback' | 'help' | 'logout' | 'about'
  const [notifications, setNotifications] = useState(
    () => localStorage.getItem('d2d_notif') !== 'false'
  );
  const [darkMode,     setDarkMode]     = useState(false);

  const toggleNotif = () => {
    const next = !notifications;
    setNotifications(next);
    localStorage.setItem('d2d_notif', String(next));
  };

  const doLogout = () => {
    localStorage.removeItem('d2d_token');
    localStorage.removeItem('d2d_name');
    localStorage.removeItem('d2d_phone');
    navigate('/Login');
  };

  return (
    <div className="settings-page">

      {/* ── Profile Card ── */}
      <div className="settings-profile-card" onClick={() => navigate('/Profile')}>
        <div className="settings-avatar">👨‍🌾</div>
        <div className="settings-profile-info">
          <div className="settings-profile-name">{u.name}</div>
          <div className="settings-profile-meta">
            {u.phone && <span>📞 {u.phone}</span>}
            <span>📍 {u.district}</span>
          </div>
        </div>
        <span className="settings-profile-arrow">›</span>
      </div>

      {/* ── Account ── */}
      <div className="settings-card">
        <SectionHeader icon="👤" title="Account" />
        <SettingsRow icon="✏️" label="Edit Profile"        sublabel="Name, phone, district"    onClick={() => navigate('/Profile')} />
        <SettingsRow icon="🔒" label="Change Password"     sublabel="Update your password"     onClick={() => {}} />
        <SettingsRow icon="📍" label="Saved Addresses"     sublabel="Delivery locations"       onClick={() => {}} noBorder />
      </div>

      {/* ── Preferences ── */}
      <div className="settings-card">
        <SectionHeader icon="⚙️" title="Preferences" />
        <SettingsRow
          icon="🌐"
          label="Language"
          sublabel={lang === 'en' ? 'English' : 'தமிழ்'}
          onClick={toggleLang}
          rightEl={
            <span className="settings-lang-pill">{lang === 'en' ? '🇮🇳 தமிழ்' : '🇬🇧 EN'}</span>
          }
        />
        <SettingsRow
          icon="🔔"
          label="Notifications"
          sublabel="Order updates & alerts"
          onClick={toggleNotif}
          rightEl={<Toggle on={notifications} onToggle={toggleNotif} />}
        />
        <SettingsRow
          icon="🌙"
          label="Dark Mode"
          sublabel="Coming soon"
          onClick={() => {}}
          rightEl={<Toggle on={darkMode} onToggle={() => setDarkMode(p => !p)} />}
          noBorder
        />
      </div>

      {/* ── Support ── */}
      <div className="settings-card">
        <SectionHeader icon="🤝" title="Support" />
        <SettingsRow icon="💬" label="Send Feedback"   sublabel="Suggestions, bugs, ideas"    onClick={() => setModal('feedback')} />
        <SettingsRow icon="❓" label="Help & FAQ"       sublabel="Common questions answered"   onClick={() => setModal('help')} />
        <SettingsRow icon="📞" label="Contact Support"  sublabel="+91 98765 43210"             onClick={() => window.open('tel:+919876543210')} noBorder />
      </div>

      {/* ── About ── */}
      <div className="settings-card">
        <SectionHeader icon="🌱" title="About" />
        <SettingsRow icon="ℹ️" label="About D2D"          sublabel="Farm to Door — version 1.0"  onClick={() => setModal('about')} />
        <SettingsRow icon="📄" label="Privacy Policy"     sublabel=""                            onClick={() => {}} />
        <SettingsRow icon="📋" label="Terms of Service"   sublabel=""                            onClick={() => {}} noBorder />
      </div>

      {/* ── Logout ── */}
      <div className="settings-card">
        <SettingsRow
          icon="🚪"
          label="Log Out"
          sublabel="Sign out of your account"
          onClick={() => setModal('logout')}
          danger
          noBorder
        />
      </div>

      <div className="settings-footer">D2D Farm to Door · v1.0.0 · Made with 💚 in Tamil Nadu</div>

      {/* ── Modals ── */}
      {modal === 'feedback' && (
        <Modal title="💬 Send Feedback" onClose={() => setModal(null)}>
          <FeedbackForm onClose={() => setModal(null)} />
        </Modal>
      )}

      {modal === 'help' && (
        <Modal title="❓ Help & FAQ" onClose={() => setModal(null)}>
          <HelpFAQ />
        </Modal>
      )}

      {modal === 'logout' && (
        <Modal title="Log Out" onClose={() => setModal(null)}>
          <LogoutConfirm onConfirm={doLogout} onClose={() => setModal(null)} />
        </Modal>
      )}

      {modal === 'about' && (
        <Modal title="🌱 About D2D" onClose={() => setModal(null)}>
          <div className="settings-about">
            <div className="settings-about-logo">D2D</div>
            <h3>Farm to Door</h3>
            <p>Connecting Tamil Nadu farmers directly with quality seeds, fertilizers, and agricultural resources — without middlemen.</p>
            <div className="settings-about-chips">
              <span>🌾 Seeds</span>
              <span>🌿 Fertilizers</span>
              <span>🛒 Dealers</span>
              <span>🤖 AI Chat</span>
            </div>
            <p className="settings-about-version">Version 1.0.0 · Build 2025</p>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default Settings;
