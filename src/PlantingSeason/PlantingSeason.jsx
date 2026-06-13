/**
 * PlantingSeason — mobile-first
 */
import React, { useState } from 'react';
import useFetch from '../hooks/useFetch';
import { fetchSeasons } from '../services/api';

const wColor = { Low:'success', Medium:'warning', High:'danger' };

const PlantingSeason = () => {
  const [active,   setActive]   = useState('rabi');
  const [expanded, setExpanded] = useState(null);
  const { data: seasons, loading, error } = useFetch(fetchSeasons, []);

  if (loading) return (
    <div className="container py-5 text-center">
      <div className="spinner-border text-success" /><p className="text-muted mt-3">Loading seasons…</p>
    </div>
  );
  if (error) return (
    <div className="container py-5">
      <div className="alert alert-danger rounded-4">⚠ {error} — is the backend running?</div>
    </div>
  );

  const s = seasons?.[active];
  if (!s) return null;

  return (
    <div className="bg-cream" style={{ minHeight: '100svh' }}>
      <div className="container py-4">
        <div className="section-label text-green mb-1">Seasonal Guide</div>
        <h1 className="mb-1" style={{ fontSize: 'clamp(1.4rem,5vw,2rem)' }}>Planting Calendar</h1>
        <p className="text-muted fw-light mb-4" style={{ fontSize: 13 }}>What to plant and when — with seller links.</p>

        {/* Season tabs — horizontal scroll on mobile */}
        <div className="scroll-x d-flex gap-2 pb-2 mb-4">
          {Object.entries(seasons).map(([key, val]) => (
            <button key={key}
              className="btn btn-sm rounded-pill flex-shrink-0"
              style={{
                fontSize: 12, fontWeight: 500,
                background: active === key ? val.color : '#fff',
                color: active === key ? '#fff' : '#4a5568',
                border: active === key ? `2px solid ${val.color}` : '1px solid #dee2e6',
                transition: 'all .2s',
              }}
              onClick={() => { setActive(key); setExpanded(null); }}>
              {val.label} <span style={{ opacity: .7, fontSize: 10 }}>({val.period})</span>
            </button>
          ))}
        </div>

        {/* Season banner */}
        <div className="rounded-4 p-3 p-md-4 mb-4 text-white d-flex justify-content-between align-items-center flex-wrap gap-3"
          style={{ background: s.color }}>
          <div>
            <div className="opacity-50 small mb-1">Current Focus</div>
            <h3 className="mb-1" style={{ fontSize: 'clamp(1.2rem,4vw,1.6rem)' }}>{s.label}</h3>
            <div className="opacity-75 small">📅 {s.period}</div>
          </div>
          <div className="d-flex gap-2 gap-md-3">
            {[['Crops', s.crops.length], ['Sellers', s.crops.reduce((a,c)=>a+c.sellers.length,0)]].map(([l,n]) => (
              <div key={l} className="text-center px-3 py-2 rounded-3" style={{ background: 'rgba(255,255,255,0.15)' }}>
                <div className="opacity-50" style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: 1 }}>{l}</div>
                <div className="fw-bold" style={{ fontSize: 22, fontFamily: 'Playfair Display,serif' }}>{n}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Crop cards — 2 cols on mobile */}
        <div className="row g-2 g-md-3">
          {s.crops.map((c, i) => (
            <div className="col-6 col-md-6 col-lg-4" key={i}>
              <div className="card border h-100" style={{ borderRadius: 16 }}>
                <div className="card-body p-3">
                  <div className="d-flex align-items-center gap-2 mb-3">
                    <div className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0"
                      style={{ width: 44, height: 44, background: s.light, fontSize: 22 }}>{c.emoji}</div>
                    <div>
                      <div className="fw-500" style={{ fontWeight: 500, fontSize: 14 }}>{c.name}</div>
                      <span className={`badge bg-${wColor[c.water]}-subtle text-${wColor[c.water]} border border-${wColor[c.water]}-subtle`}
                        style={{ fontSize: 10 }}>💧 {c.water}</span>
                    </div>
                  </div>
                  <div className="row g-1 mb-2">
                    {[['Sow', c.sow],['Harvest', c.harvest]].map(([k, v]) => (
                      <div className="col-6" key={k}>
                        <div className="bg-light rounded-3 p-2 text-center">
                          <div className="text-muted" style={{ fontSize: 9, textTransform: 'uppercase', letterSpacing: .8 }}>{k}</div>
                          <div className="fw-500" style={{ fontSize: 11 }}>{v}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                  <p className="text-muted fw-light mb-3" style={{ fontSize: 11, lineHeight: 1.5 }}>{c.tip}</p>
                  <button className="btn btn-sm w-100 rounded-pill" style={{ fontSize: 11, border: `1px solid ${s.color}`, color: s.color, background: 'transparent', minHeight: 36 }}
                    onClick={() => setExpanded(expanded === i ? null : i)}>
                    {expanded === i ? '▲ Hide' : `🏪 ${c.sellers.length} Seller${c.sellers.length > 1 ? 's' : ''}`}
                  </button>
                </div>
                {expanded === i && (
                  <div className="card-footer p-3" style={{ background: s.light, borderRadius: '0 0 16px 16px', border: 'none' }}>
                    <div className="section-label mb-2" style={{ color: s.color, fontSize: 10 }}>Sellers</div>
                    {c.sellers.map((seller, j) => (
                      <div className="card mb-2 border" style={{ borderRadius: 12 }} key={j}>
                        <div className="card-body p-2">
                          <div className="fw-500 mb-0" style={{ fontWeight: 500, fontSize: 13 }}>{seller.name}</div>
                          <div className="text-muted" style={{ fontSize: 11 }}>📍 {seller.loc} · ⭐ {seller.rating}</div>
                          <div className="text-green fw-bold mb-2" style={{ fontSize: 13 }}>{seller.price}</div>
                          <div className="d-flex gap-2">
                            <a href={`tel:+91${seller.phone}`} className="btn btn-sm btn-green rounded-pill flex-grow-1" style={{ fontSize: 11, minHeight: 36 }}>📞</a>
                            <a href={`https://wa.me/91${seller.phone}`} target="_blank" rel="noreferrer"
                              className="btn btn-sm rounded-pill flex-grow-1 text-white" style={{ background: '#25D366', border: 'none', fontSize: 11, minHeight: 36 }}>💬</a>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default PlantingSeason;
