import type {
  Store, Product, Order, Review, ChatThread, Highlight,
  Banner, Category, PromoCode, ChatMessage,
} from '../types';

export const SUPER_ADMIN_CREDS = { username: 'superadmin', password: 'Admin@123' };

const KEY = 'bcr_admin_v1';

interface AppData {
  stores: Store[];
  products: Product[];
  orders: Order[];
  reviews: Review[];
  chats: ChatThread[];
  highlights: Highlight[];
  banners: Banner[];
  categories: Category[];
  promoCodes: PromoCode[];
}

export function genId(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

function seed(): AppData {
  return {
    stores: [
      {
        id: 'store_1',
        name: 'Biocerine Official',
        username: 'biocerine',
        password: '',
        tempPassword: 'Bio@2024',
        isFirstLogin: true,
        phone: '',
        createdAt: '2024-01-15',
      },
      {
        id: 'store_2',
        name: 'Pure& Beauty',
        username: 'pure_store',
        password: 'PureBeauty@1',
        tempPassword: 'Pure@456',
        isFirstLogin: false,
        phone: '+998 91 987 65 43',
        createdAt: '2024-02-01',
      },
    ],
    products: [
      { id: 'p1', storeId: 'store_1', brand: 'Biocerine', name: 'C Vitamin Zardobi', description: 'Yuzni yorqinlashtiruvchi va himoya qiluvchi vitamin C zardobi. Tez singadi, sezgir terga ham mos.', price: 24, originalPrice: 30, category: 'Zardoblar', emoji: '🧴', tintColors: ['#FFF1E6','#FFE3CF'], active: true, rating: 4.8, reviewCount: 320, badge: 'SALE', badgeColor: '#FB3748', createdAt: '2024-01-20' },
      { id: 'p2', storeId: 'store_1', brand: 'Biocerine', name: 'Mineral SPF 50', description: 'Keng spektrli quyosh himoyasi. Yog\'siz formula, yuz uchun ideal.', price: 21, category: 'SPF', emoji: '☀️', tintColors: ['#EAF3FF','#D7E7FF'], active: true, rating: 4.9, reviewCount: 640, badge: 'YANGI', badgeColor: '#335CFF', createdAt: '2024-01-22' },
      { id: 'p3', storeId: 'store_1', brand: 'Biocerine', name: 'Retinol Tungi Krem', description: 'Teri yuzasini tekislaydi, qoraliklar va katta g\'ovaklar ko\'rinishini kamaytiradi.', price: 42, category: 'Zardoblar', emoji: '🌙', tintColors: ['#EFEAFB','#DFD6F6'], active: true, rating: 4.8, reviewCount: 615, createdAt: '2024-02-05' },
      { id: 'p4', storeId: 'store_1', brand: 'Biocerine', name: 'Niatsinamid 10%', description: 'G\'ovaklar va dog\'lar uchun kuchli serum. 4 hafta ichida ko\'rinadigan natija.', price: 19, originalPrice: 26, category: 'Zardoblar', emoji: '✨', tintColors: ['#EAFBF4','#D2F4E6'], active: true, rating: 4.7, reviewCount: 430, badge: '−27%', badgeColor: '#FB3748', createdAt: '2024-02-10' },
      { id: 'p5', storeId: 'store_1', brand: 'Biocerine', name: 'Namlovchi Krem', description: 'Barcha teri turlari uchun 72 soatlik namlash. Yengil tuzilish.', price: 18, category: 'Namlovchi', emoji: '💧', tintColors: ['#EAF7FF','#D3EEFF'], active: true, rating: 4.6, reviewCount: 190, createdAt: '2024-02-15' },
      { id: 'p6', storeId: 'store_1', brand: 'Biocerine', name: 'Yumshoq Tozalovchi Gel', description: 'Mikrobiyom uchun do\'stona formula. Yuzni tozalab, namlashni saqlaydi.', price: 16, category: 'Tozalovchi', emoji: '🧼', tintColors: ['#F1F4F8','#E1E7F0'], active: false, rating: 4.6, reviewCount: 288, createdAt: '2024-02-20' },
      { id: 'p7', storeId: 'store_2', brand: 'Pure&', name: 'Loy Niqob', description: 'Kaolin loy asosdagi tozalovchi niqob. G\'ovaklar ko\'rinishini kamaytiradi.', price: 15, originalPrice: 18, category: 'Niqoblar', emoji: '🫧', tintColors: ['#F0EFEA','#E2E0D6'], active: true, rating: 4.7, reviewCount: 512, createdAt: '2024-02-25' },
      { id: 'p8', storeId: 'store_2', brand: 'Solé', name: 'Atirgul Spreyi', description: 'Atirgul suvi va gialuron kislotali tonik sprey. Teri namlashini qayta tiklaydi.', price: 22, category: 'Toner', emoji: '🌸', tintColors: ['#FFEDF4','#FFD7E8'], active: true, rating: 4.5, reviewCount: 178, createdAt: '2024-03-01' },
    ],
    orders: [
      { id: '#BCR-1042', storeId: 'store_1', customerId: 'c1', customerName: 'Dilnoza Rahimova', items: [{ productId: 'p1', name: 'C Vitamin Zardobi', price: 24, qty: 2, emoji: '🧴' }], total: 45, status: 'shipped', shippingAddress: 'Toshkent, Chilonzor, 14 kvartal, 22-uy', promoCode: undefined, createdAt: '2026-06-02', eta: '7-iyun gacha' },
      { id: '#BCR-1041', storeId: 'store_1', customerId: 'c2', customerName: 'Kamola Xasanova', items: [{ productId: 'p2', name: 'Mineral SPF 50', price: 21, qty: 1, emoji: '☀️' }], total: 21, status: 'processing', shippingAddress: 'Toshkent, Yunusobod, 19 kvartal, 8-uy', createdAt: '2026-06-01', eta: 'Tayyorlanmoqda' },
      { id: '#BCR-1038', storeId: 'store_1', customerId: 'c3', customerName: 'Aziza Karimova', items: [{ productId: 'p5', name: 'Namlovchi Krem', price: 18, qty: 2, emoji: '💧' }], total: 36, status: 'delivered', shippingAddress: 'Samarqand, Registon ko\'chasi, 5-uy', createdAt: '2026-05-18', eta: 'Yetkazildi' },
      { id: '#BCR-1031', storeId: 'store_1', customerId: 'c4', customerName: 'Nodira Saidova', items: [{ productId: 'p6', name: 'Yumshoq Tozalovchi Gel', price: 16, qty: 1, emoji: '🧼' }], total: 16, status: 'delivered', shippingAddress: 'Namangan, Navoi ko\'chasi, 12-uy', promoCode: 'SUMMER10', discount: 2, createdAt: '2026-05-05', eta: 'Yetkazildi' },
      { id: '#BCR-1024', storeId: 'store_1', customerId: 'c5', customerName: 'Sevinch Tosheva', items: [{ productId: 'p3', name: 'Retinol Tungi Krem', price: 42, qty: 1, emoji: '🌙' }], total: 42, status: 'cancelled', shippingAddress: 'Farg\'ona, Mustaqillik ko\'chasi, 3-uy', createdAt: '2026-04-21', eta: 'Bekor qilindi' },
      { id: '#BCR-1050', storeId: 'store_2', customerId: 'c6', customerName: 'Malika Yusupova', items: [{ productId: 'p7', name: 'Loy Niqob', price: 15, qty: 2, emoji: '🫧' }, { productId: 'p8', name: 'Atirgul Spreyi', price: 22, qty: 1, emoji: '🌸' }], total: 52, status: 'pending', shippingAddress: 'Toshkent, Mirzo Ulug\'bek, 11-uy', createdAt: '2026-06-05', eta: 'Ko\'rib chiqilmoqda' },
    ],
    reviews: [
      { id: 'r1', productId: 'p1', productName: 'C Vitamin Zardobi', storeId: 'store_1', author: 'Dilnoza R.', avatar: '🙂', rating: 5, text: '3 hafta ichida teri sezilarli yorishdi. Yengil tuzilish, yopishqoq emas.', date: '2 kun oldin', verified: true, helpful: 24 },
      { id: 'r2', productId: 'p1', productName: 'C Vitamin Zardobi', storeId: 'store_1', author: 'Aziza K.', avatar: '😊', rating: 4, text: 'Hidi yoqimli va tez singadi. Flakoni kattaroq bo\'lsa yaxshi edi.', date: '1 hafta oldin', verified: true, helpful: 11, reply: 'Rahmat fikringiz uchun! Katta hajmli versiyamiz tez orada chiqadi 🙏' },
      { id: 'r3', productId: 'p1', productName: 'C Vitamin Zardobi', storeId: 'store_1', author: 'Madina T.', avatar: '🥰', rating: 5, text: 'Sezgir terim uchun ideal — hech qanday qizarish yo\'q. Yana buyurtma beraman!', date: '1 hafta oldin', verified: true, helpful: 9 },
      { id: 'r4', productId: 'p2', productName: 'Mineral SPF 50', storeId: 'store_1', author: 'Nigora S.', avatar: '😍', rating: 5, text: 'Yuzga oq qoldirmaydi, yengil. Yozda ajoyib!', date: '3 kun oldin', verified: true, helpful: 7 },
      { id: 'r5', productId: 'p3', productName: 'Retinol Tungi Krem', storeId: 'store_1', author: 'Kamola X.', avatar: '🙂', rating: 4, text: 'Yaxshi mahsulot, lekin yetkazib berish biroz kechikdi.', date: '3 hafta oldin', verified: true, helpful: 3 },
      { id: 'r6', productId: 'p7', productName: 'Loy Niqob', storeId: 'store_2', author: 'Gulnora A.', avatar: '😌', rating: 5, text: 'Terim ancha tekis ko\'rinmoqda. G\'ovaklarim kichraydi. Tavsiya qilaman!', date: '1 oy oldin', verified: false, helpful: 5 },
    ],
    chats: [
      {
        id: 'chat_1',
        storeId: 'store_1',
        customerId: 'c1',
        customerName: 'Dilnoza Rahimova',
        lastMessage: 'Mahsulot qachon yetib keladi?',
        updatedAt: '2026-06-06T09:30:00',
        unread: 2,
        messages: [
          { id: 'm1', text: 'Salom! Buyurtmam haqida so\'rab olmoqchi edim.', fromCustomer: true, createdAt: '2026-06-06T09:00:00' },
          { id: 'm2', text: 'Salom, Dilnoza! Qanday yordam bera olaman?', fromCustomer: false, createdAt: '2026-06-06T09:05:00' },
          { id: 'm3', text: 'Mahsulot qachon yetib keladi?', fromCustomer: true, createdAt: '2026-06-06T09:30:00' },
        ],
      },
      {
        id: 'chat_2',
        storeId: 'store_1',
        customerId: 'c2',
        customerName: 'Kamola Xasanova',
        lastMessage: 'Rahmat, tushundim!',
        updatedAt: '2026-06-05T15:20:00',
        unread: 0,
        messages: [
          { id: 'm4', text: 'SPF kremni sezgir teri uchun ishlatsa bo\'ladimi?', fromCustomer: true, createdAt: '2026-06-05T15:00:00' },
          { id: 'm5', text: 'Ha, albatta! Mineral SPF 50 ayniqsa sezgir terlar uchun mo\'ljallangan. Har qanday savol bo\'lsa aloqada bo\'ling!', fromCustomer: false, createdAt: '2026-06-05T15:10:00' },
          { id: 'm6', text: 'Rahmat, tushundim!', fromCustomer: true, createdAt: '2026-06-05T15:20:00' },
        ],
      },
      {
        id: 'chat_3',
        storeId: 'store_2',
        customerId: 'c6',
        customerName: 'Malika Yusupova',
        lastMessage: 'Loy niqobni haftada necha marta ishlatish kerak?',
        updatedAt: '2026-06-06T08:00:00',
        unread: 1,
        messages: [
          { id: 'm7', text: 'Loy niqobni haftada necha marta ishlatish kerak?', fromCustomer: true, createdAt: '2026-06-06T08:00:00' },
        ],
      },
    ],
    highlights: [
      {
        id: 'h_new',
        label: 'Yangi',
        emoji: '🆕',
        ring: true,
        tintColors: ['#EAF3FF', '#D7E7FF'],
        stories: [
          { id: 's1', productId: 'p2', headline: 'Endi sotuvda', sub: 'Mineral SPF 50', tintColors: ['#EAF3FF', '#BCD7FF'] },
          { id: 's2', productId: 'p4', headline: 'Qaytadan keldi', sub: 'Niatsinamid 10%', tintColors: ['#EAFBF4', '#C2F0DE'] },
        ],
      },
      {
        id: 'h_tips',
        label: 'Parvarish',
        emoji: '📖',
        ring: true,
        tintColors: ['#FFF1E6', '#FFE3CF'],
        stories: [
          { id: 's3', productId: 'p1', headline: 'Ertalabki parvarish', sub: 'C vitamin bilan boshlang', tintColors: ['#FFF1E6', '#FFD8B8'] },
          { id: 's4', productId: 'p5', headline: 'Namlikni saqlang', sub: 'Namlovchi Krem', tintColors: ['#EAF7FF', '#C5E7FF'] },
        ],
      },
      {
        id: 'h_ba',
        label: 'Avval/Keyin',
        emoji: '✨',
        ring: true,
        tintColors: ['#EAFBF4', '#D2F4E6'],
        stories: [
          { id: 's5', productId: 'p4', headline: '4 hafta o\'tib', sub: 'Niatsinamid natijasi', tintColors: ['#EAFBF4', '#C2F0DE'] },
        ],
      },
      {
        id: 'h_rev',
        label: 'Sharhlar',
        emoji: '💬',
        ring: false,
        tintColors: ['#FFEDF4', '#FFD7E8'],
        stories: [
          { id: 's6', productId: 'p8', headline: '"Juda yoqdi"', sub: 'Atirgul Spreyi', tintColors: ['#FFEDF4', '#FFC8DF'] },
        ],
      },
      {
        id: 'h_sale',
        label: 'Chegirma',
        emoji: '🏷️',
        ring: true,
        tintColors: ['#FFEBEC', '#FFD5D8'],
        stories: [
          { id: 's7', productId: 'p7', headline: 'Bugun −17%', sub: 'Loy Niqob', tintColors: ['#FFEBEC', '#FFC8CC'] },
        ],
      },
    ],
    banners: [
      { id: 'b1', title: 'Yozgi teri sotuvi', gradColors: ['#335CFF', '#8FA5FF'], glyph: '✦', active: true },
      { id: 'b2', title: 'Mineral SPF 50', gradColors: ['#1DAF61', '#7CE0AC'], glyph: '☀️', productId: 'p2', active: true },
    ],
    categories: [
      { id: 'cat_0', label: 'Hammasi', emoji: '🌿', order: 0, fixed: true },
      { id: 'cat_1', label: 'Zardoblar', emoji: '💎', order: 1 },
      { id: 'cat_2', label: 'Namlovchi', emoji: '💧', order: 2 },
      { id: 'cat_3', label: 'Tozalovchi', emoji: '🫧', order: 3 },
      { id: 'cat_4', label: 'Niqoblar', emoji: '🌿', order: 4 },
      { id: 'cat_5', label: 'SPF', emoji: '☀️', order: 5 },
      { id: 'cat_6', label: 'Toner', emoji: '🌸', order: 6 },
    ],
    promoCodes: [
      { id: 'pc1', code: 'SUMMER10', discount: 10, type: 'percent', minOrder: 20, maxUses: 100, uses: 34, active: true, expiresAt: '2026-08-31', createdAt: '2026-06-01' },
      { id: 'pc2', code: 'WELCOME5', discount: 5, type: 'fixed', minOrder: 15, uses: 89, active: true, createdAt: '2026-01-01' },
      { id: 'pc3', code: 'FLASH30', discount: 30, type: 'percent', maxUses: 50, uses: 50, active: false, expiresAt: '2026-05-01', createdAt: '2026-04-25' },
    ],
  };
}

function load(): AppData {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) {
      const s = seed();
      localStorage.setItem(KEY, JSON.stringify(s));
      return s;
    }
    return JSON.parse(raw) as AppData;
  } catch {
    return seed();
  }
}

