/**
 * Home page — Mobile-first, responsive
 */
import React, { useState, useEffect, useRef, useCallback } from 'react';
import './Home.css';
import heroImg from './../assets/steven-weeks-DUPFowqI6oI-unsplash.jpg';
import useFetch from '../hooks/useFetch';
import { fetchProducts, fetchCategories, fetchPrices, fetchFeatures, fetchStrips } from '../services/api';
import { useLang } from '../i18n/LangContext';

/* ── Skeleton shimmer ── */
const Skeleton = ({ height = 100, className = '', style = {} }) => (
  <div className={`rounded-3 ${className}`}
    style={{ height, background: 'linear-gradient(90deg,#e8f5ee 25%,#d0eadb 50%,#e8f5ee 75%)', backgroundSize: '200% 100%', animation: 'shimmer 1.4s infinite', ...style }} />
);

const PriceTile = ({ price }) => (
  <div className="price-tile p-3">
    <div className="pt-name mb-1">{price.name}</div>
    <div className="pt-val">{price.value}</div>
    <div className="pt-unit mb-1">{price.unit}</div>
    <div className={`pt-change ${price.up ? 'up' : 'down'}`}>{price.up ? '▲' : '▼'} {price.change}</div>
  </div>
);

const FeatureCard = ({ feature }) => (
  <div className="col-6 col-md-6 col-lg-4">
    <div className="card border h-100 p-3" style={{ borderRadius: 16, transition: 'all .3s' }}
      onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 12px 28px rgba(26,77,46,0.1)'; }}
      onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = ''; }}>
      <div className="strip-icon mb-3">{feature.icon}</div>
      <h5 className="mb-1" style={{ fontSize: 14 }}>{feature.title}</h5>
      <p className="text-muted fw-light mb-0" style={{ fontSize: 12 }}>{feature.desc}</p>
    </div>
  </div>
);

