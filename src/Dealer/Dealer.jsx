/**
 * Dealer — mobile-first, bottom sheet order modal
 */
import React, { useState, useEffect, useRef, useCallback } from 'react';
import useFetch from '../hooks/useFetch';
import { fetchListings, placeOrder } from '../services/api';

const CROPS = ['All Crops','Paddy','Tomato','Onion','Maize','Banana','Groundnut'];

const ListingCard = ({ listing, onOrder }) => (
  <div className="col-12 col-md-6 col-xl-4">
    <div className="card border h-100 rounded-4 overflow-hidden"
      style={{ transition: 'all .3s', opacity: listing.available ? 1 : 0.75 }}>
      <div className="position-relative" style={{ height: 160 }}>
        <img src={listing.img} alt={listing.crop} className="w-100 h-100" style={{ objectFit: 'cover' }}
          onError={e => { e.target.src = 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=600&q=80'; }} />
        <div className="position-absolute w-100 h-100 top-0 start-0"
          style={{ background: 'linear-gradient(to bottom,transparent 40%,rgba(0,0,0,0.5) 100%)' }} />
        <span className={`position-absolute top-0 end-0 m-2 badge rounded-pill ${listing.available ? 'bg-success' : 'bg-secondary'}`}
          style={{ fontSize: 11 }}>
          {listing.available ? '● Available' : '● Sold Out'}
        </span>
        <div className="position-absolute bottom-0 start-0 p-3 text-white">
          <div className="d-flex align-items-center gap-2">
            <span style={{ fontSize: 20 }}>{listing.emoji}</span>
            <div>
              <div className="fw-bold" style={{ fontSize: 14 }}>{listing.crop}</div>
              <div style={{ fontSize: 11, opacity: .85 }}>📍 {listing.location}</div>
            </div>
          </div>
        </div>
      </div>
      <div className="card-body d-flex flex-column p-3">
        <div className="d-flex align-items-center gap-2 mb-3 pb-3 border-bottom">
          <div className="d-flex align-items-center justify-content-center rounded-circle flex-shrink-0"
            style={{ width: 36, height: 36, background: 'var(--green-pale)', fontSize: 16 }}>{listing.avatar}</div>
          <div className="flex-grow-1 min-width-0">
            <div className="fw-500 text-truncate" style={{ fontWeight: 500, fontSize: 13 }}>{listing.farmer}</div>
            <div className="text-muted" style={{ fontSize: 11 }}>⭐ {listing.rating} · {listing.deals} deals</div>
          </div>
          <div className="text-end flex-shrink-0">
            <div className="text-green fw-bold" style={{ fontSize: 15 }}>₹{listing.price.toLocaleString()}</div>
            <div className="text-muted" style={{ fontSize: 10 }}>per {listing.unit}</div>
          </div>
        </div>
        <div className="row g-1 mb-3">
          {[['📦 Qty',listing.qty],['📅 Harvest',listing.harvest],['🏷 Quality',listing.quality],['💧 Moisture',listing.moisture]].map(([k,v]) => (
            <div className="col-6" key={k}>
              <div className="rounded-3 p-2" style={{ background: '#f8f9fa' }}>
                <div className="text-muted" style={{ fontSize: 9, textTransform: 'uppercase', letterSpacing: .8 }}>{k}</div>
                <div className="fw-500" style={{ fontSize: 12, fontWeight: 500 }}>{v}</div>
              </div>
            </div>
          ))}
        </div>
        <div className="d-flex flex-wrap gap-1 mb-3">
          {listing.tags.map((tg, i) => (
            <span key={i} className="badge rounded-pill" style={{ fontSize: 10, background: 'var(--green-pale)', color: 'var(--green-mid)' }}>{tg}</span>
          ))}
        </div>
        <div className="d-flex gap-2 mt-auto">
          <a href={`tel:+91${listing.phone}`} className="btn btn-outline-secondary btn-sm rounded-pill" style={{ minHeight: 40 }}>📞</a>
          <a href={`https://wa.me/91${listing.phone}`} target="_blank" rel="noreferrer"
            className="btn btn-sm rounded-pill text-white" style={{ background: '#25D366', border: 'none', minHeight: 40 }}>💬</a>
          <button
            className={`btn btn-sm rounded-pill flex-grow-1 fw-500 ${listing.available ? 'btn-green' : 'btn-secondary'}`}
            style={{ minHeight: 40, fontSize: 12 }}
            disabled={!listing.available} onClick={() => listing.available && onOrder(listing)}>
            {listing.available ? '🤝 Order' : 'Sold Out'}
          </button>
        </div>
      </div>
    </div>
  </div>
);

/* Bottom sheet on mobile */
const OrderModal = ({ listing, onClose }) => {
  const [form,    setForm]    = useState({ name:'', company:'', phone:'', qty:'', message:'' });
  const [sent,    setSent]    = useState(false);
  const [apiRes,  setApiRes]  = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const firstInputRef = useRef(null);

  useEffect(() => { if (listing) setTimeout(() => firstInputRef.current?.focus(), 150); }, [listing]);
  useEffect(() => {
    const fn = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', fn);
    return () => document.removeEventListener('keydown', fn);
  }, [onClose]);

  if (!listing) return null;

  const submit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await placeOrder({ listingId: listing.id, ...form });
      if (res.success) { setApiRes(res.data); setSent(true); }
      else alert(res.message || 'Order failed');
    } catch (err) {
      alert(err.message || 'Order failed');
    }
    setSubmitting(false);
  };

  return (
    <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.55)', zIndex:9999, display:'flex', alignItems:'flex-end', padding:0 }}
      onClick={onClose}>
      <div style={{ background:'#fff', width:'100%', maxHeight:'92svh', overflowY:'auto', borderRadius:'20px 20px 0 0', animation:'slideUp .3s ease', padding:'0 0 24px' }}
        onClick={e => e.stopPropagation()}>
        {/* Drag handle */}
        <div style={{ width:40, height:4, background:'#dee2e6', borderRadius:4, margin:'12px auto 0' }} />

        {sent ? (
          <div className="text-center p-4">
            <div style={{ fontSize: 48 }} className="mb-3">✅</div>
            <h4 className="mb-2">Order Sent!</h4>
            <p className="text-muted mb-1"><strong>{listing.farmer}</strong> has been notified.</p>
            {apiRes && (
              <div className="alert alert-success rounded-3 small text-start mt-3">
                <strong>📦 Order #{apiRes?.id}</strong><br />
                Crop: {apiRes?.crop} · Qty: {apiRes?.qty} {listing.unit}s<br />
                Est. Total: ₹{apiRes?.estimatedTotal?.toLocaleString()}
              </div>
            )}
            <div className="d-flex gap-2 justify-content-center mt-3">
              <a href={`tel:+91${listing.phone}`} className="btn btn-green rounded-pill px-4" style={{ minHeight:46 }}>📞 Call Farmer</a>
              <button className="btn btn-outline-secondary rounded-pill px-4" style={{ minHeight:46 }} onClick={onClose}>Close</button>
            </div>
          </div>
        ) : (
          <>
            <div className="position-relative" style={{ height: 120 }}>
              <img src={listing.img} alt={listing.crop} className="w-100 h-100" style={{ objectFit:'cover' }} />
              <div className="position-absolute w-100 h-100 top-0" style={{ background:'rgba(0,0,0,0.4)' }} />
              <button style={{ position:'absolute', top:12, right:12, background:'rgba(255,255,255,0.2)', border:'none', color:'#fff', width:32, height:32, borderRadius:'50%', cursor:'pointer', fontSize:14, display:'flex', alignItems:'center', justifyContent:'center' }} onClick={onClose}>✕</button>
              <div className="position-absolute bottom-0 start-0 p-3 text-white">
                <div className="fw-bold" style={{ fontSize:14 }}>{listing.emoji} {listing.crop}</div>
                <div style={{ fontSize:11, opacity:.85 }}>from {listing.farmer} · {listing.location}</div>
              </div>
            </div>
            <div className="p-4">
              <div className="d-flex justify-content-between align-items-center mb-3 p-3 rounded-3 bg-green-pale">
                <div>
                  <div className="text-muted small">Price per {listing.unit}</div>
                  <div className="text-green fw-bold" style={{ fontSize:18 }}>₹{listing.price.toLocaleString()}</div>
                </div>
                <div className="text-end">
                  <div className="text-muted small">Available</div>
                  <div className="fw-500">{listing.qty}</div>
                </div>
              </div>
              <form onSubmit={submit}>
                <div className="row g-3 mb-3">
                  {[
                    { ref: firstInputRef, label:'Your Name *',       key:'name',    ph:'Full name',     required:true  },
                    { ref: null,          label:'Company / Shop',    key:'company', ph:'Optional',      required:false },
                    { ref: null,          label:'Phone *',           key:'phone',   ph:'9XXXXXXXXX',    required:true, type:'tel' },
                    { ref: null,          label:`Qty (${listing.unit}s) *`, key:'qty', ph:'e.g. 10', required:true, type:'number' },
                  ].map(f => (
                    <div className="col-6" key={f.key}>
                      <label className="form-label small text-muted">{f.label}</label>
                      <input ref={f.ref} className="form-control rounded-3" type={f.type || 'text'}
                        placeholder={f.ph} required={f.required} style={{ minHeight:46 }}
                        value={form[f.key]} onChange={e => setForm({ ...form, [f.key]: e.target.value })} />
                    </div>
                  ))}
                  <div className="col-12">
                    <label className="form-label small text-muted">Message</label>
                    <textarea className="form-control rounded-3" rows={2} placeholder="e.g. Need by Thursday…"
                      value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} />
                  </div>
                </div>
                {form.qty && (
                  <div className="alert alert-info rounded-3 small mb-3">
                    💰 Est. total: <strong>₹{(parseInt(form.qty||0)*listing.price).toLocaleString()}</strong>
                  </div>
                )}
                <button type="submit" className="btn btn-green w-100 rounded-pill fw-500" style={{ minHeight:50 }} disabled={submitting}>
                  {submitting ? <span className="spinner-border spinner-border-sm me-2" /> : null}
                  🤝 Send Order Request
                </button>
              </form>
            </div>
          </>
        )}
      </div>
      <style>{`@keyframes slideUp{from{transform:translateY(100%);opacity:0}to{transform:translateY(0);opacity:1}}`}</style>
    </div>
  );
};

