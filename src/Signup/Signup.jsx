/**
 * Signup — matches D2D design screenshots
 * Role cards (Farmer/Buyer/Dealer/ShopOwner), personal details,
 * location with village/city/district/pin, password, OTP verify
 */
import React, { useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useLang } from '../i18n/LangContext';
import { registerUser } from '../services/api';
import './Signup.css';

const DISTRICTS = [
  'Chennai','Coimbatore','Madurai','Trichy','Salem','Tirunelveli','Erode',
  'Vellore','Thanjavur','Dindigul','Namakkal','Dharmapuri','Tirupur',
  'Hosur','Karur','Pudukkottai','Ramanathapuram','Virudhunagar','Thoothukudi',
  'Krishnagiri','The Nilgiris','Perambalur','Ariyalur','Cuddalore',
  'Villupuram','Kallakurichi','Kanchipuram','Chengalpattu','Other',
];

const ROLES = [
  { key: 'farmer',    icon: '👨‍🌾', label: 'Farmer',     sub: 'Sell my harvest' },
  { key: 'buyer',     icon: '🛒',   label: 'Buyer',      sub: 'Buy fresh produce' },
  { key: 'dealer',    icon: '🤝',   label: 'Dealer',     sub: 'Sell agri products' },
  { key: 'shopowner', icon: '🏪',   label: 'Shop owner', sub: 'Fertilizer / Seeds' },
];

