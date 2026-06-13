/**
 * Products page — My orders + My product listings
 * Connected to backend via API · Full Font Awesome icons
 */
import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { getMyListings, fetchListings, deleteListing } from '../services/api';
import { useLang } from '../i18n/LangContext';

const STATUS_BADGE = {
  on_sale:  { cls: 'bg-success-subtle text-success border border-success-subtle',   icon: 'fa-circle-check',   label: 'On Sale'   },
  sold:     { cls: 'bg-warning-subtle text-warning border border-warning-subtle',   icon: 'fa-circle-xmark',   label: 'Sold'      },
  reserved: { cls: 'bg-info-subtle    text-info    border border-info-subtle',      icon: 'fa-clock',          label: 'Reserved'  },
  inactive: { cls: 'bg-secondary-subtle text-secondary border border-secondary-subtle', icon: 'fa-ban',        label: 'Inactive'  },
};

const CROP_ICONS = {
  paddy:'fa-wheat-awn', onion:'fa-circle', tomato:'fa-circle', maize:'fa-corn',
  banana:'fa-banana', coconut:'fa-circle', groundnut:'fa-seedling', other:'fa-leaf',
};

const SAMPLE_ORDERS = [
  { id:'ORD001', crop:'Paddy seeds (IR36) 50kg', seller:'Ravi Kumar', date:'12 Mar 2025', amount:900,  status:'delivered' },
  { id:'ORD002', crop:'Urea fertilizer 50kg',    seller:'Ravi Kumar', date:'12 May 2025', amount:1200, status:'delivered' },
  { id:'ORD003', crop:'Organic compost',          seller:'Murugan',    date:'30 Apr 2026', amount:360,  status:'delivered' },
  { id:'ORD004', crop:'Paddy seeds (IR36) 50kg', seller:'Ravi Kumar', date:'27 Mar 2026', amount:900,  status:'in_transit'},
];

const OrderCard = ({ order }) => {
  const statusMap = {
    delivered:  { cls:'bg-success-subtle text-success border border-success-subtle',   icon:'fa-check-circle',  label:'Delivered'   },
    in_transit: { cls:'bg-warning-subtle text-warning border border-warning-subtle',   icon:'fa-truck-moving',  label:'In Transit'  },
    pending:    { cls:'bg-info-subtle    text-info    border border-info-subtle',      icon:'fa-clock',         label:'Pending'     },
    cancelled:  { cls:'bg-danger-subtle  text-danger  border border-danger-subtle',    icon:'fa-circle-xmark',  label:'Cancelled'   },
  };
  const s = statusMap[order.status] || statusMap.pending;
  return (
    <div className="d-flex align-items-center justify-content-between py-3 border-bottom">
      <div className="d-flex align-items-center gap-3">
        <div style={{ width:40, height:40, borderRadius:10, background:'var(--green-pale)', display:'flex', alignItems:'center', justifyContent:'center' }}>
          <i className="fas fa-box-open" style={{ color:'var(--green-deep)', fontSize:16 }}></i>
        </div>
        <div>
          <div style={{ fontSize:13, fontWeight:600, color:'#1a1a1a' }}>{order.crop}</div>
          <div style={{ fontSize:11, color:'#6b7280' }}>
            <i className="fas fa-user-circle me-1"></i>From {order.seller}
            <span className="ms-2"><i className="fas fa-calendar-alt me-1"></i>{order.date}</span>
          </div>
        </div>
      </div>
      <div className="text-end d-flex flex-column align-items-end gap-1">
        <span style={{ fontSize:14, fontWeight:700, color:'var(--green-mid)' }}>
          <i className="fas fa-indian-rupee-sign" style={{ fontSize:12 }}></i>{order.amount.toLocaleString()}
        </span>
        <span className={`badge rounded-pill px-2 py-1 ${s.cls}`} style={{ fontSize:10 }}>
          <i className={`fas ${s.icon} me-1`}></i>{s.label}
        </span>
      </div>
    </div>
  );
};

const ListingRow = ({ listing, onDelete }) => {
  const s = STATUS_BADGE[listing.status] || STATUS_BADGE.on_sale;
  return (
    <div className="d-flex align-items-center justify-content-between py-3 border-bottom">
      <div className="d-flex align-items-center gap-3">
        <div style={{ width:40, height:40, borderRadius:10, background:'var(--green-pale)', display:'flex', alignItems:'center', justifyContent:'center' }}>
          <i className={`fas ${CROP_ICONS[listing.category] || 'fa-leaf'}`} style={{ color:'var(--green-deep)', fontSize:16 }}></i>
        </div>
        <div>
          <div style={{ fontSize:13, fontWeight:600 }}>
            {listing.cropName} {listing.variety ? `(${listing.variety})` : ''} {listing.quantity}{listing.unit}
          </div>
          <div style={{ fontSize:11, color:'#6b7280' }}>
            <i className="fas fa-calendar-alt me-1"></i>
            {listing.harvestMonth} {listing.harvestYear}
            <span className="ms-2 text-success fw-600">
              <i className="fas fa-indian-rupee-sign" style={{ fontSize:10 }}></i>
              {listing.pricePerUnit?.toLocaleString()}/quintal
            </span>
          </div>
        </div>
      </div>
      <div className="d-flex align-items-center gap-2">
        <span className={`badge rounded-pill px-2 py-1 ${s.cls}`} style={{ fontSize:10 }}>
          <i className={`fas ${s.icon} me-1`}></i>{s.label}
        </span>
        <button onClick={() => onDelete(listing._id)} className="btn btn-sm btn-outline-danger rounded-circle"
          style={{ width:30, height:30, padding:0, fontSize:12 }} title="Delete">
          <i className="fas fa-trash-alt"></i>
        </button>
      </div>
    </div>
  );
};