function save(data: AppData): void {
  localStorage.setItem(KEY, JSON.stringify(data));
}

// ─── Stores ──────────────────────────────────────
export function getStores(): Store[] { return load().stores; }

export function createStore(s: Omit<Store, 'id' | 'createdAt'>): Store {
  const data = load();
  const store: Store = { ...s, id: 'store_' + genId(), createdAt: new Date().toISOString().slice(0, 10) };
  data.stores.push(store);
  save(data);
  return store;
}

export function updateStore(id: string, patch: Partial<Store>): void {
  const data = load();
  data.stores = data.stores.map(s => s.id === id ? { ...s, ...patch } : s);
  save(data);
}

export function deleteStore(id: string): void {
  const data = load();
  data.stores = data.stores.filter(s => s.id !== id);
  save(data);
}

export function getStoreById(id: string): Store | undefined {
  return load().stores.find(s => s.id === id);
}

export function findStoreByUsername(username: string): Store | undefined {
  return load().stores.find(s => s.username === username);
}

// ─── Products ─────────────────────────────────────
export function getProducts(storeId?: string): Product[] {
  const products = load().products;
  return storeId ? products.filter(p => p.storeId === storeId) : products;
}

export function createProduct(p: Omit<Product, 'id' | 'createdAt'>): Product {
  const data = load();
  const product: Product = { ...p, id: 'p_' + genId(), createdAt: new Date().toISOString().slice(0, 10) };
  data.products.push(product);
  save(data);
  return product;
}

