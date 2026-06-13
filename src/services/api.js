/**
 * D2D Frontend API Service
 * Axios instance with interceptors, all API calls centralized
 */
import axios from 'axios';

// Base instance — Vite proxy: /api → http://localhost:5000/api
const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 12000,
});

// ── Request: attach JWT token ──────────────────────────────────
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('d2d_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

// ── Response: handle 401 auto-logout ──────────────────────────
api.interceptors.response.use(
  (res) => res.data,          // unwrap response.data automatically
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('d2d_token');
      localStorage.removeItem('d2d_user');
      window.location.href = '/Login';
    }
    const msg = error.response?.data?.message || error.message || 'Something went wrong';
    return Promise.reject(new Error(msg));
  }
);

// ══════════════════════════════════════════════════════════════
//  AUTH
// ══════════════════════════════════════════════════════════════
export const registerUser = (data) => api.post('/auth/register', data);
export const loginUser    = (data) => api.post('/auth/login', data);
export const getMe        = ()     => api.get('/auth/me');
export const updateProfile= (data) => api.put('/auth/update-profile', data);

// ══════════════════════════════════════════════════════════════
//  LISTINGS (Direct Buy / Dealer page)
// ══════════════════════════════════════════════════════════════
export const fetchListings = (params = {}) =>
  api.get('/listings', { params }).then(d => {
    // Backend returns { success, count, listings }
    // Transform into shape the Dealer component expects
    const raw = d?.listings ?? d?.data?.listings ?? [];
    return raw.map(l => ({
      id:        l._id,
      crop:      l.cropName,
      variety:   l.variety || '',
      location:  l.location?.district || l.location?.village || 'Tamil Nadu',
      farmer:    l.farmer?.fullName || 'Farmer',
      phone:     l.farmer?.mobile || '9876543210',
      avatar:    '👨‍🌾',
      emoji:     cropEmoji(l.cropName),
      img:       l.images?.[0] || cropImg(l.cropName),
      price:     l.pricePerUnit,
      unit:      l.unit || 'quintal',
      qty:       `${l.quantity} ${l.unit || 'quintals'}`,
      harvest:   `${l.harvestMonth || 'Jan'} ${l.harvestYear || '2025'}`,
      quality:   'Grade A',
      moisture:  '14%',
      rating:    l.rating || 4.0,
      deals:     l.totalDeals || 0,
      available: l.status === 'on_sale',
      tags:      [l.category || 'Crop', l.isNegotiable ? 'Negotiable' : 'Fixed Price'],
    }));
  });

export const placeOrder = (data) =>
  api.post('/orders', data).then(d => ({ success: true, data: d?.order || d }));

export const saveListing = (id) => api.post(`/listings/${id}/save`);
export const getMyListings = () => api.get('/listings/my');
export const createListing = (data) => api.post('/listings', data);
export const updateListing = (id, data) => api.put(`/listings/${id}`, data);
export const deleteListing = (id) => api.delete(`/listings/${id}`);

// ══════════════════════════════════════════════════════════════
//  SHOPS (Fertilizer page)
// ══════════════════════════════════════════════════════════════
export const fetchShops = (params = {}) =>
  api.get('/shops', { params }).then(d => d?.shops ?? d?.data?.shops ?? []);

export const registerShop = (data) => api.post('/shops/register', data);
export const getMyShop    = ()     => api.get('/shops/my');

// ══════════════════════════════════════════════════════════════
//  MARKET PRICES
// ══════════════════════════════════════════════════════════════
export const fetchPrices = () =>
  api.get('/market').then(d => {
    const raw = d?.prices ?? d?.data?.prices ?? [];
    return raw.map(p => ({
      name:   p.cropName,
      value:  `₹${p.modalPrice?.toLocaleString() || 0}`,
      unit:   '/quintal',
      change: `${Math.abs(p.changePercent || 0)}%`,
      up:     (p.trend === 'up' || (p.changePercent || 0) > 0),
    }));
  });

  export const fetchSeasons = async () => {
    const d = await api.get('/seasons');
    const raw = d?.seasons ?? d?.data?.seasons ?? [];
    return raw.map(s => ({
      name: s.seasonName,
      color: s.color || '#4CAF50',
      light: s.lightColor || '#C8E6C9',
      crops: (s.crops || []).map(c => ({
        name: c.cropName,
        emoji: cropEmoji(c.cropName),
        water: c.waterRequirement || 'Medium',
        sow: c.sowMonth || 'Jan',
        harvest: c.harvestMonth || 'Dec',
        tip: c.tip || '',
        sellers: (c.sellers || []).map(sh => ({
          name: sh.shopName,
          loc: sh.location?.district || sh.location?.village || 'Tamil Nadu',
          rating: sh.rating || 4.0,
          price: `₹${sh.pricePerUnit}/quintal`,
          phone: sh.contactNumber || '9876543210',
        })),
      })),
    }));
  };
// ══════════════════════════════════════════════════════════════
//  HOME PAGE — Categories, Features, Strips, Products
//  (These return static data; swap to API calls when backend ready)
// ══════════════════════════════════════════════════════════════
export const fetchCategories = () => Promise.resolve([
  { id: 'all',       label: 'All Products' },
  { id: 'seeds',     label: '🌱 Seeds'      },
  { id: 'saplings',  label: '🌿 Saplings'   },
  { id: 'fertilizer',label: '🧪 Fertilizer' },
  { id: 'tools',     label: '🛠 Tools'      },
  { id: 'organic',   label: '♻️ Organic'    },
]);