const Products = () => {
  const { t } = useLang();
  const [activeTab, setActiveTab]   = useState('orders');
  const [orders,    setOrders]      = useState(SAMPLE_ORDERS);
  const [listings,  setListings]    = useState([]);
  const [loading,   setLoading]     = useState(false);
  const [user]                      = useState(() => {
    try { return JSON.parse(localStorage.getItem('d2d_user')) } catch { return null }
  });

  const loadListings = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getMyListings();
      const data = res?.listings ?? res?.data?.listings ?? res ?? [];
      setListings(Array.isArray(data) ? data : []);
    } catch {
      setListings([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (activeTab === 'listings') loadListings();
  }, [activeTab, loadListings]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this listing?')) return;
    try {
      await deleteListing(id);
      setListings(prev => prev.filter(l => l._id !== id));
    } catch (err) {
      alert(err.message);
    }
  };

  const TABS = [
    { key:'orders',   icon:'fa-bag-shopping',   label:`My Orders (${orders.length})`    },
    { key:'listings', icon:'fa-list-check',      label:`My Listings (${listings.length})` },
  ];

  return (
    <div style={{ background:'var(--cream)', minHeight:'100svh' }}>

      {/* Profile header */}
      <div style={{ background:'var(--green-deep)', padding:'24px 16px 20px' }}>
        <div style={{ maxWidth:760, margin:'0 auto', display:'flex', alignItems:'center', gap:14 }}>
          <div style={{ width:56, height:56, borderRadius:'50%', background:'rgba(255,255,255,0.15)', border:'2px solid rgba(255,255,255,0.35)', display:'flex', alignItems:'center', justifyContent:'center' }}>
            <i className="fas fa-user" style={{ fontSize:22, color:'#fff' }}></i>
          </div>
          <div className="flex-grow-1">
            <h5 style={{ color:'#fff', margin:0, fontSize:17, fontFamily:'Playfair Display,serif' }}>
              {user?.fullName || 'Manigandan'}
            </h5>
            <div style={{ color:'rgba(255,255,255,0.7)', fontSize:12 }}>
              <i className="fas fa-map-marker-alt me-1"></i>
              {user?.location?.district ? `${user.location.village || ''} ${user.location.district}` : 'Salem, Gangavalli'}
            </div>
          </div>
          <Link to="/Profile" style={{ color:'rgba(255,255,255,0.7)', fontSize:20, textDecoration:'none' }}>
            <i className="fas fa-chevron-right"></i>
          </Link>
        </div>
      </div>

      <div style={{ maxWidth:760, margin:'0 auto', padding:'16px 12px 24px' }}>

        {/* Tab switcher */}
        <div className="d-flex gap-2 mb-4">
          {TABS.map(tab => (
            <button key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`btn rounded-pill flex-grow-1 ${activeTab === tab.key ? 'btn-green' : 'btn-outline-secondary'}`}
              style={{ fontSize:13, fontWeight:600, minHeight:42 }}>
              <i className={`fas ${tab.icon} me-2`}></i>{tab.label}
            </button>
          ))}
        </div>

        {/* ── MY ORDERS ── */}
        {activeTab === 'orders' && (
          <div className="card border-0 shadow-sm rounded-4 p-3">
            <h6 style={{ fontSize:15, fontWeight:600, marginBottom:4 }}>
              <i className="fas fa-bag-shopping me-2 text-green"></i>
              Recent Orders — {orders.length}
            </h6>
            <p style={{ fontSize:12, color:'#9ca3af', marginBottom:12 }}>Your purchase history</p>
            {orders.map(o => <OrderCard key={o.id} order={o} />)}
          </div>
        )}

        {/* ── MY LISTINGS ── */}
        {activeTab === 'listings' && (
          <div className="card border-0 shadow-sm rounded-4 p-3">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <div>
                <h6 style={{ fontSize:15, fontWeight:600, margin:0 }}>
                  <i className="fas fa-list-check me-2 text-green"></i>
                  My Product Listings — {listings.length}
                </h6>
                <p style={{ fontSize:12, color:'#9ca3af', margin:0 }}>Your active sell listings</p>
              </div>
              <Link to="/Dealer" className="btn btn-green btn-sm rounded-pill px-3" style={{ fontSize:12 }}>
                <i className="fas fa-plus me-1"></i>Add Listing
              </Link>
            </div>

            {loading && (
              <div className="text-center py-4">
                <div className="spinner-border" style={{ color:'var(--green-deep)' }}></div>
              </div>
            )}

            {!loading && listings.length === 0 && (
              <div className="text-center py-5">
                <i className="fas fa-inbox" style={{ fontSize:48, color:'#d1d5db' }}></i>
                <p className="text-muted mt-3" style={{ fontSize:14 }}>No listings yet. List your harvest!</p>
                <Link to="/Dealer" className="btn btn-green rounded-pill px-4 mt-2">
                  <i className="fas fa-plus me-2"></i>+ List Your Produce
                </Link>
              </div>
            )}

            {!loading && listings.map(l => (
              <ListingRow key={l._id} listing={l} onDelete={handleDelete} />
            ))}
          </div>
        )}

      </div>
    </div>
  );
};

export default Products;