export function updateProduct(id: string, patch: Partial<Product>): void {
  const data = load();
  data.products = data.products.map(p => p.id === id ? { ...p, ...patch } : p);
  save(data);
}

// ─── Orders ───────────────────────────────────────
export function getOrders(storeId?: string): Order[] {
  const orders = load().orders;
  return storeId ? orders.filter(o => o.storeId === storeId) : orders;
}

export function updateOrderStatus(id: string, status: Order['status']): void {
  const data = load();
  data.orders = data.orders.map(o => o.id === id ? { ...o, status } : o);
  save(data);
}

// ─── Reviews ──────────────────────────────────────
export function getReviews(storeId?: string): Review[] {
  const reviews = load().reviews;
  return storeId ? reviews.filter(r => r.storeId === storeId) : reviews;
}

export function replyToReview(id: string, reply: string): void {
  const data = load();
  data.reviews = data.reviews.map(r => r.id === id ? { ...r, reply } : r);
  save(data);
}

// ─── Chats ────────────────────────────────────────
export function getChats(storeId?: string): ChatThread[] {
  const chats = load().chats;
  return storeId ? chats.filter(c => c.storeId === storeId) : chats;
}

export function sendMessage(threadId: string, text: string): void {
  const data = load();
  const msg: ChatMessage = { id: 'm_' + genId(), text, fromCustomer: false, createdAt: new Date().toISOString() };
  data.chats = data.chats.map(c =>
    c.id === threadId
      ? { ...c, messages: [...c.messages, msg], lastMessage: text, updatedAt: msg.createdAt, unread: 0 }
      : c
  );
  save(data);
}