const Signup = () => {
  const { lang, toggleLang } = useLang();
  const navigate = useNavigate();
  const [role,    setRole]    = useState('farmer');
  const [form,    setForm]    = useState({
    fullName: '', mobile: '', password: '', confirmPassword: '',
    village: '', city: '', district: '', pinCode: '',
  });
  const [showPass,    setShowPass]    = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error,       setError]       = useState('');
  const [submitting,  setSubmitting]  = useState(false);
  const [otpSent,     setOtpSent]     = useState(false);
  const [otp,         setOtp]         = useState(['', '', '', '', '', '']);
  const otpRefs = useRef([]);

  const change = (k, v) => { setForm(f => ({ ...f, [k]: v })); setError(''); };

  const handleOtpChange = (i, v) => {
    if (!/^\d?$/.test(v)) return;
    const next = [...otp]; next[i] = v; setOtp(next);
    if (v && i < 5) otpRefs.current[i + 1]?.focus();
  };
  const handleOtpKeyDown = (i, e) => {
    if (e.key === 'Backspace' && !otp[i] && i > 0) otpRefs.current[i - 1]?.focus();
  };

  const validate = () => {
    if (!form.fullName.trim())           return 'Please enter your full name.';
    if (form.mobile.length < 10)         return 'Enter a valid 10-digit mobile number.';
    if (form.password.length < 6)        return 'Password must be at least 6 characters.';
    if (form.password !== form.confirmPassword) return 'Passwords do not match.';
    if (!form.district)                  return 'Please select your district.';
    if (form.pinCode.length < 6)         return 'Enter a valid 6-digit pin code.';
    return '';
  };

  const submit = async (e) => {
    e.preventDefault();
    const err = validate();
    if (err) { setError(err); return; }
    setSubmitting(true); setError('');
    try {
      const res = await registerUser({ ...form, role });
      if (res?.token) localStorage.setItem('d2d_token', res.token);
      navigate('/Profile');
    } catch {
      // Demo: show OTP step
      setOtpSent(true);
    } finally { setSubmitting(false); }
  };

  const verifyOtp = () => {
    localStorage.setItem('d2d_user', JSON.stringify({ name: form.fullName, mobile: form.mobile, role, district: form.district, village: form.village, city: form.city }));
    localStorage.setItem('d2d_token', 'demo-token');
    navigate('/Profile');
  };

  /* ── OTP verification step ── */
  if (otpSent) return (
    <div className="signup-page">
      <div className="signup-card fade-up">
        <div className="signup-logo-wrap">
          <div className="signup-logo">D2D</div>
        </div>
        <h2 className="signup-title">Verify Your Number</h2>
        <p className="signup-sub">OTP sent to +91 {form.mobile}</p>
        <div className="otp-row" style={{ margin: '24px 0' }}>
          {otp.map((v, i) => (
            <input
              key={i}
              ref={el => otpRefs.current[i] = el}
              className="otp-digit"
              type="tel"
              maxLength={1}
              value={v}
              onChange={e => handleOtpChange(i, e.target.value)}
              onKeyDown={e => handleOtpKeyDown(i, e)}
            />
          ))}
        </div>
        <button className="signup-submit-btn" onClick={verifyOtp} style={{ width: '100%' }}>
          <i className="fa-solid fa-check me-2"></i>Verify & Create Account
        </button>
        <div className="signup-footer-row" style={{ marginTop: 14 }}>
          Didn't get OTP? <button className="signup-link-btn" onClick={() => {}}>Resend</button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="signup-page">
      <div className="signup-card fade-up">

        {/* Logo */}
        <div className="signup-logo-wrap">
          <div className="signup-logo">D2D</div>
        </div>

        <h2 className="signup-title">Create Your Account</h2>
        <p className="signup-sub">Have great success for your role in Tamil Nadu</p>

        <form onSubmit={submit} className="signup-form">

          {/* ── Role selector ── */}
          <div className="signup-section-head">Who are you?</div>
          <div className="role-grid">
            {ROLES.map(r => (
              <button
                key={r.key}
                type="button"
                className={`role-card ${role === r.key ? 'selected' : ''}`}
                onClick={() => setRole(r.key)}
              >
                <div className="role-icon">{r.icon}</div>
                <div className="role-name">{r.label}</div>
                <div className="role-sub">{r.sub}</div>
              </button>
            ))}
          </div>

          {/* ── Personal details ── */}
          <div className="signup-section-head">Personal details</div>

          <div className="signup-field">
            <label className="signup-label">Full name *</label>
            <input
              className="signup-input"
              placeholder="Manigandan J"
              value={form.fullName}
              onChange={e => change('fullName', e.target.value)}
              required
            />
          </div>

          <div className="signup-field">
            <label className="signup-label">Mobile number *</label>
            <div className="signup-input-group">
              <span className="signup-prefix">+91</span>
              <input
                className="signup-input no-border"
                type="tel"
                maxLength={10}
                placeholder="7639091111"
                value={form.mobile}
                onChange={e => change('mobile', e.target.value.replace(/\D/, ''))}
                required
              />
            </div>
            <span className="signup-hint">
              <i className="fa-solid fa-circle-exclamation" style={{color:'#e8a020'}}></i>
              An OTP will be sent to verify your mobile number
            </span>
          </div>

          <div className="signup-field">
            <label className="signup-label">Password *</label>
            <div className="signup-input-group">
              <input
                className="signup-input no-border"
                type={showPass ? 'text' : 'password'}
                placeholder="Create a strong password"
                value={form.password}
                onChange={e => change('password', e.target.value)}
                required
              />
              <button type="button" className="signup-show-btn" onClick={() => setShowPass(!showPass)}>
                <i className={`fa-solid ${showPass ? 'fa-eye-slash' : 'fa-eye'}`}></i>
              </button>
            </div>
          </div>

          <div className="signup-field">
            <label className="signup-label">Confirm password *</label>
            <div className="signup-input-group">
              <input
                className="signup-input no-border"
                type={showConfirm ? 'text' : 'password'}
                placeholder="Re-enter your password"
                value={form.confirmPassword}
                onChange={e => change('confirmPassword', e.target.value)}
                required
              />
              <button type="button" className="signup-show-btn" onClick={() => setShowConfirm(!showConfirm)}>
                <i className={`fa-solid ${showConfirm ? 'fa-eye-slash' : 'fa-eye'}`}></i>
              </button>
            </div>
            {form.confirmPassword && form.password !== form.confirmPassword && (
              <span className="signup-hint" style={{color:'#ef4444'}}>
                <i className="fa-solid fa-circle-exclamation"></i> Passwords do not match
              </span>
            )}
          </div>

          {/* ── Location ── */}
          <div className="signup-section-head">Location</div>

          <div className="signup-field">
            <label className="signup-label">Village / Area</label>
            <div className="signup-input-group">
              <span className="signup-prefix"><i className="fa-solid fa-house"></i></span>
              <input
                className="signup-input no-border"
                placeholder="e.g. Gangavalli"
                value={form.village}
                onChange={e => change('village', e.target.value)}
              />
            </div>
          </div>

          <div className="signup-field">
            <label className="signup-label">City</label>
            <div className="signup-input-group">
              <span className="signup-prefix"><i className="fa-solid fa-city"></i></span>
              <input
                className="signup-input no-border"
                placeholder="e.g. Salem"
                value={form.city}
                onChange={e => change('city', e.target.value)}
              />
            </div>
          </div>

          <div className="signup-field">
            <label className="signup-label">District *</label>
            <div className="signup-input-group">
              <span className="signup-prefix"><i className="fa-solid fa-map"></i></span>
              <select
                className="signup-input no-border"
                value={form.district}
                onChange={e => change('district', e.target.value)}
                required
              >
                <option value="">Select district</option>
                {DISTRICTS.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
          </div>

          <div className="signup-field">
            <label className="signup-label">Pin code *</label>
            <div className="signup-input-group">
              <span className="signup-prefix"><i className="fa-solid fa-location-pin" style={{color:'#e8a020'}}></i></span>
              <input
                className="signup-input no-border"
                type="tel"
                maxLength={6}
                placeholder="636105"
                value={form.pinCode}
                onChange={e => change('pinCode', e.target.value.replace(/\D/, ''))}
                required
              />
              {form.pinCode.length === 6 && (
                <span className="signup-pin-check"><i className="fa-solid fa-circle-check"></i></span>
              )}
            </div>
          </div>

          {error && (
            <div className="signup-error">
              <i className="fa-solid fa-circle-exclamation"></i> {error}
            </div>
          )}

          <button className="signup-submit-btn" type="submit" disabled={submitting}>
            {submitting
              ? <><span className="spinner-border spinner-border-sm me-2"></span>Creating account...</>
              : <><i className="fa-solid fa-user-plus me-2"></i>Create account & verify OTP</>}
          </button>
        </form>

        <div className="signup-footer-row">
          Already have account?&nbsp;
          <Link to="/Login" className="signup-link">Login</Link>
        </div>

      </div>
    </div>
  );
};

export default Signup;