const Dealer = () => {
  const [search,     setSearch]     = useState('');
  const [cropFilter, setCropFilter] = useState('All Crops');
  const [availOnly,  setAvailOnly]  = useState(false);
  const [selected,   setSelected]   = useState(null);

  const listingFetcher = useCallback(
    () => fetchListings({ crop: cropFilter, available: availOnly ? 'true' : '', search }),
    [cropFilter, availOnly, search]
  );
  const { data: listings, loading, error } = useFetch(listingFetcher, [cropFilter, availOnly, search]);

  return (
    <div className="bg-cream" style={{ minHeight: '100svh' }}>
      {/* Hero */}
      <div className="bg-green-deep text-white py-4 py-lg-5">
        <div className="container">
          <div className="section-label text-success mb-2">D2D Direct Purchase</div>
          <h1 className="text-white mb-2" style={{ fontSize: 'clamp(1.6rem,5vw,2.4rem)' }}>Buy Directly<br />From the Field</h1>
          <p className="text-white-50 fw-light mb-3" style={{ maxWidth: 480, fontSize: 14 }}>
            Skip middlemen. Connect with farmers and buy fresh produce.
          </p>
          <div className="scroll-x d-flex gap-2 pb-1">
            {[['🌾','No Middlemen'],['📦','Bulk Orders'],['🚚','Pickup'],['⚡','Fast Connect']].map(([ic,lb],i) => (
              <div key={i} className="d-flex align-items-center gap-1 px-3 py-2 rounded-pill flex-shrink-0"
                style={{ background:'rgba(255,255,255,0.1)', fontSize:12 }}>{ic} {lb}</div>
            ))}
          </div>
        </div>
      </div>

      {/* Sticky filters */}
      <div className="bg-white border-bottom shadow-sm py-3 sticky-top" style={{ top: 'var(--nav-h)', zIndex: 100 }}>
        <div className="container">
          <div className="d-flex gap-2 mb-2">
            <div className="input-group flex-grow-1">
              <span className="input-group-text bg-white border-end-0" style={{ fontSize:14 }}>🔍</span>
              <input className="form-control border-start-0 shadow-none" style={{ fontSize:13 }}
                placeholder="Search crop, farmer, location…"
                value={search} onChange={e => setSearch(e.target.value)} />
              {search && <button className="btn btn-outline-secondary" style={{ fontSize:12 }} onClick={() => setSearch('')}>✕</button>}
            </div>
            <div className="form-check form-switch mb-0 d-flex align-items-center gap-2 flex-shrink-0">
              <input className="form-check-input" type="checkbox" id="avail"
                checked={availOnly} onChange={e => setAvailOnly(e.target.checked)} />
              <label className="form-check-label small text-muted" htmlFor="avail">Available</label>
            </div>
          </div>
          <div className="scroll-x d-flex gap-2">
            {CROPS.map(c => (
              <button key={c} className={`btn btn-sm rounded-pill flex-shrink-0 ${cropFilter === c ? 'btn-green' : 'btn-outline-secondary'}`}
                style={{ fontSize:11 }} onClick={() => setCropFilter(c)}>{c}</button>
            ))}
          </div>
        </div>
      </div>

      {/* Listings */}
      <div className="container py-4">
        <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
          <div>
            <h5 className="mb-0" style={{ fontSize:15 }}>{loading ? 'Loading…' : `${listings?.length ?? 0} Field Listings`}</h5>
            <small className="text-muted" style={{ fontSize:12 }}>Fresh produce for direct purchase</small>
          </div>
          <span className="badge bg-success-subtle text-success border border-success-subtle px-3 py-2 rounded-pill" style={{ fontSize:11 }}>🕐 Updated Today</span>
        </div>

        {error && <div className="alert alert-danger rounded-3">⚠ {error}</div>}

        {loading ? (
          <div className="row g-3">
            {[0,1,2,3].map(i => (
              <div key={i} className="col-12 col-md-6 col-xl-4">
                <div className="card border rounded-4" style={{ height:380, background:'linear-gradient(90deg,#e8f5ee 25%,#d0eadb 50%,#e8f5ee 75%)', backgroundSize:'200% 100%', animation:'shimmer 1.4s infinite' }} />
              </div>
            ))}
          </div>
        ) : (
          <div className="row g-3">
            {listings?.map(l => <ListingCard key={l.id} listing={l} onOrder={setSelected} />)}
          </div>
        )}

        {!loading && listings?.length === 0 && (
          <div className="text-center py-5"><div style={{ fontSize:48 }}>🌿</div><h5 className="mt-3 text-muted">No listings found</h5></div>
        )}

        {/* Farmer CTA */}
        <div className="mt-5 rounded-4 p-4 text-center" style={{ background:'var(--green-deep)' }}>
          <div style={{ fontSize:36 }} className="mb-2">🌾</div>
          <h3 className="text-white mb-2" style={{ fontSize:'clamp(1.2rem,4vw,1.6rem)' }}>Are you a farmer?</h3>
          <p className="text-white-50 fw-light mb-3" style={{ fontSize:13 }}>List your harvest and connect with buyers — for free.</p>
          <button className="btn btn-amber btn-lg rounded-pill px-5" style={{ minHeight:48 }}>+ List Your Produce</button>
        </div>
      </div>

      <OrderModal listing={selected} onClose={() => setSelected(null)} />
      <style>{`@keyframes shimmer{0%{background-position:-200% 0}100%{background-position:200% 0}}`}</style>
    </div>
  );
};

export default Dealer;