export function markRead(threadId: string): void {
  const data = load();
  data.chats = data.chats.map(c => c.id === threadId ? { ...c, unread: 0 } : c);
  save(data);
}

// ─── Highlights ───────────────────────────────────
export function getHighlights(): Highlight[] { return load().highlights; }

export function createHighlight(h: Omit<Highlight, 'id' | 'stories'>): Highlight {
  const data = load();
  const highlight: Highlight = { ...h, id: 'h_' + genId(), stories: [] };
  data.highlights.push(highlight);
  save(data);
  return highlight;
}

export function updateHighlight(id: string, patch: Partial<Highlight>): void {
  const data = load();
  data.highlights = data.highlights.map(h => h.id === id ? { ...h, ...patch } : h);
  save(data);
}

export function deleteHighlight(id: string): void {
  const data = load();
  data.highlights = data.highlights.filter(h => h.id !== id);
  save(data);
}

export function addStory(highlightId: string, story: Omit<import('../types').StorySlide, 'id'>): void {
  const data = load();
  const s = { ...story, id: 's_' + genId() };
  data.highlights = data.highlights.map(h =>
    h.id === highlightId ? { ...h, stories: [...h.stories, s] } : h
  );
  save(data);
}

export function removeStory(highlightId: string, storyId: string): void {
  const data = load();
  data.highlights = data.highlights.map(h =>
    h.id === highlightId ? { ...h, stories: h.stories.filter(s => s.id !== storyId) } : h
  );
  save(data);
}