export const fetchFeatures = () => Promise.resolve([
  { icon: '🌾', title: 'Direct from Farm',      desc: 'Buy seeds, plants & produce straight from verified Tamil Nadu farmers.' },
  { icon: '🚚', title: 'Fast Delivery',          desc: 'Same-day dispatch from local farms. Delivered fresh to your doorstep.' },
  { icon: '💰', title: 'Best Market Prices',     desc: 'Live APMC rates. No middlemen — real savings direct to your pocket.' },
  { icon: '🤖', title: 'AI Farming Assistant',   desc: 'Expert advice on pests, fertilizers & crop care — anytime, in Tamil.' },
  { icon: '📅', title: 'Planting Calendar',      desc: 'Season-specific planting guides tailored for Tamil Nadu districts.' },
  { icon: '🏪', title: 'Fertilizer Shops',       desc: 'Find verified fertilizer shops near you or list your own for free.' },
]);

export const fetchStrips = () => Promise.resolve([
  { icon: '🌱', title: 'No Middlemen',    sub: 'Direct farm-to-door'  },
  { icon: '⭐', title: 'Verified Sellers', sub: '4.8★ avg rating'     },
  { icon: '🔒', title: 'Secure Payments', sub: 'UPI & bank transfer'  },
  { icon: '🤝', title: 'Free Listing',    sub: 'For all farmers'      },
]);

export const fetchProducts = (cat = '', search = '') => Promise.resolve(
  SAMPLE_PRODUCTS.filter(p => {
    const matchCat  = !cat  || cat === 'all' || p.cat === cat;
    const matchSrch = !search || p.name.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSrch;
  })
);

// ══════════════════════════════════════════════════════════════
//  HELPERS
// ══════════════════════════════════════════════════════════════
function cropEmoji(name = '') {
  const n = name.toLowerCase();
  if (n.includes('paddy') || n.includes('rice')) return '🌾';
  if (n.includes('tomato')) return '🍅';
  if (n.includes('onion'))  return '🧅';
  if (n.includes('maize') || n.includes('corn')) return '🌽';
  if (n.includes('banana')) return '🍌';
  if (n.includes('coconut')) return '🥥';
  if (n.includes('groundnut')) return '🥜';
  return '🌿';
}

function cropImg(name = '') {
  const imgs = {
    paddy:     'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=600&q=80',
    tomato:    'https://images.unsplash.com/photo-1607305387299-a3d9611cd469?w=600&q=80',
    onion:     'https://images.unsplash.com/photo-1508747703725-719777637510?w=600&q=80',
    default:   'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=600&q=80',
  };
  const n = name.toLowerCase();
  if (n.includes('paddy') || n.includes('rice')) return imgs.paddy;
  if (n.includes('tomato')) return imgs.tomato;
  if (n.includes('onion'))  return imgs.onion;
  return imgs.default;
}

const SAMPLE_PRODUCTS = [
  { id:1, cat:'seeds',      name:'Paddy IR36 Seeds',           desc:'High-yield certified paddy seeds for Kharif season.',          img:'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=400&q=80', price:'₹2,450/quintal', seller:'Ravi Kumar, Thanjavur', rating:4.5, reviews:128, badge:'Best Seller' },
  { id:2, cat:'seeds',      name:'CO3 Sugarcane Sets',          desc:'Disease-free sugarcane setts from certified farms.',            img:'https://images.unsplash.com/photo-1574943320219-553eb213f72d?w=400&q=80', price:'₹1,800/100 pcs', seller:'Suresh M, Erode', rating:4.3, reviews:86, badge:null },
  { id:3, cat:'saplings',   name:'Curry Leaf Saplings',         desc:'Strong 6-month-old curry leaf saplings, ready to transplant.',  img:'https://images.unsplash.com/photo-1591189824462-0b58eada90e4?w=400&q=80', price:'₹25/sapling', seller:'Priya Nursery, Madurai', rating:4.7, reviews:204, badge:'Organic' },
  { id:4, cat:'saplings',   name:'Banana Tissue Culture',       desc:'Grand Naine tissue culture plants, 90-day rooted.',             img:'https://images.unsplash.com/photo-1528825871115-3581a5387919?w=400&q=80', price:'₹45/plant', seller:'Ganesh Farms, Trichy', rating:4.4, reviews:67, badge:null },
  { id:5, cat:'fertilizer', name:'Neem Cake Organic',           desc:'Cold-pressed neem cake powder, pest-repelling soil amendment.',  img:'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=400&q=80', price:'₹780/50 kg', seller:'Green Earth, Salem', rating:4.6, reviews:152, badge:'Organic' },
  { id:6, cat:'fertilizer', name:'Vermicompost Premium',        desc:'100% vermi-composted organic fertilizer, no chemicals.',        img:'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=400&q=80', price:'₹12/kg', seller:'Bio Farm, Coimbatore', rating:4.8, reviews:311, badge:'Top Rated' },
  { id:7, cat:'tools',      name:'Paddy Weeder Manual',         desc:'Lightweight rotary weeder for wet paddy fields.',               img:'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=400&q=80', price:'₹850/unit', seller:'Agro Tools, Vellore', rating:4.2, reviews:43, badge:null },
  { id:8, cat:'organic',    name:'Panchagavya Liquid',          desc:'Traditional bio-stimulant for boosting crop immunity.',          img:'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=400&q=80', price:'₹320/litre', seller:'Siva Agri, Kumbakonam', rating:4.5, reviews:89, badge:'Organic' },
];

export default api;