const ProductCard = ({ product, category, wishlisted, onWish, onContact, t }) => (
  <div className="col-6 col-md-4 col-xl-3 d-flex">
    <div className="product-card w-100 d-flex flex-column">
      <div className="pc-img-wrap">
        <img src={product.img} alt={product.name} className="pc-img"
          onError={e => { e.target.src = 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=400&q=80'; }} />
        {product.badge && <span className="pc-badge">{product.badge}</span>}
        <button className={`pc-wish ${wishlisted ? 'wished' : ''}`} onClick={() => onWish(product.id)}>
          {wishlisted ? '❤️' : '🤍'}
        </button>
      </div>
      <div className="pc-body d-flex flex-column flex-grow-1">
        <div className="pc-cat-tag">{category?.label}</div>
        <h6 className="pc-name">{product.name}</h6>
        <p className="pc-desc">{product.desc}</p>
        <div className="pc-seller">📍 {product.seller}</div>
        <div className="pc-rating mb-2">
          {'★'.repeat(Math.floor(product.rating))}{'☆'.repeat(5 - Math.floor(product.rating))}
          <span className="ms-1">{product.rating}</span>
          <span className="pc-rev"> ({product.reviews})</span>
        </div>
        <div className="pc-footer mt-auto">
          <span className="pc-price">{product.price}</span>
          <button className="btn btn-sm btn-outline-green rounded-pill px-2" style={{ fontSize: 11 }} onClick={() => onContact(product)}>
            {t('contact')}
          </button>
        </div>
      </div>
    </div>
  </div>
);

/* Bottom sheet on mobile, centred modal on desktop */
const ContactModal = ({ product, onClose }) => {
  if (!product) return null;
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={e => e.stopPropagation()}>
        <div className="modal-drag-handle" />
        <button className="modal-close" onClick={onClose}>✕</button>
        <img src={product.img} alt={product.name} className="modal-img"
          onError={e => { e.target.src = 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=400&q=80'; }} />
        <h5 className="mb-1" style={{ fontSize: 16 }}>{product.name}</h5>
        <p className="text-muted small mb-3">{product.desc}</p>
        <div className="d-flex justify-content-between py-2 border-bottom">
          <span className="text-muted small">Price</span><strong className="text-green">{product.price}</strong>
        </div>
        <div className="d-flex justify-content-between py-2 mb-3">
          <span className="text-muted small">Seller</span><strong style={{ fontSize: 13 }}>{product.seller}</strong>
        </div>
        <div className="d-grid gap-2">
          <a href="tel:+919876543210" className="btn btn-green rounded-pill" style={{ minHeight: 48 }}>📞 Call Seller</a>
          <a href="https://wa.me/919876543210" className="btn rounded-pill text-white" target="_blank" rel="noreferrer"
            style={{ background: '#25D366', border: 'none', minHeight: 48 }}>💬 WhatsApp</a>
        </div>
      </div>
    </div>
  );
};

const Home = () => {
  const { t } = useLang();
  const [activeCat, setActiveCat] = useState('all');
  const [search,    setSearch]    = useState('');
  const [contact,   setContact]   = useState(null);
  const [wishlist,  setWishlist]  = useState([]);
  const catalogueRef = useRef(null);

  const { data: categories, loading: catLoading }  = useFetch(fetchCategories, []);
  const { data: features,   loading: featLoading } = useFetch(fetchFeatures,   []);
  const { data: strips,     loading: stripLoading} = useFetch(fetchStrips,     []);
  const { data: prices,     loading: priceLoading} = useFetch(fetchPrices,     []);

  const productFetcher = useCallback(
    () => fetchProducts(activeCat === 'all' ? '' : activeCat, search),
    [activeCat, search]
  );
  const { data: products, loading: prodLoading } = useFetch(productFetcher, [activeCat, search]);

  useEffect(() => { const s = localStorage.getItem('d2d_wishlist'); if (s) setWishlist(JSON.parse(s)); }, []);
  useEffect(() => { localStorage.setItem('d2d_wishlist', JSON.stringify(wishlist)); }, [wishlist]);
  useEffect(() => {
    const fn = (e) => { if (e.key === 'Escape') setContact(null); };
    document.addEventListener('keydown', fn);
    return () => document.removeEventListener('keydown', fn);
  }, []);

  const toggleWish = (id) => setWishlist(w => w.includes(id) ? w.filter(x => x !== id) : [...w, id]);
  const scrollToCatalogue = (e) => { e.preventDefault(); catalogueRef.current?.scrollIntoView({ behavior: 'smooth' }); };

  return (
    <>
      {/* ── HERO ── */}
      <section className="hero">
        <div className="hero-overlay" /><div className="hero-pattern" />
        <img src={heroImg} className="hero-bg-img" alt="" />
        <div className="container hero-content">
          <div className="row"><div className="col-lg-7">
            <span className="hero-badge px-3 py-2 mb-3 fade-up">{t('hero_badge')}</span>
            <h1 className="display-3 fw-bold text-white mb-3 fade-up-2">
              {t('hero_title_1')}<br />{t('hero_title_2')} <span className="text-success">{t('hero_title_3')}</span>
            </h1>
            <p className="text-white-50 fs-5 fw-light mb-4 fade-up-3" style={{ maxWidth: 440 }}>{t('hero_subtitle')}</p>
            <div className="d-flex gap-3 flex-wrap mb-4 fade-up-4">
              <button onClick={scrollToCatalogue} className="btn btn-amber btn-lg rounded-pill px-4" style={{ minHeight: 48 }}>{t('hero_shop_now')}</button>
              <a href="#prices" className="btn btn-outline-light btn-lg rounded-pill px-4" style={{ minHeight: 48 }}>{t('hero_market_prices')}</a>
            </div>
            <div className="stat-row fade-up-4 pt-4" style={{ borderTop: '1px solid rgba(255,255,255,0.12)' }}>
              <div className="stat-item"><div className="stat-n">50K+</div><div className="stat-l">{t('hero_stat_farmers')}</div></div>
              <div className="stat-div" />
              <div className="stat-item"><div className="stat-n">1,200+</div><div className="stat-l">{t('hero_stat_products')}</div></div>
              <div className="stat-div" />
              <div className="stat-item"><div className="stat-n">28</div><div className="stat-l">{t('hero_stat_districts')}</div></div>
            </div>
          </div></div>
        </div>
      </section>

      {/* ── STRIPS ── */}
      <div className="container py-3 py-lg-4">
        <div className="row g-2 g-lg-3">
          {stripLoading
            ? [0,1,2,3].map(i => <div key={i} className="col-6 col-lg-3"><Skeleton height={68} /></div>)
            : strips?.map((s, i) => (
              <div className="col-6 col-lg-3" key={i}>
                <div className="strip-card p-3 d-flex align-items-center gap-3 h-100">
                  <div className="strip-icon">{s.icon}</div>
                  <div>
                    <div style={{ fontWeight: 500, fontSize: 13 }}>{s.title}</div>
                    <div className="text-muted" style={{ fontSize: 11 }}>{s.sub}</div>
                  </div>
                </div>
              </div>
            ))}
        </div>
      </div>

      {/* ── FEATURES ── */}
      <section className="py-4 py-lg-5 bg-cream">
        <div className="container">
          <div className="section-label text-green mb-1">{t('what_we_offer')}</div>
          <h2 className="mb-1" style={{ fontSize: 'clamp(1.4rem,4vw,2rem)' }}>{t('everything_farmer')}</h2>
          <p className="text-muted fw-light mb-4" style={{ fontSize: 14 }}>{t('everything_farmer_sub')}</p>
          <div className="row g-2 g-lg-3">
            {featLoading
              ? [0,1,2,3,4,5].map(i => <div key={i} className="col-6 col-lg-4"><Skeleton height={120} /></div>)
              : features?.map((f, i) => <FeatureCard key={i} feature={f} />)}
          </div>
        </div>
      </section>

      {/* ── PRICES ── */}
      <section className="prices-section py-4 py-lg-5" id="prices">
        <div className="container">
          <div className="d-flex justify-content-between align-items-end flex-wrap gap-3 mb-3">
            <div>
              <div className="section-label text-success mb-1">{t('live_rates')}</div>
              <h2 className="text-white mb-0" style={{ fontSize: 'clamp(1.3rem,4vw,1.8rem)' }}>{t('today_prices')}</h2>
            </div>
            <span className="updated-tag px-3 py-2">{t('updated_today')}</span>
          </div>

          {/* Mobile: horizontal scroll row */}
          <div className="d-block d-md-none">
            <div className="price-scroll-row">
              {priceLoading
                ? [0,1,2,3,4,5].map(i => <div key={i} className="price-tile-wrap"><Skeleton height={90} /></div>)
                : prices?.map((p, i) => (
                  <div className="price-tile-wrap" key={i}>
                    <PriceTile price={p} />
                  </div>
                ))}
            </div>
          </div>
          {/* Desktop: grid */}
          <div className="d-none d-md-block">
            <div className="row g-3">
              {priceLoading
                ? [0,1,2,3,4,5].map(i => <div key={i} className="col-4 col-lg-2"><Skeleton height={100} /></div>)
                : prices?.map((p, i) => (
                  <div className="col-4 col-lg-2" key={i}><PriceTile price={p} /></div>
                ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── CATALOGUE ── */}
      <section className="py-4 py-lg-5" id="catalogue" ref={catalogueRef}>
        <div className="container">
          <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
            <div>
              <div className="section-label text-green mb-1">{t('our_catalogue')}</div>
              <h2 className="mb-0" style={{ fontSize: 'clamp(1.3rem,4vw,1.8rem)' }}>{t('seeds_plants')}</h2>
            </div>
            <div className="input-group" style={{ maxWidth: 240 }}>
              <input type="text" className="form-control rounded-start-pill" style={{ fontSize: 13 }} placeholder={t('search_products')}
                value={search} onChange={e => setSearch(e.target.value)} />
              {search && <button className="btn btn-outline-secondary rounded-end-pill" onClick={() => setSearch('')}>✕</button>}
            </div>
          </div>

          {/* Category scroll row */}
          <div className="scroll-x d-flex gap-2 pb-2 mb-3">
            {catLoading
              ? [0,1,2,3].map(i => <Skeleton key={i} height={34} style={{ width: 80, flexShrink: 0 }} className="rounded-pill" />)
              : categories?.map(c => (
                <button key={c.id} className={`btn btn-sm cat-tab ${activeCat === c.id ? 'active' : ''}`}
                  onClick={() => setActiveCat(c.id)}>{c.label}</button>
              ))}
          </div>

          <div className="text-muted mb-3" style={{ fontSize: 12 }}>
            {prodLoading ? 'Loading…' : `${products?.length ?? 0} ${t('products_found')}`}
            {wishlist.length > 0 && <span className="ms-2">❤️ {wishlist.length} {t('saved')}</span>}
          </div>

          <div className="row g-2 g-md-3">
            {prodLoading
              ? [0,1,2,3,4,5,6,7].map(i => <div key={i} className="col-6 col-md-4 col-xl-3"><Skeleton height={300} /></div>)
              : products?.map(p => (
                <ProductCard key={p.id} product={p}
                  category={categories?.find(c => c.id === p.cat)}
                  wishlisted={wishlist.includes(p.id)}
                  onWish={toggleWish}
                  onContact={setContact}
                  t={t}
                />
              ))}
          </div>
          {!prodLoading && products?.length === 0 && (
            <div className="text-center py-5"><div style={{ fontSize: 44 }}>🌿</div><p className="text-muted mt-3">{t('no_products')}</p></div>
          )}
        </div>
      </section>

      <ContactModal product={contact} onClose={() => setContact(null)} />

      <section className="cta-sec py-4 py-lg-5 text-center">
        <div className="container">
          <h2 className="mb-2" style={{ fontSize: 'clamp(1.3rem,4vw,1.8rem)' }}>{t('ready_grow')}</h2>
          <p className="text-muted fw-light mb-4" style={{ fontSize: 14 }}>{t('join_farmers')}</p>
          <a href="/Login" className="btn btn-green btn-lg rounded-pill px-5" style={{ minHeight: 48 }}>{t('create_account')}</a>
        </div>
      </section>

      <footer className="footer-bar text-center py-3">
        <p className="text-white-50 mb-0 small">{t('footer_text')}</p>
      </footer>
    </>
  );
};

export default Home;