// ─── Banners ──────────────────────────────────────
export function getBanners(): Banner[] { return load().banners; }

export function createBanner(b: Omit<Banner, 'id'>): Banner {
  const data = load();
  const banner: Banner = { ...b, id: 'b_' + genId() };
  data.banners.push(banner);
  save(data);
  return banner;
}

export function updateBanner(id: string, patch: Partial<Banner>): void {
  const data = load();
  data.banners = data.banners.map(b => b.id === id ? { ...b, ...patch } : b);
  save(data);
}

export function deleteBanner(id: string): void {
  const data = load();
  data.banners = data.banners.filter(b => b.id !== id);
  save(data);
}

// ─── Categories ───────────────────────────────────
export function getCategories(): Category[] {
  return load().categories.sort((a, b) => a.order - b.order);
}

export function createCategory(c: Omit<import('../types').Category, 'id'>): void {
  const data = load();
  const cat: import('../types').Category = { ...c, id: 'cat_' + genId() };
  data.categories.push(cat);
  save(data);
}

export function updateCategory(id: string, patch: Partial<import('../types').Category>): void {
  const data = load();
  data.categories = data.categories.map(c => c.id === id ? { ...c, ...patch } : c);
  save(data);
}

export function deleteCategory(id: string): void {
  const data = load();
  data.categories = data.categories.filter(c => c.id !== id);
  save(data);
}

// ─── Promo Codes ──────────────────────────────────
export function getPromoCodes(): PromoCode[] { return load().promoCodes; }

export function createPromoCode(p: Omit<PromoCode, 'id' | 'uses' | 'createdAt'>): PromoCode {
  const data = load();
  const pc: PromoCode = { ...p, id: 'pc_' + genId(), uses: 0, createdAt: new Date().toISOString().slice(0, 10) };
  data.promoCodes.push(pc);
  save(data);
  return pc;
}

export function updatePromoCode(id: string, patch: Partial<PromoCode>): void {
  const data = load();
  data.promoCodes = data.promoCodes.map(p => p.id === id ? { ...p, ...patch } : p);
  save(data);
}

export function deletePromoCode(id: string): void {
  const data = load();
  data.promoCodes = data.promoCodes.filter(p => p.id !== id);
  save(data);
}

export function resetData(): void {
  localStorage.removeItem(KEY);
}
