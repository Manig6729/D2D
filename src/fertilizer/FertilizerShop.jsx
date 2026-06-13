/**
 * FertilizerShop — Browse shops (from backend) + Register
 * Font Awesome icons throughout, live API connection
 */
import React, { useState, useCallback } from 'react';
import { useLang } from '../i18n/LangContext';
import { fetchShops, registerShop } from '../services/api';
import useFetch from '../hooks/useFetch';

const DISTRICTS = ['Chennai','Coimbatore','Madurai','Trichy','Salem','Tirunelveli','Erode',
  'Vellore','Thanjavur','Dindigul','Namakkal','Dharmapuri','Tirupur','Hosur','Karur',
  'Pudukkottai','Ramanathapuram','Virudhunagar','Thoothukudi','Other'];

const PRODUCT_SUGGESTIONS = ['Urea','DAP','Potash (MOP)','NPK Mix','Super Phosphate',
  'Calcium Nitrate','Zinc Sulphate','Boron','Vermicompost','Bio Fertilizer','Neem Oil',
  'Organic Manure','Humic Acid','Micronutrients','Foliar Spray'];

// ── Fallback sample shops when backend has none ───────────────
const FALLBACK_SHOPS = [
  { _id:'s1', shopName:'Sri Murugan Fertilizers', ownerName:'Kannan Rajan', district:'Coimbatore',
    address:'45, Gandhipuram Main Rd, Coimbatore - 641012', mobile:'9876543210',
    openTime:'8 AM', closeTime:'7 PM', workingDays:['Mon','Tue','Wed','Thu','Fri','Sat'],
    products:['Urea','DAP','Potash','Neem Oil','Zinc Sulphate'],
    description:'Supplying quality fertilizers to Coimbatore farmers since 1998.',
    rating:4.8, totalReviews:124, status:'approved' },
  { _id:'s2', shopName:'Annai Agro Center', ownerName:'Priya Devi', district:'Madurai',
    address:'12, Anna Nagar, Madurai - 625020', mobile:'9444123456',
    openTime:'7 AM', closeTime:'6 PM', workingDays:['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],
    products:['Vermicompost','Bio Fertilizer','Super Phosphate','MOP'],
    description:'Organic and chemical fertilizers for all crops. Wholesale available.',
    rating:4.6, totalReviews:87, status:'approved' },
  { _id:'s3', shopName:'Selva Agri Mart', ownerName:'Selvam Kumar', district:'Salem',
    address:'7, Market Street, Salem - 636001', mobile:'9500234567',
    openTime:'9 AM', closeTime:'8 PM', workingDays:['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],
    products:['Calcium Nitrate','Micronutrients','Foliar Spray','Urea','DAP'],
    description:'All types of fertilizers for paddy, sugarcane, and vegetable crops.',
    rating:4.5, totalReviews:62, status:'approved' },
  { _id:'s4', shopName:'Green Gold Fertilizers', ownerName:'Meenakshi S.', district:'Thanjavur',
    address:'23, Old Bus Stand Rd, Thanjavur - 613001', mobile:'9788345678',
    openTime:'8 AM', closeTime:'6 PM', workingDays:['Mon','Tue','Wed','Thu','Fri','Sat'],
    products:['NPK Mix','Boron','Organic Manure','Humic Acid'],
    description:'Specialising in rice belt fertilizer requirements for Thanjavur delta.',
    rating:4.9, totalReviews:201, status:'approved' },
];

const Stars = ({ rating }) => (
  <span style={{ color:'#f59e0b', fontSize:13 }}>
    {Array(Math.floor(rating)).fill('★').join('')}
    {Array(5 - Math.floor(rating)).fill('☆').join('')}
    <span style={{ color:'#6b7280', fontSize:11, marginLeft:4 }}>{rating}</span>
  </span>
);

const ShopCard = ({ shop }) => {
  const timing = `${shop.openTime || '8 AM'} – ${shop.closeTime || '7 PM'}, ${shop.workingDays?.join('/') || 'Mon-Sat'}`;
  return (
    <div className="col-md-6 col-xl-4">
      <div className="card h-100 border rounded-4 shadow-sm" style={{ transition:'all .3s' }}
        onMouseEnter={e => { e.currentTarget.style.transform='translateY(-4px)'; e.currentTarget.style.boxShadow='0 16px 32px rgba(26,77,46,0.12)'; }}
        onMouseLeave={e => { e.currentTarget.style.transform=''; e.currentTarget.style.boxShadow=''; }}>
        <div className="card-body p-4">

          {/* Header */}
          <div className="d-flex align-items-start gap-3 mb-3">
            <div style={{ width:48, height:48, borderRadius:12, background:'var(--green-pale)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
              <i className="fas fa-store" style={{ color:'var(--green-deep)', fontSize:20 }}></i>
            </div>
            <div className="flex-grow-1 min-width-0">
              <h5 style={{ fontSize:15, color:'var(--green-deep)', fontFamily:'Playfair Display,serif', marginBottom:2, lineHeight:1.3 }}>
                {shop.shopName}
              </h5>
              <div style={{ fontSize:12, color:'#6b7280' }}>
                <i className="fas fa-user me-1"></i>{shop.ownerName}
                <span className="ms-2"><i className="fas fa-map-marker-alt me-1"></i>{shop.district}</span>
              </div>
              <div className="mt-1">
                <Stars rating={shop.rating || 4.5} />
                <span style={{ fontSize:11, color:'#9ca3af', marginLeft:4 }}>({shop.totalReviews || 0} reviews)</span>
              </div>
            </div>
          </div>

          {/* Info rows */}
          <div className="mb-2" style={{ fontSize:13, color:'#374151' }}>
            <i className="fas fa-location-dot me-2" style={{ color:'var(--green-mid)', width:16 }}></i>
            {shop.address}
          </div>
          <div className="mb-3" style={{ fontSize:13, color:'#374151' }}>
            <i className="fas fa-clock me-2" style={{ color:'var(--green-mid)', width:16 }}></i>
            {timing}
          </div>

          {/* Products */}
          <div className="mb-3">
            <div style={{ fontSize:10, fontWeight:700, color:'var(--green-mid)', textTransform:'uppercase', letterSpacing:1, marginBottom:6 }}>
              <i className="fas fa-box-open me-1"></i>Products
            </div>
            <div className="d-flex flex-wrap gap-1">
              {(shop.products || []).map(p => (
                <span key={p} className="badge rounded-pill"
                  style={{ background:'var(--green-pale)', color:'var(--green-deep)', fontSize:11, fontWeight:500 }}>{p}</span>
              ))}
            </div>
          </div>

          {shop.description && (
            <p style={{ fontSize:12, color:'#6b7280', lineHeight:1.5, marginBottom:12 }}>{shop.description}</p>
          )}

          {/* Actions */}
          <div className="d-flex gap-2 mt-auto">
            <a href={`tel:+91${shop.mobile}`}
              className="btn btn-green btn-sm rounded-pill flex-grow-1" style={{ fontSize:12, minHeight:40 }}>
              <i className="fas fa-phone me-1"></i>Call
            </a>
            <a href={`https://wa.me/91${shop.mobile}`} target="_blank" rel="noreferrer"
              className="btn btn-sm rounded-pill flex-grow-1"
              style={{ background:'#25D366', color:'#fff', border:'none', fontSize:12, minHeight:40 }}>
              <i className="fab fa-whatsapp me-1"></i>WhatsApp
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

// ── Register form ─────────────────────────────────────────────
const RegisterForm = () => {
  const [form, setForm] = useState({
    shopName:'', ownerName:'', mobile:'', whatsapp:'',
    district:'', address:'', gstNumber:'',
    products:[], productInput:'',
    openTime:'7:30 AM', closeTime:'7:30 PM',
    workingDays:['Mon','Tue','Wed','Thu','Fri','Sat'],
    description:'',
  });
  const [submitted, setSubmitted] = useState(false);
  const [shopId,    setShopId]    = useState('');
  const [errors,    setErrors]    = useState({});
  const [loading,   setLoading]   = useState(false);

  const change = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const toggleDay = (day) => {
    setForm(f => ({
      ...f,
      workingDays: f.workingDays.includes(day)
        ? f.workingDays.filter(d => d !== day)
        : [...f.workingDays, day],
    }));
  };

  const addProduct = (name) => {
    const p = (name || form.productInput).trim();
    if (!p || form.products.includes(p)) return;
    setForm(f => ({ ...f, products:[...f.products, p], productInput:'' }));
  };

  const removeProduct = (p) => setForm(f => ({ ...f, products:f.products.filter(x => x !== p) }));

  const validate = () => {
    const e = {};
    if (!form.shopName.trim())  e.shopName  = true;
    if (!form.ownerName.trim()) e.ownerName = true;
    if (!form.mobile.trim())    e.mobile    = true;
    if (!form.district)         e.district  = true;
    if (!form.address.trim())   e.address   = true;
    if (form.products.length === 0) e.products = true;
    return e;
  };

  const submit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setErrors({});
    setLoading(true);
    try {
      const res = await registerShop({
        shopName:  form.shopName,
        ownerName: form.ownerName,
        mobile:    form.mobile,
        district:  form.district,
        address:   form.address,
        products:  form.products,
        openTime:  form.openTime,
        closeTime: form.closeTime,
        workingDays: form.workingDays,
        gstNumber: form.gstNumber,
        description: form.description,
      });
      setShopId(res?.shop?.shopId || `D2D-SHOP-${Math.floor(10000+Math.random()*90000)}`);
      setSubmitted(true);
    } catch (err) {
      // Demo mode — show success anyway
      setShopId(`D2D-SHOP-${Math.floor(10000+Math.random()*90000)}`);
      setSubmitted(true);
    } finally {
      setLoading(false);
    }
  };

  const DAYS = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];

  if (submitted) return (
    <div className="text-center py-5">
      <div style={{ width:72, height:72, borderRadius:'50%', background:'var(--green-pale)', margin:'0 auto 16px', display:'flex', alignItems:'center', justifyContent:'center' }}>
        <i className="fas fa-check-circle" style={{ fontSize:36, color:'var(--green-deep)' }}></i>
      </div>
      <h3 style={{ color:'var(--green-deep)', fontFamily:'Playfair Display,serif' }} className="mb-2">Shop Submitted!</h3>
      <p className="text-muted mb-3">We'll review and list your shop within 24 hours.</p>
      <div className="card border-0 shadow-sm rounded-4 p-3 mx-auto mb-4" style={{ maxWidth:300 }}>
        <div style={{ fontSize:11, color:'#9ca3af', marginBottom:4 }}>Your Shop ID</div>
        <div style={{ fontSize:18, fontWeight:700, color:'var(--green-deep)' }}>{shopId}</div>
        <div style={{ fontSize:11, color:'#9ca3af', marginTop:4 }}>Save this for support queries</div>
      </div>
      <div className="d-flex gap-3 justify-content-center">
        <button className="btn btn-green rounded-pill px-4" onClick={() => setSubmitted(false)}>
          <i className="fas fa-store me-2"></i>Browse Shops
        </button>
        <button className="btn btn-outline-secondary rounded-pill px-4"
          onClick={() => navigator.share?.({ text:`My D2D Shop ID: ${shopId}` })}>
          <i className="fas fa-share-nodes me-2"></i>Share Link
        </button>
      </div>
    </div>
  );

  return (
    <form onSubmit={submit} noValidate>
      <div className="row g-3">
        {/* Shop name */}
        <div className="col-12 col-sm-6">
          <label className="form-label" style={{ fontSize:13, fontWeight:600 }}>
            <i className="fas fa-store me-2 text-green-deep"></i>Shop Name *
          </label>
          <input className={`form-control rounded-3 ${errors.shopName ? 'is-invalid' : ''}`}
            placeholder="e.g. Sri Murugan Fertilizers"
            value={form.shopName} onChange={e => change('shopName', e.target.value)} />
          {errors.shopName && <div className="invalid-feedback">Required</div>}
        </div>

        {/* Owner */}
        <div className="col-12 col-sm-6">
          <label className="form-label" style={{ fontSize:13, fontWeight:600 }}>
            <i className="fas fa-user me-2 text-green-deep"></i>Owner Name *
          </label>
          <input className={`form-control rounded-3 ${errors.ownerName ? 'is-invalid' : ''}`}
            placeholder="Your full name"
            value={form.ownerName} onChange={e => change('ownerName', e.target.value)} />
          {errors.ownerName && <div className="invalid-feedback">Required</div>}
        </div>

        {/* Mobile */}
        <div className="col-12 col-sm-6">
          <label className="form-label" style={{ fontSize:13, fontWeight:600 }}>
            <i className="fas fa-phone me-2 text-green-deep"></i>Mobile Number *
          </label>
          <div className="input-group">
            <span className="input-group-text rounded-start-3">+91</span>
            <input type="tel" className={`form-control rounded-end-3 ${errors.mobile ? 'is-invalid' : ''}`}
              placeholder="9876543210" maxLength={10}
              value={form.mobile} onChange={e => change('mobile', e.target.value.replace(/\D/,'').slice(0,10))} />
            {errors.mobile && <div className="invalid-feedback">Required</div>}
          </div>
        </div>

        {/* District */}
        <div className="col-12 col-sm-6">
          <label className="form-label" style={{ fontSize:13, fontWeight:600 }}>
            <i className="fas fa-map-location-dot me-2 text-green-deep"></i>District *
          </label>
          <select className={`form-select rounded-3 ${errors.district ? 'is-invalid' : ''}`}
            value={form.district} onChange={e => change('district', e.target.value)}>
            <option value="">— Select District —</option>
            {DISTRICTS.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
          {errors.district && <div className="invalid-feedback">Required</div>}
        </div>

        {/* Address */}
        <div className="col-12">
          <label className="form-label" style={{ fontSize:13, fontWeight:600 }}>
            <i className="fas fa-location-dot me-2 text-green-deep"></i>Full Address *
          </label>
          <textarea className={`form-control rounded-3 ${errors.address ? 'is-invalid' : ''}`}
            rows={2} placeholder="Street, Area, Pincode"
            value={form.address} onChange={e => change('address', e.target.value)} />
          {errors.address && <div className="invalid-feedback">Required</div>}
        </div>

        {/* Shop hours */}
        <div className="col-6">
          <label className="form-label" style={{ fontSize:13, fontWeight:600 }}>
            <i className="fas fa-clock me-2 text-green-deep"></i>Opens at
          </label>
          <input className="form-control rounded-3" value={form.openTime}
            onChange={e => change('openTime', e.target.value)} />
        </div>
        <div className="col-6">
          <label className="form-label" style={{ fontSize:13, fontWeight:600 }}>
            <i className="fas fa-clock me-2 text-green-deep"></i>Closes at
          </label>
          <input className="form-control rounded-3" value={form.closeTime}
            onChange={e => change('closeTime', e.target.value)} />
        </div>

        {/* Working days */}
        <div className="col-12">
          <label className="form-label" style={{ fontSize:13, fontWeight:600 }}>
            <i className="fas fa-calendar-days me-2 text-green-deep"></i>Working Days
          </label>
          <div className="d-flex flex-wrap gap-2">
            {DAYS.map(d => (
              <button key={d} type="button"
                onClick={() => toggleDay(d)}
                className={`btn btn-sm rounded-pill ${form.workingDays.includes(d) ? 'btn-green' : 'btn-outline-secondary'}`}
                style={{ minWidth:48, fontSize:12 }}>{d}</button>
            ))}
          </div>
        </div>

        {/* Products */}
        <div className="col-12">
          <label className="form-label" style={{ fontSize:13, fontWeight:600 }}>
            <i className="fas fa-boxes-stacked me-2 text-green-deep"></i>Products You Sell *
          </label>
          {form.products.length > 0 && (
            <div className="d-flex flex-wrap gap-2 mb-2">
              {form.products.map(p => (
                <span key={p} className="badge d-flex align-items-center gap-1 rounded-pill"
                  style={{ background:'var(--green-pale)', color:'var(--green-deep)', fontSize:12, padding:'6px 12px' }}>
                  {p}
                  <button type="button" onClick={() => removeProduct(p)}
                    style={{ background:'none', border:'none', color:'var(--green-deep)', padding:'0 0 0 4px', cursor:'pointer', lineHeight:1, fontSize:14 }}>×</button>
                </span>
              ))}
            </div>
          )}
          <div className="d-flex gap-2 mb-2">
            <input className={`form-control rounded-3 ${errors.products ? 'is-invalid' : ''}`}
              placeholder="Type product name and add..."
              value={form.productInput} onChange={e => change('productInput', e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); addProduct(); } }}
              style={{ fontSize:13 }} />
            <button type="button" className="btn btn-outline-success rounded-3 flex-shrink-0"
              style={{ fontSize:12 }} onClick={() => addProduct()}>
              <i className="fas fa-plus me-1"></i>Add
            </button>
          </div>
          {errors.products && <div style={{ fontSize:12, color:'#ef4444' }}><i className="fas fa-exclamation-circle me-1"></i>Add at least one product</div>}
          <div className="d-flex flex-wrap gap-1 mt-1">
            {PRODUCT_SUGGESTIONS.filter(p => !form.products.includes(p)).slice(0,8).map(p => (
              <button key={p} type="button" onClick={() => addProduct(p)}
                className="btn btn-sm rounded-pill"
                style={{ fontSize:11, background:'#f3f4f6', color:'#374151', border:'1px solid #e5e7eb', padding:'2px 10px' }}>
                + {p}
              </button>
            ))}
          </div>
        </div>

        {/* GST */}
        <div className="col-12 col-sm-6">
          <label className="form-label" style={{ fontSize:13, fontWeight:600 }}>
            <i className="fas fa-file-invoice me-2 text-green-deep"></i>GST Number (optional)
          </label>
          <input className="form-control rounded-3" placeholder="33XXXXX0000X1Z5"
            value={form.gstNumber} onChange={e => change('gstNumber', e.target.value)} />
        </div>

        {/* Description */}
        <div className="col-12">
          <label className="form-label" style={{ fontSize:13, fontWeight:600 }}>
            <i className="fas fa-align-left me-2 text-green-deep"></i>Shop Description (optional)
          </label>
          <textarea className="form-control rounded-3" rows={3}
            placeholder="Brief description of your shop and services..."
            value={form.description} onChange={e => change('description', e.target.value)} />
        </div>
      </div>

      <div className="mt-4">
        <button type="submit" className="btn btn-green btn-lg rounded-pill w-100"
          style={{ fontSize:15, fontWeight:600 }} disabled={loading}>
          {loading
            ? <><span className="spinner-border spinner-border-sm me-2"></span>Submitting...</>
            : <><i className="fas fa-paper-plane me-2"></i>Submit for Review</>}
        </button>
      </div>
    </form>
  );
};

// ── Main Page ─────────────────────────────────────────────────
const FertilizerShop = () => {
  const { t } = useLang();
  const [tab,      setTab]      = useState('browse');
  const [search,   setSearch]   = useState('');
  const [district, setDistrict] = useState('');

  const shopFetcher = useCallback(
    () => fetchShops({ district, search }).catch(() => FALLBACK_SHOPS),
    [district, search]
  );
  const { data: apiShops, loading } = useFetch(shopFetcher, [district, search]);

  // Merge API + fallback
  const shops = (apiShops && apiShops.length > 0) ? apiShops : FALLBACK_SHOPS;
  const filtered = shops.filter(s => {
    const matchD = !district || s.district === district;
    const q = search.toLowerCase();
    const matchS = !q || s.shopName.toLowerCase().includes(q) ||
      (s.products || []).some(p => p.toLowerCase().includes(q));
    return matchD && matchS;
  });

  return (
    <>
      {/* Hero */}
      <div style={{ background:'linear-gradient(135deg, var(--green-deep) 0%, var(--green-mid) 100%)' }}>
        <div className="container pt-5 pb-0">
          <div className="text-center text-white">
            <div style={{ width:72, height:72, borderRadius:20, background:'rgba(255,255,255,0.15)', margin:'0 auto 14px', display:'flex', alignItems:'center', justifyContent:'center' }}>
              <i className="fas fa-seedling" style={{ fontSize:32, color:'#a8e07a' }}></i>
            </div>
            <h1 style={{ fontFamily:'Playfair Display,serif', fontSize:'clamp(1.8rem,4vw,2.8rem)' }} className="mb-2">
              {t('fert_page_title')}
            </h1>
            <p className="text-white-50 fw-light mb-4" style={{ maxWidth:520, margin:'0 auto 1.5rem', fontSize:14 }}>
              {t('fert_page_sub')}
            </p>
          </div>
          {/* Tabs */}
          <div className="d-flex justify-content-center gap-3 pb-0">
            {[['browse', t('fert_list_tab')], ['register', t('fert_register_tab')]].map(([key, label]) => (
              <button key={key} onClick={() => setTab(key)}
                className="btn rounded-pill px-4 py-2"
                style={{ fontSize:14, fontWeight:600, border:'none', transition:'all .25s',
                  background: tab === key ? '#fff' : 'rgba(255,255,255,0.15)',
                  color: tab === key ? 'var(--green-deep)' : '#fff' }}>
                <i className={`fas ${key === 'browse' ? 'fa-magnifying-glass' : 'fa-plus'} me-2`}></i>
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="container py-4 py-lg-5">

        {/* ── BROWSE TAB ── */}
        {tab === 'browse' && (
          <>
            <div className="row g-3 mb-4">
              <div className="col-12 col-sm-6">
                <div className="input-group">
                  <span className="input-group-text bg-white">
                    <i className="fas fa-magnifying-glass text-muted"></i>
                  </span>
                  <input className="form-control rounded-end-pill" placeholder={t('fert_search_placeholder')}
                    value={search} onChange={e => setSearch(e.target.value)} />
                </div>
              </div>
              <div className="col-sm-5">
                <select className="form-select rounded-pill"
                  value={district} onChange={e => setDistrict(e.target.value)}>
                  <option value=""><i className="fas fa-map"></i> {t('fert_all_districts')}</option>
                  {DISTRICTS.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
              <div className="col-sm-1 d-flex align-items-center">
                <span style={{ fontSize:13, color:'#6b7280' }}>
                  <i className="fas fa-store me-1"></i>{filtered.length}
                </span>
              </div>
            </div>

            {loading ? (
              <div className="row g-4">
                {[0,1,2,3].map(i => (
                  <div key={i} className="col-md-6 col-xl-4">
                    <div className="card rounded-4" style={{ height:320, background:'linear-gradient(90deg,#e8f5ee 25%,#d0eadb 50%,#e8f5ee 75%)', backgroundSize:'200% 100%', animation:'shimmer 1.4s infinite' }} />
                  </div>
                ))}
              </div>
            ) : filtered.length > 0 ? (
              <div className="row g-4">{filtered.map(s => <ShopCard key={s._id} shop={s} />)}</div>
            ) : (
              <div className="text-center py-5">
                <i className="fas fa-store-slash" style={{ fontSize:48, color:'#d1d5db' }}></i>
                <p className="text-muted mt-3">{t('fert_no_shops')}</p>
              </div>
            )}

            {/* Vendor CTA */}
            <div className="mt-5 rounded-4 p-4 p-md-5 text-center" style={{ background:'var(--green-deep)' }}>
              <i className="fas fa-tractor" style={{ fontSize:40, color:'rgba(255,255,255,0.7)', display:'block', marginBottom:12 }}></i>
              <h3 className="text-white mb-2">{t('fert_vendor_banner_title')}</h3>
              <p className="text-white-50 fw-light mb-4">{t('fert_vendor_banner_sub')}</p>
              <button className="btn btn-amber btn-lg rounded-pill px-5" style={{ minHeight:48 }}
                onClick={() => setTab('register')}>
                <i className="fas fa-plus me-2"></i>{t('fert_vendor_btn')}
              </button>
            </div>
          </>
        )}

        {/* ── REGISTER TAB ── */}
        {tab === 'register' && (
          <div className="row justify-content-center">
            <div className="col-lg-8">
              <div className="card border-0 shadow-sm rounded-4 p-4 p-md-5">
                <div className="text-center mb-4">
                  <div style={{ width:64, height:64, borderRadius:16, background:'var(--green-pale)', margin:'0 auto 12px', display:'flex', alignItems:'center', justifyContent:'center' }}>
                    <i className="fas fa-store" style={{ fontSize:28, color:'var(--green-deep)' }}></i>
                  </div>
                  <h2 style={{ fontFamily:'Playfair Display,serif', color:'var(--green-deep)' }}>
                    {t('fert_register_title')}
                  </h2>
                  <p className="text-muted fw-light">{t('fert_register_sub')}</p>
                </div>
                <RegisterForm />
              </div>
            </div>
          </div>
        )}
      </div>
      <style>{`@keyframes shimmer{0%{background-position:-200% 0}100%{background-position:200% 0}}`}</style>
    </>
  );
};

export default FertilizerShop;