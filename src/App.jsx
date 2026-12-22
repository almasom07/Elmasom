import React, { useEffect, useMemo, useRef, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import {
  ShoppingBag, Globe, Search, X, Plus, Minus, MessageCircle, Send, CreditCard,
  LockKeyhole, LogOut, RefreshCw, CheckCircle, XCircle,
  Shirt, Footprints, Watch, Baby, Store, Upload, Pencil, Trash2,
  Headphones, ShieldCheck, Truck, Grid3X3, Flame, UserRound, Home, BadgeCheck, Heart, Facebook, Youtube, Mail
} from "lucide-react";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

const supabase = supabaseUrl && supabaseKey
  ? createClient(supabaseUrl, supabaseKey)
  : null;

const supportAttachmentUrlCache = new Map();




function trackGA4(eventName, parameters = {}) {
  if (typeof window === "undefined" || typeof window.gtag !== "function") return;
  window.gtag("event", eventName, parameters);
}

function toGA4Items(items) {
  return items.map(item => ({
    item_id: String(item.id),
    item_name: String(item.name_en || item.name || item.id),
    price: Number(item.price_usd) || 0,
    quantity: Number(item.qty) || 1,
    ...(item.selectedColor ? { item_variant: String(item.selectedColor) } : {}),
    ...(item.category_id ? { item_category: String(item.category_id) } : {})
  }));
}

function productSlug(value) {
  return String(value || "product")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 70) || "product";
}

function productPath(product) {
  return product ? `/product/${productSlug(product.name_en || product.name)}/${product.id}/` : "/";
}

function createClientRequestId() {
  if (window.crypto && typeof window.crypto.randomUUID === "function") return window.crypto.randomUUID();

  const bytes = new Uint8Array(16);
  if (window.crypto?.getRandomValues) {
    window.crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i += 1) bytes[i] = Math.floor(Math.random() * 256);
  }
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, byte => byte.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}


const heroSlides = [
  { background: "photo-1529139574466-a303027c1d8b", model: "photo-1515886657613-9f3515b0c78f", ar: "أناقة تليق بك في كل وقت", en: "Style that speaks for you" },
  { background: "photo-1539109136881-3be0616acf4b", model: "photo-1534528741775-53994a69daeb", ar: "إطلالة مميزة.. حضور لا يُنسى", en: "Make every entrance memorable" },
  { background: "photo-1525507119028-ed4c629a60a3", model: "photo-1509631179647-0177331693ae", ar: "اختيارات عصرية بذوق رفيع", en: "Modern picks. Timeless taste." },
  { background: "photo-1483985988355-763728e1935b", model: "photo-1503342217505-b0a15ec3261c", ar: "جدّد إطلالتك واكتشف أسلوبك", en: "Refresh your look, own your style" },
  { background: "photo-1490481651871-ab68de25d43d", model: "photo-1523398002811-999ca8dec234", ar: "تفاصيل صغيرة.. فرق كبير", en: "The details make the difference" },
  { background: "photo-1515886657613-9f3515b0c78f", model: "photo-1529139574466-a303027c1d8b", ar: "ثقة تبدأ من اختيارك", en: "Confidence starts with your choice" },
  { background: "photo-1503342217505-b0a15ec3261c", model: "photo-1539109136881-3be0616acf4b", ar: "جودة تختارها.. وأناقة تعيشها", en: "Quality you choose. Style you live." },
  { background: "photo-1523398002811-999ca8dec234", model: "photo-1483985988355-763728e1935b", ar: "لأنك تستحق الأفضل دائماً", en: "Because you deserve the best" },
  { background: "photo-1509631179647-0177331693ae", model: "photo-1490481651871-ab68de25d43d", ar: "أسلوبك.. بصمتك الخاصة", en: "Your style. Your signature." },
  { background: "photo-1534528741775-53994a69daeb", model: "photo-1525507119028-ed4c629a60a3", ar: "تسوّق بثقة.. وتألق كل يوم", en: "Shop with confidence. Shine every day" },
  { background: "photo-1521572163474-6864f9cf17ab", model: "photo-1520975958225-5e3c6f3b8c2f", ar: "أساسيات أنيقة لكل يوم", en: "Elevate your everyday essentials" },
  { background: "photo-1512436991641-6745cdb1723f", model: "photo-1529139574466-a303027c1d8b", ar: "تألّق ببساطة.. وتميّز بثقة", en: "Effortless looks. Lasting confidence" },
  { background: "photo-1483985988355-763728e1935b", model: "photo-1524504388940-b1c1722653e1", ar: "اختَر ما يشبه شخصيتك", en: "Wear what feels like you" },
  { background: "photo-1529139574466-a303027c1d8b", model: "photo-1506794778202-cad84cf45f1d", ar: "أناقة تجمع بين الراحة والفخامة", en: "Comfort meets refined style" },
  { background: "photo-1490481651871-ab68de25d43d", model: "photo-1508214751196-bcfd4ca60f91", ar: "كل يوم فرصة لإطلالة جديدة", en: "A fresh look for every new day" },
  { background: "photo-1525507119028-ed4c629a60a3", model: "photo-1500648767791-00dcc994a43e", ar: "تفاصيل تصنع حضورك", en: "Details that define your presence" },
  { background: "photo-1515886657613-9f3515b0c78f", model: "photo-1529139574466-a303027c1d8b", ar: "ذوقك يستحق الأفضل", en: "Your taste deserves the best" },
  { background: "photo-1503342217505-b0a15ec3261c", model: "photo-1534528741775-53994a69daeb", ar: "اكتشف مجموعتك المفضلة", en: "Discover your new favorites" },
  { background: "photo-1539109136881-3be0616acf4b", model: "photo-1509631179647-0177331693ae", ar: "حضور أنيق في كل مناسبة", en: "Make every moment stylish" },
  { background: "photo-1523398002811-999ca8dec234", model: "photo-1490481651871-ab68de25d43d", ar: "المعصوم.. اختيارات تليق بك", en: "Elmasom. Made for your style" }
].map(slide => ({
  ...slide,
  background: `https://images.unsplash.com/${slide.background}?auto=format&fit=crop&w=2000&q=82`,
  model: `https://images.unsplash.com/${slide.model}?auto=format&fit=crop&w=1000&q=85`
}));

const showcase =
  "https://ncpuhzhitamycnfsvosh.supabase.co/storage/v1/object/public/products/Elmasom%20Store%20Premium%20T-Shirt%20Showcase.png";

const initialForm = {
  customer_name: "",
  customer_phone: "",
  customer_email: "",
  delivery_city: "",
  delivery_address: "",
  payment_method: "cash_on_delivery"
};

const orderStatuses = [
  "pending", "confirmed", "processing", "shipped", "delivered", "cancelled"
];

const statusLabels = {
  pending: "قيد الانتظار",
  confirmed: "تم التأكيد",
  processing: "قيد التجهيز",
  shipped: "تم الشحن",
  delivered: "تم التسليم",
  cancelled: "ملغي"
};

const statusLabelsEn = {
  pending: "Pending",
  confirmed: "Confirmed",
  processing: "Processing",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled"
};

function formatOrderReference(orderNumber) {
  const digits = String(orderNumber ?? "").replace(/\D/g, "");
  return digits ? `ELM-${digits.padStart(6, "0")}` : "";
}

const paymentLabels = {
  pending: "قيد الانتظار",
  paid: "تم الدفع",
  failed: "فشل الدفع",
  refunded: "تم رد المبلغ"
};

const paymentLabelsEn = {
  pending: "Pending",
  paid: "Paid",
  failed: "Failed",
  refunded: "Refunded"
};

const categoryTranslations = {
  "mens-clothing": "Men's Clothing",
  "womens-clothing": "Women's Clothing",
  shoes: "Shoes",
  accessories: "Accessories",
  "kids-clothing": "Kids' Clothing"
};

const colorTranslations = {
  black: "أسود", white: "أبيض", beige: "بيج", blue: "أزرق", navy: "كحلي",
  "navy blue": "أزرق داكن", red: "أحمر", green: "أخضر", yellow: "أصفر",
  pink: "وردي", purple: "بنفسجي", gray: "رمادي", grey: "رمادي", brown: "بني",
  orange: "برتقالي", gold: "ذهبي", silver: "فضي", cream: "كريمي"
};

const categoryIcons = {
  "mens-clothing": Shirt,
  "womens-clothing": Shirt,
  shoes: Footprints,
  accessories: Watch,
  "kids-clothing": Baby
};

const copy = {
  en: {
    announcement: "DELIVERY FEE BASED ON YOUR LOCATION",
    nav: ["Home", "Shop", "About", "Contact"],
    heroEyebrow: "NEW COLLECTION",
    heroTitle: "Wear confidence.\nLive your style.",
    heroText: "Discover quality products, fair prices and a smooth shopping experience with Elmasom.",
    shopNow: "SHOP THE COLLECTION",
    discover: "DISCOVER ELMASOM",
    collection: "Featured collection",
    collectionSub: "A first look at what’s in store.",
    categories: "Shop by category",
    allCategories: "All products",
    noCategoryProducts: "No products in this category yet.",
    loading: "Loading products…",
    noProducts: "Our collection is being prepared. Please check back soon.",
    setup: "Connect your Supabase settings to load live products.",
    add: "Add to bag",
    currency: "Currency",
    bag: "Your bag",
    empty: "Your bag is empty.",
    subtotal: "Products subtotal",
    checkout: "Continue to checkout",
    story: "More than shopping. It’s Elmasom.",
    storyText: "Elmasom is a South Sudanese online store built to make shopping simple and reliable. We bring carefully selected products together with clear prices, convenient ordering and customer support you can trust.",
    contact: "Get in touch",
    footer: "South Sudan · USD / SSP",
    search: "Search products",
    stock: "In stock",
    rateMissing: "Exchange rate not set",
    name: "Full name",
    phone: "Phone number",
    email: "Email address",
    city: "City",
    address: "Full delivery address",
    payment: "Payment method",
    cash: "Cash on delivery",
    bank: "Bank transfer",
    mobile: "Mobile Money",
    binance: "Binance Pay",
    usdt: "USDT TRC20",
    sendOrder: "Submit order",
    sending: "Submitting order…",
    deliveryNotice: "Delivery fee is not included yet. We will contact you to confirm the delivery fee and final amount before payment.",
    success: "Your order has been received!",
    orderNumber: "Order number",
    successNote: "Your order is pending. Delivery fee and final amount will be confirmed with you before payment.",
    close: "Close",
    required: "Please complete all fields correctly.",
    cartEmpty: "Your bag is empty.",
    genericError: "Could not submit your order. Please try again.",
    currencyLabel: "Payment currency",
    remove: "Remove",
    color: "Color",
    size: "Size",
    chooseColor: "Choose color",
    chooseSize: "Choose size",
    adminLoading: "Loading data…",
    categoryError: "Could not load categories."
  },
  ar: {
    announcement: "رسوم التوصيل تُحدد حسب موقعك",
    nav: ["الرئيسية", "المتجر", "من نحن", "تواصل معنا"],
    heroEyebrow: "التشكيلة الجديدة",
    heroTitle: "ارتدِ بثقة.\nوعِش أسلوبك.",
    heroText: "أهلاً بكم في متجر المعصوم، وجهتكم للتسوق الإلكتروني بمنتجات مختارة وأسعار مناسبة وتجربة سهلة وآمنة.",
    shopNow: "تسوق التشكيلة",
    discover: "اكتشف Elmasom",
    collection: "منتجات مختارة",
    collectionSub: "اكتشف أول منتجات متجرنا.",
    categories: "تسوق حسب القسم",
    allCategories: "جميع المنتجات",
    noCategoryProducts: "لا توجد منتجات في هذا القسم حالياً.",
    loading: "جارٍ تحميل المنتجات…",
    noProducts: "نجهز تشكيلتنا حالياً. يرجى العودة قريباً.",
    setup: "اربط إعدادات Supabase لعرض المنتجات الفعلية.",
    add: "أضف للسلة",
    currency: "العملة",
    bag: "سلة التسوق",
    empty: "سلة التسوق فارغة.",
    subtotal: "مجموع المنتجات",
    checkout: "متابعة الطلب",
    story: "من نحن؟ متجر المعصوم",
    storyText: "المعصوم متجر إلكتروني من جنوب السودان، نسعى لتوفير منتجات مختارة بعناية وأسعار واضحة وتجربة تسوق سهلة وموثوقة. نهتم بجودة المنتجات وخدمة عملائنا من لحظة اختيار المنتج وحتى استلام الطلب. ونؤمن بأن التسوق الجميل لا يقتصر على شراء منتج فحسب، بل يبدأ من سهولة اكتشاف الخيارات المناسبة، ووضوح المعلومات، وينتهي بخدمة راقية واهتمام حقيقي بتجربة كل عميل. نعمل باستمرار على تطوير تشكيلتنا وتحسين تفاصيل الخدمة، ونحرص على أن تكون خطوات التصفح والاختيار وإرسال الطلب والمتابعة واضحة ومريحة. هدفنا أن يكون متجر المعصوم وجهتك التي تعود إليها بثقة كلما رغبت في اختيار أنيق وتجربة تستحق وقتك.",
    contact: "تواصل معنا",
    footer: "جنوب السودان · USD / SSP",
    search: "ابحث عن المنتجات",
    stock: "المتوفر",
    rateMissing: "لم يتم تحديد سعر الصرف",
    name: "الاسم الكامل",
    phone: "رقم الهاتف",
    email: "البريد الإلكتروني",
    city: "المدينة",
    address: "العنوان بالتفصيل",
    payment: "طريقة الدفع",
    cash: "الدفع عند الاستلام",
    bank: "تحويل بنكي",
    mobile: "موبايل موني",
    binance: "Binance Pay",
    usdt: "USDT TRC20",
    sendOrder: "إرسال الطلب",
    sending: "جارٍ إرسال الطلب…",
    deliveryNotice: "رسوم التوصيل غير محسوبة بعد. سنتواصل معك لتأكيد رسوم التوصيل والمبلغ النهائي قبل الدفع.",
    success: "تم استلام طلبك بنجاح!",
    orderNumber: "رقم الطلب",
    successNote: "طلبك قيد الانتظار. سنتواصل معك لتحديد رسوم التوصيل والمبلغ النهائي قبل الدفع.",
    close: "إغلاق",
    required: "يرجى إكمال جميع البيانات بشكل صحيح.",
    cartEmpty: "سلة التسوق فارغة.",
    genericError: "تعذر إرسال الطلب. يرجى المحاولة مرة أخرى.",
    currencyLabel: "عملة الدفع",
    remove: "حذف",
    color: "اللون",
    size: "المقاس",
    chooseColor: "اختر اللون",
    chooseSize: "اختر المقاس",
    adminLoading: "جارٍ تحميل البيانات...",
    categoryError: "تعذر تحميل الأقسام."
  }
};

function App() {
  const [lang, setLang] = useState(() => {
    try { return window.localStorage.getItem("elmasom-language") === "en" ? "en" : "ar"; }
    catch { return "ar"; }
  });
  const [heroIndex, setHeroIndex] = useState(0);
  const [heroPaused, setHeroPaused] = useState(false);
  const heroTouchStart = useRef(null);
  const [currency, setCurrency] = useState("USD");
  const [products, setProducts] = useState([]);
  const [routePath, setRoutePath] = useState(() => window.location.pathname);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [rate, setRate] = useState(null);
  const [rateInput, setRateInput] = useState("");
  const [rateUpdatedAt, setRateUpdatedAt] = useState(null);
  const [rateSaving, setRateSaving] = useState(false);
  const [rateMessage, setRateMessage] = useState("");
  const [reviewName, setReviewName] = useState("");
  const [reviewEmail, setReviewEmail] = useState("");
  const [reviewComment, setReviewComment] = useState("");
  const [reviewRating, setReviewRating] = useState(0);
  const [reviewSending, setReviewSending] = useState(false);
  const [reviewNotice, setReviewNotice] = useState("");
  const [reviewError, setReviewError] = useState("");
  const [customerReviews, setCustomerReviews] = useState([]);
  const [adminReviews, setAdminReviews] = useState([]);
  const [adminReviewsError, setAdminReviewsError] = useState("");
  const [selectedReviewIds, setSelectedReviewIds] = useState([]);
  const [reviewDeleting, setReviewDeleting] = useState(false);
  const [reviewDeleteNotice, setReviewDeleteNotice] = useState("");
  const [accountDeletionEvents, setAccountDeletionEvents] = useState([]);
  const [accountDeletionError, setAccountDeletionError] = useState("");
  const [accountDeletionFilter, setAccountDeletionFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [favoriteIds, setFavoriteIds] = useState(() => {
    try { return JSON.parse(window.localStorage.getItem("elmasom-favorites") || "[]").filter(id => typeof id === "string"); }
    catch { return []; }
  });
  const [showFavorites, setShowFavorites] = useState(false);
  const [recentProductIds, setRecentProductIds] = useState(() => {
    try { return JSON.parse(window.localStorage.getItem("elmasom-recent-products") || "[]").filter(id => typeof id === "string").slice(0, 8); }
    catch { return []; }
  });
  const [cart, setCart] = useState([]);
  const [selectedOptions, setSelectedOptions] = useState({});
  const [bagOpen, setBagOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [quickViewImage, setQuickViewImage] = useState(0);
  const [error, setError] = useState("");
  const [categoryError, setCategoryError] = useState("");
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [checkoutError, setCheckoutError] = useState("");
  const [checkoutForm, setCheckoutForm] = useState(initialForm);
  const [couponCode, setCouponCode] = useState("");
  const [couponPreview, setCouponPreview] = useState(null);
  const [couponChecking, setCouponChecking] = useState(false);
  const [couponMessage, setCouponMessage] = useState("");
  const [restockEmail, setRestockEmail] = useState("");
  const [restockSubmitting, setRestockSubmitting] = useState(false);
  const [restockMessage, setRestockMessage] = useState("");
  const [requestId, setRequestId] = useState(null);
  const [orderResult, setOrderResult] = useState(null);
  const [postOrderChoice, setPostOrderChoice] = useState(true);
  const [receiptFile, setReceiptFile] = useState(null);
  const [receiptUploading, setReceiptUploading] = useState(false);
  const [receiptMessage, setReceiptMessage] = useState("");
  const [receiptNote, setReceiptNote] = useState("");
  const [adminReceipts, setAdminReceipts] = useState({});
  const [newReceiptCount, setNewReceiptCount] = useState(0);
  const [trackingNumber, setTrackingNumber] = useState("");
  const [trackingPhone, setTrackingPhone] = useState("");
  const [trackingResult, setTrackingResult] = useState(null);
  const [trackingError, setTrackingError] = useState("");
  const [trackingLoading, setTrackingLoading] = useState(false);
  const [adminActivity, setAdminActivity] = useState([]);
  const [supportOpen, setSupportOpen] = useState(false);
  const [supportInfo, setSupportInfo] = useState("");
  const [supportName, setSupportName] = useState("");
  const [supportPhone, setSupportPhone] = useState("");
  const [supportDraft, setSupportDraft] = useState("");
  const [supportFile, setSupportFile] = useState(null);
  const [supportRecording, setSupportRecording] = useState(false);
  const supportRecorderRef = useRef(null);
  const supportChunksRef = useRef([]);
  const [supportConversation, setSupportConversation] = useState(null);
  const [supportToken, setSupportToken] = useState("");
  const [supportMessages, setSupportMessages] = useState([]);
  const [supportSending, setSupportSending] = useState(false);
  const [adminSupportList, setAdminSupportList] = useState([]);
  const [adminSupportSelected, setAdminSupportSelected] = useState(null);
  const [adminSupportError, setAdminSupportError] = useState("");
  const [supportLoadError, setSupportLoadError] = useState("");
  const [adminSupportMessages, setAdminSupportMessages] = useState([]);
  const [adminSupportDraft, setAdminSupportDraft] = useState("");
  const [adminSupportSending, setAdminSupportSending] = useState(false);
  const [adminSupportDeleting, setAdminSupportDeleting] = useState(null);

  const [accountOpen, setAccountOpen] = useState(false);
  const [accountUser, setAccountUser] = useState(null);
  const favoritesSyncUserRef = useRef(null);
  const [favoritesSyncLoading, setFavoritesSyncLoading] = useState(false);
  const [favoritesSyncError, setFavoritesSyncError] = useState("");
  const [accountMode, setAccountMode] = useState("login");
  const [accountName, setAccountName] = useState("");
  const [accountEmail, setAccountEmail] = useState("");
  const [accountPassword, setAccountPassword] = useState("");
  const [accountLoading, setAccountLoading] = useState(false);
  const [accountError, setAccountError] = useState("");
  const [accountNotice, setAccountNotice] = useState("");
  const [accountNeedsConfirmation, setAccountNeedsConfirmation] = useState(false);
  const [customerOrders, setCustomerOrders] = useState([]);
  const [customerOrderItems, setCustomerOrderItems] = useState({});
  const [accountOrdersLoading, setAccountOrdersLoading] = useState(false);

  const [adminOpen, setAdminOpen] = useState(false);
  const [adminEmail, setAdminEmail] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [adminUser, setAdminUser] = useState(null);
  const [adminLoading, setAdminLoading] = useState(false);
  const [adminError, setAdminError] = useState("");
  const [adminAllowed, setAdminAllowed] = useState(false);
  const [adminOrders, setAdminOrders] = useState([]);
  const [adminItems, setAdminItems] = useState({});
  const [adminFees, setAdminFees] = useState({});
  const [adminPayments, setAdminPayments] = useState({});
  const [adminStatusFilter, setAdminStatusFilter] = useState("all");
  const [adminUpdating, setAdminUpdating] = useState(null);
  const [showProductsAdmin, setShowProductsAdmin] = useState(false);
  const [adminProducts, setAdminProducts] = useState([]);
  const [productSaving, setProductSaving] = useState(false);
  const [editingProductId, setEditingProductId] = useState(null);
  const [productImageFiles, setProductImageFiles] = useState([]);
  const [productColorImageFiles, setProductColorImageFiles] = useState({});
  const emptyProductForm = { name: "", description: "", name_en: "", description_en: "", price_usd: "", stock: "0", category_id: "", sizes: "", colors: "", is_active: true };
  const [productForm, setProductForm] = useState(emptyProductForm);
  const [adminCoupons, setAdminCoupons] = useState([]);
  const [couponForm, setCouponForm] = useState({ code: "", discount_type: "percent", discount_value: "10", min_subtotal_usd: "0", max_discount_usd: "", usage_limit: "", expires_at: "" });
  const [couponSaving, setCouponSaving] = useState(false);
  const [adminRestockSubscriptions, setAdminRestockSubscriptions] = useState([]);
  const [restockAdminLoading, setRestockAdminLoading] = useState(false);

  const t = copy[lang];
  const rtl = lang === "ar";
  const currentHero = heroSlides[heroIndex];

  // Progressive reveal effects are presentation-only: no store state or business logic changes.
  useEffect(() => {
    const root = document.querySelector(".app");
    if (!root) return undefined;
    const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    const targets = root.querySelectorAll(
      ".hero-banner-copy, .hero-model, .hero-background-image, .benefits-strip > div, .about-promo, .section-head, .product, .category-card, .tracking-section, .policies-section, .story, .contact, .footer-links, main > section:not(.hero-banner):not(.store-grid)"
    );
    if (reduceMotion || !("IntersectionObserver" in window)) {
      targets.forEach(node => node.classList.add("elmasom-motion-visible"));
      return undefined;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("elmasom-motion-visible");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -42px 0px" });
    targets.forEach((node, index) => {
      node.classList.add("elmasom-motion-reveal");
      if (node.classList.contains("product")) {
        node.style.setProperty("--elmasom-reveal-delay", `${Math.min(index % 6, 5) * 55}ms`);
      }
      observer.observe(node);
    });
    return () => observer.disconnect();
  }, [products.length, loading, routePath]);
  useEffect(() => {
    try { window.localStorage.setItem("elmasom-language", lang); } catch { /* storage may be unavailable */ }
    document.documentElement.lang = lang;
    document.documentElement.dir = rtl ? "rtl" : "ltr";

    const title = rtl
      ? "المعصوم | متجر إلكتروني في جنوب السودان"
      : "Elmasom | Online Store in South Sudan";
    const description = rtl
      ? "تسوق الملابس والأحذية والإكسسوارات من متجر المعصوم في جوبا، جنوب السودان، مع تجربة سهلة وآمنة وخيارات دفع وتوصيل مناسبة."
      : "Shop clothing, shoes and accessories at Elmasom, a South Sudan online store based in Juba, with convenient ordering, payment and delivery options.";

    document.title = title;
    const updateMeta = (selector, value) => {
      const element = document.querySelector(selector);
      if (element) element.setAttribute("content", value);
    };
    updateMeta('meta[name="description"]', description);
    updateMeta('meta[property="og:title"]', title);
    updateMeta('meta[property="og:description"]', description);
    updateMeta('meta[property="og:locale"]', rtl ? "ar_SD" : "en_US");
    updateMeta('meta[name="twitter:title"]', title);
    updateMeta('meta[name="twitter:description"]', description);
  }, [lang, rtl]);

  const sizeTranslations = {
    xs: "صغير جداً", "extra small": "صغير جداً",
    s: "صغير", small: "صغير",
    m: "متوسط", medium: "متوسط",
    l: "كبير", large: "كبير",
    xl: "كبير جداً", "extra large": "كبير جداً",
    xxl: "كبير جداً جداً", "2xl": "كبير جداً جداً",
    xxxl: "كبير جداً جداً جداً", "3xl": "كبير جداً جداً جداً",
    "one size": "مقاس موحد", "free size": "مقاس موحد", "universal size": "مقاس موحد",
    "100 ml": "100 مل", "set of 4 pieces": "طقم 4 قطع"
  };
  const reverseColorTranslations = Object.fromEntries(
    Object.entries(colorTranslations).map(([english, arabic]) => [arabic.toLowerCase(), english])
  );
  const reverseSizeTranslations = Object.fromEntries([
    ...Object.entries(sizeTranslations).map(([english, arabic]) => [arabic.toLowerCase(), english]),
    ["قياس موحد", "one size"]
  ]);
  const extraColorTranslations = {
    "black bottle": "عبوة سوداء",
    "pink bottle": "عبوة وردية",
    transparent: "شفاف"
  };
  const reverseExtraColorTranslations = Object.fromEntries(
    Object.entries(extraColorTranslations).map(([english, arabic]) => [arabic.toLowerCase(), english])
  );

  function getColorLabel(value) {
    if (!value) return "";
    const raw = String(value).trim();
    const normalized = raw.toLowerCase();
    return rtl
      ? (colorTranslations[normalized] || extraColorTranslations[normalized] || raw)
      : (reverseColorTranslations[normalized] || reverseExtraColorTranslations[normalized] || raw);
  }

  function getSizeLabel(value) {
    if (!value) return "";
    const raw = String(value).trim();
    const normalized = raw.toLowerCase();
    return rtl
      ? (sizeTranslations[normalized] || raw)
      : (reverseSizeTranslations[normalized] || raw);
  }
  useEffect(() => {
    if (heroPaused) return undefined;
    const timer = window.setInterval(() => {
      setHeroIndex(index => (index + 1) % heroSlides.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [heroPaused]);
  const changeHero = direction => {
    setHeroIndex(index => (index + direction + heroSlides.length) % heroSlides.length);
  };

  const currentStatusLabels = rtl ? statusLabels : statusLabelsEn;
  const currentPaymentLabels = rtl ? paymentLabels : paymentLabelsEn;

  const adminText = {
    login: rtl ? "دخول المدير" : "Admin login",
    dashboard: rtl ? "لوحة الإدارة" : "Admin dashboard",
    email: rtl ? "البريد الإلكتروني" : "Email",
    password: rtl ? "كلمة المرور" : "Password",
    signIn: rtl ? "تسجيل الدخول" : "Sign in",
    logout: rtl ? "تسجيل الخروج" : "Log out",
    refresh: rtl ? "تحديث الطلبات" : "Refresh orders",
    fee: rtl ? "رسوم التوصيل بالدولار" : "Delivery fee in USD",
    saveFee: rtl ? "حفظ الرسوم والإجمالي" : "Save fee and total",    status: rtl ? "حالة الطلب" : "Order status",    payment: rtl ? "حالة الدفع" : "Payment status",
    markPaid: rtl ? "تأكيد استلام الدفع" : "Confirm payment received",
    cancelOrder: rtl ? "إلغاء الطلب الآن" : "Cancel order now",
    deleteCancelled: rtl ? "حذف الطلب نهائياً" : "Delete order permanently",
    confirmDelete: rtl ? "هل أنت متأكد من حذف هذا الطلب نهائياً؟ لا يمكن التراجع." : "Permanently delete this order? This cannot be undone.",
    deleted: rtl ? "تم حذف الطلب نهائياً." : "Order permanently deleted.",
    cancelledNotice: rtl ? "هذا الطلب ملغي ولا يمكن إعادة تفعيله." : "This order is cancelled and cannot be reactivated.",
    paidCancelNotice: rtl ? "لا يمكن إلغاء طلب مدفوع قبل معالجة استرداد المبلغ." : "A paid order cannot be cancelled before its refund is handled.",
    noOrders: rtl ? "لا توجد طلبات." : "No orders found.",
    customer: rtl ? "بيانات العميل" : "Customer",
    address: rtl ? "عنوان التوصيل" : "Delivery address",
    items: rtl ? "المنتجات" : "Items",
    subtotal: rtl ? "مجموع المنتجات" : "Products subtotal",
    total: rtl ? "الإجمالي النهائي" : "Final total",
    deliveryPending: rtl ? "لم تحدد رسوم التوصيل بعد" : "Delivery fee not set",
    filter: rtl ? "تصفية الطلبات" : "Filter orders",
    all: rtl ? "كل الطلبات" : "All orders",
    confirmCancel: rtl ? "هل تريد إلغاء هذا الطلب؟ ستتم إعادة المخزون تلقائياً." : "Cancel this order? Stock will be restored automatically.",
    confirmPaid: rtl ? "هل تحققت بنفسك من وصول المبلغ؟" : "Have you personally verified that the payment arrived?",
    feeRequired: rtl ? "أدخل رسوم توصيل صحيحة." : "Enter a valid delivery fee.",
    paymentMissing: rtl ? "لم يتم العثور على سجل دفع لهذا الطلب." : "No payment record found for this order.",
    adminOnly: rtl ? "هذا الحساب ليس لديه صلاحية المدير." : "This account is not an administrator.",
    cancelledStage: rtl ? "لا يمكن إلغاء الطلب في هذه المرحلة." : "This order cannot be cancelled at this stage."
  };

  function getCategoryName(category) {
    if (!category) return "";
    return rtl ? category.name : (category.name_en || categoryTranslations[category.slug] || category.name);
  }

  function getProductName(product) {
    if (!product) return "";
    return rtl ? (product.name || product.name_en || "") : (product.name_en || product.name || "");
  }

  function getProductDescription(product) {
    if (!product) return "";
    return rtl ? (product.description || product.description_en || "") : (product.description_en || product.description || "");
  }

  function money(usd) {
    const amount = Number(usd) || 0;
    if (currency === "SSP") {
      if (!rate) return t.rateMissing;
      return "SSP " + (amount * rate).toLocaleString(undefined, { maximumFractionDigits: 0 });
    }
    return "$" + amount.toFixed(2);
  }

  function getProductImages(product, color) {
    const colorImages = product?.color_images && typeof product.color_images === "object" ? product.color_images : {};
    const selected = color ? colorImages[color] : null;
    const normalizeGallery = value => {
      if (Array.isArray(value)) return value.filter(item => typeof item === "string" && /^https?:\/\//i.test(item));
      if (typeof value === "string" && /^https?:\/\//i.test(value)) return [value];
      return [];
    };
    const selectedGallery = normalizeGallery(selected);
    if (selectedGallery.length) return selectedGallery;
    return normalizeGallery(product?.image_urls);
  }

  useEffect(() => {
    let alive = true;

    async function load() {
      if (!supabase) {
        setLoading(false);
        setError("setup");
        return;
      }

      try {
        const [p, r, c] = await Promise.all([
          supabase.from("products")
            .select("id,name,description,name_en,description_en,price_usd,stock,image_urls,color_images,sizes,colors,category_id")
            .eq("is_active", true)
            .order("created_at", { ascending: false }),
          supabase.from("exchange_rates")
            .select("usd_to_ssp,updated_at")
            .eq("is_active", true)
            .order("updated_at", { ascending: false })
            .limit(1)
            .maybeSingle(),
          supabase.from("categories")
            .select("id,name,name_en,slug,image_url")
            .eq("is_active", true)
            .order("sort_order", { ascending: true })
        ]);

        if (!alive) return;
        if (p.error) setError(p.error.message);
        else setProducts(p.data || []);

        if (r.error) console.error("Exchange rate:", r.error.message);
        else if (r.data) {
          setRate(Number(r.data.usd_to_ssp));
          setRateInput(String(r.data.usd_to_ssp));
          setRateUpdatedAt(r.data.updated_at || null);
        }

        if (c.error) {
          setCategoryError(c.error.message);
          setCategories([]);
        } else {
          setCategories(c.data || []);
        }
      } catch (err) {
        if (alive) setError(err.message || "Loading failed");
      } finally {
        if (alive) setLoading(false);
      }
    }

    load();
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    if (!supabase) return undefined;
    let alive = true;
    const initialAuthHash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    const signupConfirmationPending = initialAuthHash.get("type") === "signup" || initialAuthHash.get("type") === "email";
    const authCallbackError = initialAuthHash.get("error_description");

    if (authCallbackError) {
      setAccountOpen(true);
      setAccountError(decodeURIComponent(authCallbackError.replace(/\+/g, " ")));
      setAccountNeedsConfirmation(true);
      window.history.replaceState({}, document.title, window.location.pathname + window.location.search);
    }

    async function syncAdminSession(session) {
      if (!session?.user) {
        if (!alive) return;
        try {
          const guestIds = JSON.parse(window.localStorage.getItem("elmasom-favorites") || "[]")
            .filter(id => typeof id === "string");
          setFavoriteIds(guestIds);
        } catch { setFavoriteIds([]); }
        setAccountUser(null);
        setCustomerOrders([]);
        setCustomerOrderItems({});
        setAdminUser(null);
        setAdminAllowed(false);
        setAdminOrders([]);
        setAdminItems({});
        setAdminPayments({});
        setAdminFees({});
        return;
      }

      setAccountUser(session.user);
      setCheckoutForm(current => ({
        ...current,
        customer_name: current.customer_name || session.user.user_metadata?.full_name || "",
        customer_email: current.customer_email || session.user.email || ""
      }));
      try {
        const { data: allowed, error: roleError } = await supabase.rpc("is_admin");
        if (roleError) throw roleError;
        if (!alive) return;

        if (allowed === true) {
          setAdminUser(session.user);
          setAdminAllowed(true);
          await loadAdminOrders(true);
        } else {
          setAdminUser(null);
          setAdminAllowed(false);
          setAdminOrders([]);
          setAdminItems({});
          setAdminPayments({});
          setAdminFees({});
        }
      } catch (err) {
        if (!alive) return;
        setAdminUser(null);
        setAdminAllowed(false);
        setAdminOrders([]);
        setAdminItems({});
        setAdminPayments({});
        setAdminFees({});
        setAdminError(err.message || "Could not verify administrator session");
      }
    }

    supabase.auth.getSession().then(({ data, error: sessionError }) => {
      if (sessionError) {
        if (alive) setAdminError(sessionError.message);
        return;
      }
      syncAdminSession(data.session);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      Promise.resolve().then(() => syncAdminSession(session));
      if (signupConfirmationPending && (event === "SIGNED_IN" || event === "INITIAL_SESSION") && session?.user) {
        setAccountOpen(true);
        setAccountMode("login");
        setAccountEmail(session.user.email || "");
        setAccountPassword("");
        setAccountNeedsConfirmation(false);
        setAccountError("");
        setAccountNotice(rtl
          ? "تم تأكيد بريدك الإلكتروني بنجاح. حسابك جاهز الآن ويمكنك تسجيل الدخول ومتابعة طلباتك."
          : "Your email has been confirmed. Your account is ready; sign in to track your orders.");
        window.history.replaceState({}, document.title, window.location.pathname + window.location.search);
      }
    });

    return () => {
      alive = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    try {
      const saved = JSON.parse(window.localStorage.getItem("elmasom-support-session") || "null");
      if (saved?.conversation_id && saved?.client_token) { setSupportConversation(saved.conversation_id); setSupportToken(saved.client_token); }
    } catch {}
  }, []);

  useEffect(() => {
    if (!supportConversation || !supportToken || !supabase) return undefined;
    let active = true;
    const load = async () => {
      const { data, error } = await supabase.rpc("support_get_messages", {
        p_conversation_id: supportConversation, p_client_token: supportToken
      });
      if (!active) return;
      if (error) {
        const stale = /غير مصرح|تعذر التحقق|المحادثة غير موجودة|conversation.*(not found|does not exist)|invalid.*conversation/i.test(error.message || "");
        if (stale) {
          setSupportConversation(null);
          setSupportToken("");
          setSupportMessages([]);
          setSupportLoadError(rtl ? "انتهت المحادثة السابقة. أرسل رسالة جديدة لبدء محادثة آمنة." : "Your previous chat is no longer available. Send a message to start a new secure chat.");
          try { window.localStorage.removeItem("elmasom-support-session"); } catch {}
        } else {
          setSupportLoadError(error.message || (rtl ? "تعذر تحميل المحادثة" : "Unable to load conversation"));
        }
      } else {
        setSupportLoadError("");
        setSupportMessages(await decorateSupportMessages(Array.isArray(data) ? data : []));
      }
    };
    load();
    const timer = window.setInterval(load, 5000);
    return () => { active = false; window.clearInterval(timer); };
  }, [supportConversation, supportToken, rtl]);

  useEffect(() => {
    if (!supabase || !adminAllowed) return undefined;
    let active = true;
    const load = async () => {
      const { data, error } = await supabase.rpc("support_admin_list");
      if (!active) return;
      if (error) {
        const authExpired = error.code === "42501" || error.status === 401 || /permission denied|jwt|not authenticated/i.test(error.message || "");
        if (authExpired) {
          setAdminAllowed(false);
          setAdminUser(null);
          setAdminSupportList([]);
          setAdminSupportSelected(null);
          setAdminError(rtl ? "انتهت جلسة الإدارة. سجّل الدخول مرة أخرى لفتح صندوق الدعم." : "Your admin session expired. Please sign in again to open the support inbox.");
        } else {
          setAdminSupportError(error.message || "تعذر تحميل صندوق الدعم");
        }
        return;
      }
      const chats = Array.isArray(data) ? data : [];
      setAdminSupportError("");
      setAdminSupportList(chats);
      setAdminSupportSelected(current => chats.some(chat => chat.id === current) ? current : (chats[0]?.id || null));
    };
    load();
    const timer = window.setInterval(load, 5000);
    return () => { active = false; window.clearInterval(timer); };
  }, [adminAllowed]);

  useEffect(() => {
    if (!adminAllowed || !adminSupportSelected || !supabase) return undefined;
    let active = true;
    const load = async () => {
      const { data, error } = await supabase.rpc("support_get_messages", { p_conversation_id: adminSupportSelected, p_client_token: null });
      if (!active) return;
      if (error) {
        const authExpired = error.code === "42501" || error.status === 401 || /permission denied|jwt|not authenticated/i.test(error.message || "");
        if (authExpired) {
          setAdminAllowed(false);
          setAdminUser(null);
          setAdminSupportList([]);
          setAdminSupportSelected(null);
          setAdminError(rtl ? "انتهت جلسة الإدارة. سجّل الدخول مرة أخرى لفتح صندوق الدعم." : "Your admin session expired. Please sign in again to open the support inbox.");
        } else {
          setAdminSupportError(error.message || "تعذر تحميل رسائل المحادثة");
        }
        return;
      }
      setAdminSupportError("");
      setAdminSupportMessages(await decorateSupportMessages(Array.isArray(data) ? data : []));
    };
    load();
    const timer = window.setInterval(load, 3000);
    return () => { active = false; window.clearInterval(timer); };
  }, [adminAllowed, adminSupportSelected]);

  useEffect(() => {
    if (!supabase) return undefined;
    let active = true;
    const load = async () => {
      const { data, error } = await supabase.rpc("get_public_customer_reviews");
      if (active && !error) setCustomerReviews(Array.isArray(data) ? data : []);
    };
    load();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!adminAllowed || !supabase) return undefined;
    loadAccountDeletionEvents();
    return undefined;
  }, [adminAllowed]);

  useEffect(() => {
    if (!adminAllowed || !supabase) return undefined;
    let active = true;
    const load = async () => {
      const { data, error } = await supabase.from("customer_reviews").select("id,name,email,rating,comment,created_at").order("created_at", { ascending: false }).limit(100);
      if (!active) return;
      if (error) setAdminReviewsError(error.message || (rtl ? "تعذر تحميل التقييمات." : "Could not load reviews."));
      else { setAdminReviewsError(""); setAdminReviews(data || []); }
    };
    load();
    return () => { active = false; };
  }, [adminAllowed, rtl]);

  useEffect(() => {
    if (!supabase || !adminAllowed) return undefined;
    const channel = supabase.channel("admin-payment-receipts")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "payment_receipts" }, () => {
        setNewReceiptCount(count => count + 1);
        loadAdminOrders(true);
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [adminAllowed]);

  useEffect(() => {
    try {
      if (accountUser?.id) {
        if (favoritesSyncUserRef.current === accountUser.id) {
          window.localStorage.setItem(`elmasom-favorites-${accountUser.id}`, JSON.stringify(favoriteIds));
        }
      } else {
        window.localStorage.setItem("elmasom-favorites", JSON.stringify(favoriteIds));
      }
    } catch {}
  }, [favoriteIds, accountUser?.id]);

  useEffect(() => {
    let active = true;
    favoritesSyncUserRef.current = null;

    if (!accountUser?.id || !supabase) {
      setFavoritesSyncLoading(false);
      if (!accountUser) {
        try {
          const guestIds = JSON.parse(window.localStorage.getItem("elmasom-favorites") || "[]")
            .filter(id => typeof id === "string");
          setFavoriteIds(guestIds);
        } catch {}
      }
      return () => { active = false; };
    }

    async function syncFavorites() {
      setFavoritesSyncLoading(true);
      setFavoritesSyncError("");
      try {
        const { data, error } = await supabase
          .from("customer_favorites")
          .select("product_id")
          .eq("user_id", accountUser.id);
        if (error) throw error;

        let guestIds = [];
        let accountLocalIds = [];
        try {
          guestIds = JSON.parse(window.localStorage.getItem("elmasom-favorites") || "[]")
            .filter(id => typeof id === "string");
          accountLocalIds = JSON.parse(window.localStorage.getItem(`elmasom-favorites-${accountUser.id}`) || "[]")
            .filter(id => typeof id === "string");
        } catch {}

        const cloudIds = (data || []).map(row => row.product_id).filter(Boolean);
        const mergedIds = [...new Set([...cloudIds, ...accountLocalIds, ...guestIds])];

        if (guestIds.length || accountLocalIds.length) {
          const { error: saveError } = await supabase
            .from("customer_favorites")
            .upsert(mergedIds.map(product_id => ({ user_id: accountUser.id, product_id })), {
              onConflict: "user_id,product_id",
              ignoreDuplicates: true
            });
          if (saveError) throw saveError;
        }

        if (!active) return;
        setFavoriteIds(mergedIds);
        window.localStorage.setItem(`elmasom-favorites-${accountUser.id}`, JSON.stringify(mergedIds));
        window.localStorage.setItem("elmasom-favorites", "[]");
        favoritesSyncUserRef.current = accountUser.id;
      } catch (err) {
        if (active) setFavoritesSyncError(err.message || (rtl ? "تعذرت مزامنة المفضلة." : "Could not sync your favorites."));
      } finally {
        if (active) setFavoritesSyncLoading(false);
      }
    }

    syncFavorites();
    return () => { active = false; };
  }, [accountUser?.id]);

  useEffect(() => {
    try { window.localStorage.setItem("elmasom-recent-products", JSON.stringify(recentProductIds)); } catch {}
  }, [recentProductIds]);

  async function toggleFavorite(productId) {
    const alreadySaved = favoriteIds.includes(productId);
    if (accountUser?.id && favoritesSyncUserRef.current !== accountUser.id) {
      setFavoritesSyncError(rtl ? "انتظر اكتمال مزامنة المفضلة ثم حاول مرة أخرى." : "Please wait for favorites to finish syncing, then try again.");
      return;
    }
    if (accountUser?.id && supabase && favoritesSyncUserRef.current === accountUser.id) {
      try {
        const result = alreadySaved
          ? await supabase.from("customer_favorites").delete().eq("user_id", accountUser.id).eq("product_id", productId)
          : await supabase.from("customer_favorites").upsert(
              { user_id: accountUser.id, product_id: productId },
              { onConflict: "user_id,product_id", ignoreDuplicates: true }
            );
        if (result.error) throw result.error;
      } catch (err) {
        setFavoritesSyncError(err.message || (rtl ? "تعذر تحديث المفضلة." : "Could not update favorites."));
        return;
      }
    }
    setFavoriteIds(current => alreadySaved
      ? current.filter(id => id !== productId)
      : [...current, productId]);
  }

  function markProductViewed(productId) {
    setRecentProductIds(current => [productId, ...current.filter(id => id !== productId)].slice(0, 8));
  }

  const productRouteMatch = routePath.match(/^\/product\/[^/]+\/([0-9a-f-]{36})\/?$/i);
  const routeProductId = productRouteMatch?.[1] || null;
  const routeProduct = routeProductId ? products.find(product => String(product.id) === routeProductId) || null : null;

  function openProduct(product) {
    if (!product) return;
    const nextPath = productPath(product);
    if (window.location.pathname !== nextPath) window.history.pushState({ productId: product.id }, "", nextPath);
    setRoutePath(nextPath);
    setQuickViewProduct(product);
    setQuickViewImage(0);
    markProductViewed(product.id);
    trackGA4("view_item", {
      currency: "USD",
      value: Number(product.price_usd) || 0,
      items: [{
        item_id: String(product.id),
        item_name: String(product.name_en || product.name || product.id),
        price: Number(product.price_usd) || 0,
        quantity: 1,
        ...(product.category_id ? { item_category: String(product.category_id) } : {})
      }]
    });
  }

  function closeProduct() {
    if (routePath.startsWith("/product/")) {
      window.history.pushState({}, "", "/");
      setRoutePath("/");
    }
    setQuickViewProduct(null);
  }

  useEffect(() => {
    const onPopState = () => setRoutePath(window.location.pathname);
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useEffect(() => {
    if (!routeProductId) { setQuickViewProduct(null); return; }
    if (loading) return;
    if (!routeProduct) {
      window.history.replaceState({}, "", "/");
      setRoutePath("/");
      setQuickViewProduct(null);
      return;
    }
    setQuickViewProduct(routeProduct);
    setQuickViewImage(0);
    markProductViewed(routeProduct.id);
  }, [routeProductId, routeProduct, loading]);

  useEffect(() => {
    if (routeProductId && loading) return;

    const ensureMeta = (selector, tag, attributes) => {
      let element = document.querySelector(selector);
      if (!element) {
        element = document.createElement(tag);
        Object.entries(attributes).forEach(([key, value]) => element.setAttribute(key, value));
        document.head.appendChild(element);
      }
      return element;
    };
    const setMeta = (selector, tag, attributes, value) => {
      ensureMeta(selector, tag, attributes).setAttribute("content", value);
    };
    const canonical = ensureMeta('link[rel="canonical"]', "link", { rel: "canonical" });
    const schemaId = "elmasom-product-jsonld";

    if (!routeProduct) {
      const homeTitle = rtl ? "المعصوم | متجر إلكتروني في جنوب السودان" : "Elmasom | Online Store in South Sudan";
      const homeDescription = rtl
        ? "تسوق الملابس والأحذية والإكسسوارات من متجر المعصوم في جوبا، جنوب السودان، مع تجربة سهلة وآمنة وخيارات دفع وتوصيل مناسبة."
        : "Shop clothing, shoes and accessories at Elmasom, a South Sudan online store based in Juba, with convenient ordering, payment and delivery options.";
      document.title = homeTitle;
      canonical.href = "https://elmasom.vercel.app/";
      setMeta('meta[name="description"]', "meta", { name: "description" }, homeDescription);
      setMeta('meta[property="og:type"]', "meta", { property: "og:type" }, "website");
      setMeta('meta[property="og:title"]', "meta", { property: "og:title" }, homeTitle);
      setMeta('meta[property="og:description"]', "meta", { property: "og:description" }, homeDescription);
      setMeta('meta[property="og:url"]', "meta", { property: "og:url" }, "https://elmasom.vercel.app/");
      setMeta('meta[name="twitter:title"]', "meta", { name: "twitter:title" }, homeTitle);
      setMeta('meta[name="twitter:description"]', "meta", { name: "twitter:description" }, homeDescription);
      document.getElementById(schemaId)?.remove();
      return;
    }

    const name = rtl ? (routeProduct.name || routeProduct.name_en || "") : (routeProduct.name_en || routeProduct.name || "");
    const description = rtl
      ? (routeProduct.description || routeProduct.description_en || `اكتشف ${name} من متجر المعصوم في جوبا، جنوب السودان.`)
      : (routeProduct.description_en || routeProduct.description || `Discover ${name} at Elmasom Store in Juba, South Sudan.`);
    const title = `${name} | Elmasom Store`;
    const image = (Array.isArray(routeProduct.image_urls) ? routeProduct.image_urls[0] : "") || "https://elmasom.vercel.app/favicon.svg";
    const url = `https://elmasom.vercel.app${productPath(routeProduct)}`;
    document.title = title;
    canonical.href = url;
    setMeta('meta[name="description"]', "meta", { name: "description" }, description.slice(0, 300));
    setMeta('meta[property="og:type"]', "meta", { property: "og:type" }, "product");
    setMeta('meta[property="og:title"]', "meta", { property: "og:title" }, title);
    setMeta('meta[property="og:description"]', "meta", { property: "og:description" }, description.slice(0, 300));
    setMeta('meta[property="og:url"]', "meta", { property: "og:url" }, url);
    setMeta('meta[property="og:image"]', "meta", { property: "og:image" }, image);
    setMeta('meta[name="twitter:card"]', "meta", { name: "twitter:card" }, "summary_large_image");
    setMeta('meta[name="twitter:title"]', "meta", { name: "twitter:title" }, title);
    setMeta('meta[name="twitter:description"]', "meta", { name: "twitter:description" }, description.slice(0, 300));
    setMeta('meta[name="twitter:image"]', "meta", { name: "twitter:image" }, image);

    let schema = document.getElementById(schemaId);
    if (!schema) {
      schema = document.createElement("script");
      schema.id = schemaId;
      schema.type = "application/ld+json";
      document.head.appendChild(schema);
    }
    schema.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "Product",
      name,
      description,
      image: (Array.isArray(routeProduct.image_urls) ? routeProduct.image_urls : []).filter(Boolean),
      sku: String(routeProduct.id),
      offers: {
        "@type": "Offer",
        url,
        priceCurrency: "USD",
        price: Number(routeProduct.price_usd).toFixed(2),
        availability: Number(routeProduct.stock) > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
        itemCondition: "https://schema.org/NewCondition",
        seller: { "@type": "Organization", name: "Elmasom Store" }
      }
    });
  }, [routeProduct, routeProductId, loading, rtl]);

  const recentProducts = recentProductIds
    .map(id => products.find(product => product.id === id))
    .filter(Boolean);
  const favoriteProducts = favoriteIds
    .map(id => products.find(product => product.id === id))
    .filter(Boolean);

  const filtered = useMemo(() => {
    const searchText = query.trim().toLocaleLowerCase(lang === "ar" ? "ar" : "en");
    return products.filter(product => {
      const matchesSearch = `${getProductName(product)} ${getProductDescription(product)} ${product.name || ""} ${product.name_en || ""}`.toLocaleLowerCase(lang === "ar" ? "ar" : "en").includes(searchText);
      const matchesCategory = selectedCategory === "all" || product.category_id === selectedCategory;
      const matchesFavorite = !showFavorites || favoriteIds.includes(product.id);
      return matchesSearch && matchesCategory && matchesFavorite;
    });
  }, [products, query, selectedCategory, lang, showFavorites, favoriteIds]);

  const totalUsd = cart.reduce((sum, item) => sum + Number(item.price_usd) * item.qty, 0);
  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);

  function add(product) {
    if (Number(product.stock) <= 0) return;

    const options = selectedOptions[product.id] || {};
    const colors = product.colors || [];
    const sizes = product.sizes || [];

    if (colors.length && !options.color) {
      alert(rtl ? "يرجى اختيار اللون أولاً" : "Please select a color first");
      return;
    }

    if (sizes.length && !options.size) {
      alert(rtl ? "يرجى اختيار المقاس أولاً" : "Please select a size first");
      return;
    }

    const selectedColor = options.color || "";
    const selectedSize = options.size || "";
    const cartId = `${product.id}-${selectedColor}-${selectedSize}`;

    const totalInCart = cart
      .filter(item => item.id === product.id)
      .reduce((sum, item) => sum + item.qty, 0);

    if (totalInCart >= Number(product.stock)) {
      alert(rtl ? "وصلت إلى الحد الأقصى للمخزون المتاح" : "Maximum available stock reached");
      return;
    }

    setCart(old => {
      const found = old.find(item => item.cartId === cartId);
      if (found) {
        return old.map(item =>
          item.cartId === cartId ? { ...item, qty: item.qty + 1 } : item
        );
      }
      return [...old, {
        ...product,
        cartId,
        selectedColor,
        selectedSize,
        qty: 1
      }];
    });

    trackGA4("add_to_cart", {
      currency: "USD",
      value: Number(product.price_usd) || 0,
      items: [{ item_id: String(product.id), item_name: String(product.name_en || product.name || product.id), price: Number(product.price_usd) || 0, quantity: 1, ...(selectedColor ? { item_variant: selectedColor } : {}), ...(product.category_id ? { item_category: String(product.category_id) } : {}) }]
    });
    setBagOpen(true);
  }

  function changeQty(cartId, delta) {
    setCart(old => {
      const item = old.find(x => x.cartId === cartId);
      if (!item) return old;

      const otherQty = old
        .filter(x => x.id === item.id && x.cartId !== cartId)
        .reduce((sum, x) => sum + x.qty, 0);

      const maxQty = Math.max(1, Number(item.stock) - otherQty);

      return old.map(x => x.cartId === cartId
        ? { ...x, qty: delta > 0 ? Math.min(x.qty + delta, maxQty) : Math.max(1, x.qty + delta) }
        : x
      );
    });
  }

  function updateForm(field, value) {
    setCheckoutForm(old => ({ ...old, [field]: value }));
  }

  async function applyCoupon() {
    const code = couponCode.trim().toUpperCase();
    if (!code) { setCouponMessage(rtl ? "اكتب رمز الخصم أولاً." : "Enter a coupon code first."); return; }
    if (!supabase || !cart.length) return;
    setCouponChecking(true); setCouponMessage(""); setCouponPreview(null);
    try {
      const { data, error } = await supabase.rpc("validate_store_coupon", { p_code: code, p_subtotal_usd: totalUsd });
      if (error) throw error;
      if (!data?.valid) throw new Error(rtl ? "رمز الخصم غير صالح أو منتهي أو لا تنطبق شروطه على السلة." : (data?.message || "This coupon is invalid or its conditions are not met."));
      setCouponPreview({ ...data, subtotal_usd: totalUsd });
      setCouponMessage(rtl ? `تم تفعيل الخصم ${money(data.discount_usd)} بنجاح.` : `Coupon applied. You save ${money(data.discount_usd)}.`);
    } catch (err) { setCouponMessage(err.message || (rtl ? "تعذر التحقق من رمز الخصم." : "Could not validate coupon.")); }
    finally { setCouponChecking(false); }
  }
  function removeCoupon() { setCouponPreview(null); setCouponCode(""); setCouponMessage(""); }
  async function subscribeToRestock(product) {
    if (!supabase || restockSubmitting) return;
    const email = restockEmail.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) { setRestockMessage(rtl ? "أدخل بريداً إلكترونياً صحيحاً." : "Enter a valid email address."); return; }
    setRestockSubmitting(true); setRestockMessage("");
    try {
      const { data, error } = await supabase.rpc("subscribe_product_restock", { p_product_id: product.id, p_email: email });
      if (error) throw error;
      setRestockMessage(data?.available ? (rtl ? "المنتج متوفر الآن، حدّث الصفحة لمشاهدته." : "This product is available now. Refresh the page to shop.") : (rtl ? "تم تسجيل بريدك ضمن قائمة انتظار توفر المنتج." : "Your email has been added to the restock request list."));
      if (!data?.available) setRestockEmail("");
    } catch (err) { setRestockMessage(err.message || (rtl ? "تعذر تسجيل طلب التنبيه." : "Could not save your restock request.")); }
    finally { setRestockSubmitting(false); }
  }
  async function loadAdminCoupons() {
    if (!supabase || !adminAllowed) return;
    const { data, error } = await supabase.from("store_coupons").select("*").order("created_at", { ascending: false });
    if (error) setAdminError(error.message); else setAdminCoupons(data || []);
  }
  async function saveStoreCoupon(event) {
    event.preventDefault();
    if (!supabase || !adminAllowed || couponSaving) return;
    const code = couponForm.code.trim().toUpperCase();
    const value = Number(couponForm.discount_value), minimum = Number(couponForm.min_subtotal_usd || 0);
    const maxDiscount = couponForm.max_discount_usd.trim() ? Number(couponForm.max_discount_usd) : null;
    const usageLimit = couponForm.usage_limit.trim() ? Number(couponForm.usage_limit) : null;
    if (!/^[A-Z0-9_-]{3,40}$/.test(code) || !Number.isFinite(value) || value <= 0 || (couponForm.discount_type === "percent" && value > 100) || !Number.isFinite(minimum) || minimum < 0 || (maxDiscount !== null && (!Number.isFinite(maxDiscount) || maxDiscount <= 0)) || (usageLimit !== null && (!Number.isInteger(usageLimit) || usageLimit < 1))) { setAdminError(rtl ? "راجع بيانات الكوبون: الرمز والقيمة والحد الأدنى وحدود الاستخدام." : "Check the coupon code, discount, minimum and usage limit."); return; }
    setCouponSaving(true); setAdminError("");
    try {
      const payload = { code, discount_type: couponForm.discount_type, discount_value: value, min_subtotal_usd: minimum, max_discount_usd: maxDiscount, usage_limit: usageLimit, expires_at: couponForm.expires_at ? new Date(couponForm.expires_at).toISOString() : null, created_by: adminUser?.id || null };
      const { data, error } = await supabase.from("store_coupons").insert(payload).select().single();
      if (error) throw error;
      setAdminCoupons(old => [data, ...old]);
      setCouponForm({ code: "", discount_type: "percent", discount_value: "10", min_subtotal_usd: "0", max_discount_usd: "", usage_limit: "", expires_at: "" });
      setAdminError(rtl ? "تم إنشاء كود الخصم بنجاح." : "Coupon created successfully.");
    } catch (err) { setAdminError(err.message || "Could not create coupon."); }
    finally { setCouponSaving(false); }
  }
  async function toggleStoreCoupon(coupon) {
    const { data, error } = await supabase.from("store_coupons").update({ is_active: !coupon.is_active, updated_at: new Date().toISOString() }).eq("id", coupon.id).select().single();
    if (error) setAdminError(error.message); else setAdminCoupons(old => old.map(item => item.id === coupon.id ? data : item));
  }
  async function loadAdminRestockSubscriptions() {
    if (!supabase || !adminAllowed) return;
    setRestockAdminLoading(true);
    try {
      const { data, error } = await supabase.from("restock_subscriptions").select("id,product_id,customer_email,status,created_at,notified_at").eq("status", "pending").order("created_at", { ascending: false });
      if (error) throw error;
      const rows = data || [], ids = [...new Set(rows.map(row => row.product_id))];
      let names = {};
      if (ids.length) { const { data: productsData, error: productsError } = await supabase.from("products").select("id,name,name_en,stock").in("id", ids); if (productsError) throw productsError; names = Object.fromEntries((productsData || []).map(product => [product.id, product])); }
      setAdminRestockSubscriptions(rows.map(row => ({ ...row, product: names[row.product_id] || null })));
    } catch (err) { setAdminError(err.message || "Could not load restock requests."); }
    finally { setRestockAdminLoading(false); }
  }
  async function copyRestockEmails() {
    const emails = [...new Set(adminRestockSubscriptions.map(row => row.customer_email))].join("\\n");
    if (!emails) return;
    try { await navigator.clipboard.writeText(emails); setAdminError(rtl ? "تم نسخ عناوين البريد المسجلة." : "Subscriber email addresses copied."); }
    catch { setAdminError(rtl ? "تعذر نسخ العناوين من هذا المتصفح." : "Could not copy addresses in this browser."); }
  }

  function openCheckout() {
    if (!cart.length) return;
    setCheckoutError("");
    setOrderResult(null);
    trackGA4("begin_checkout", { currency: "USD", value: totalUsd, items: toGA4Items(cart) });
    setCheckoutOpen(true);
  }

  async function submitOrder(e) {
    e.preventDefault();
    setCheckoutError("");

    if (!cart.length) {
      setCheckoutError(t.cartEmpty);
      return;
    }

    const form = checkoutForm;
    const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.customer_email.trim());

    if (
      form.customer_name.trim().length < 2 ||
      form.customer_phone.trim().length < 5 ||
      !validEmail ||
      form.delivery_city.trim().length < 2 ||
      form.delivery_address.trim().length < 5
    ) {
      setCheckoutError(t.required);
      return;
    }

    if (couponPreview && couponPreview.subtotal_usd !== totalUsd) {
      setCheckoutError(rtl ? "تغيرت محتويات السلة. أعد التحقق من كود الخصم قبل إرسال الطلب." : "Your cart changed. Please re-apply the coupon before submitting.");
      return;
    }

    if (!supabase) {
      setCheckoutError(t.genericError);
      return;
    }

    setCheckoutLoading(true);

    const currentRequestId = requestId || createClientRequestId();
    if (!requestId) setRequestId(currentRequestId);

    const payload = {
      client_request_id: currentRequestId,
      customer_name: form.customer_name.trim(),
      customer_phone: form.customer_phone.trim(),
      customer_email: form.customer_email.trim(),
      delivery_city: form.delivery_city.trim(),
      delivery_address: form.delivery_address.trim(),
      coupon_code: couponPreview && couponPreview.subtotal_usd === totalUsd ? couponPreview.code : null,
      currency,
      payment_method: form.payment_method,
      items: cart.map(item => ({
        product_id: item.id,
        quantity: item.qty,
        size: item.selectedSize || null,
        color: item.selectedColor || null
      }))
    };

    try {
      const { data, error: functionError } = await supabase.functions.invoke("create-order", {
        body: payload
      });

      if (functionError) throw functionError;
      if (!data || data.success !== true || !data.order_number) {
        throw new Error(data?.error || t.genericError);
      }

      // Order submission is not proof of payment. Keep it separate from GA4 purchase revenue.
      trackGA4("order_submitted", {
        order_reference: String(data.order_number),
        currency: "USD",
        value: cart.reduce((sum, item) => sum + (Number(item.price_usd) || 0) * (Number(item.qty) || 0), 0),
        items: toGA4Items(cart)
      });
      setOrderResult({ ...data, payment_method: form.payment_method, customer_phone: form.customer_phone.trim(), customer_name: form.customer_name.trim(), customer_email: form.customer_email.trim() });
      setPostOrderChoice(true);
      setCart([]);
      setRequestId(null);
      setCheckoutForm(initialForm);
      setCouponCode(""); setCouponPreview(null); setCouponMessage("");

      setProducts(old => old.map(product => {
        const ordered = cart
          .filter(item => item.id === product.id)          .reduce((sum, item) => sum + item.qty, 0);
        return { ...product, stock: Math.max(0, Number(product.stock) - ordered) };
      }));
      if (accountUser) loadCustomerOrders(accountUser);
    } catch (err) {
      console.error("Checkout error:", err);
      setCheckoutError(err?.message || t.genericError);
    } finally {
      setCheckoutLoading(false);
    }
  }

 async function submitCustomerReview(event) {
    event.preventDefault();
    setReviewNotice(""); setReviewError("");
    const name=reviewName.trim(), email=reviewEmail.trim(), comment=reviewComment.trim();
    if(name.length<2||name.length>80||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||email.length>254||comment.length<3||comment.length>1000||reviewRating<1||reviewRating>5){setReviewError(rtl?"يرجى إدخال اسم صحيح وبريد إلكتروني صالح واختيار عدد النجوم.":"Please enter a valid name, email, comment (3–1000 characters), and star rating.");return;}
    if(!supabase){setReviewError(rtl?"الخدمة غير متاحة حالياً. حاول لاحقاً.":"Reviews are temporarily unavailable. Please try again.");return;}
    setReviewSending(true);
    try{
      const {error}=await supabase.from("customer_reviews").insert({name,email,rating:reviewRating,comment});
      if(error)throw error;
      setReviewName("");setReviewEmail("");setReviewComment("");setReviewRating(0);
      setReviewNotice(rtl?"شكراً لك! تم إرسال تقييمك بنجاح.":"Thank you! Your rating has been submitted.");
      const {data}=await supabase.rpc("get_public_customer_reviews");if(Array.isArray(data))setCustomerReviews(data);
    }catch(err){console.error("Customer review submission:",err);setReviewError(rtl?"تعذر إرسال التقييم الآن. حاول مرة أخرى لاحقاً.":"Could not submit your rating. Please try again later.");}
    finally{setReviewSending(false);}
  }

  async function loadAdminReviews(){
    if(!supabase||!adminAllowed)return;
    const {data,error}=await supabase.from("customer_reviews").select("id,name,email,rating,comment,created_at").order("created_at",{ascending:false}).limit(100);
    if(error)setAdminReviewsError(error.message||(rtl?"تعذر تحميل التقييمات.":"Could not load reviews."));
    else{setAdminReviewsError("");setAdminReviews(data||[]);setSelectedReviewIds(current=>current.filter(id=>(data||[]).some(item=>item.id===id)));}
  }

  async function deleteSelectedReviews(){
    if(!supabase||!adminAllowed||!selectedReviewIds.length||reviewDeleting)return;
    const count=selectedReviewIds.length;
    if(!window.confirm(rtl?`هل أنت متأكد من حذف ${count} تقييم؟ لا يمكن التراجع عن هذه العملية.`:`Delete ${count} selected review(s)? This cannot be undone.`))return;
    setReviewDeleting(true);setReviewDeleteNotice("");
    try{
      const {error}=await supabase.from("customer_reviews").delete().in("id",selectedReviewIds);
      if(error)throw error;
      setSelectedReviewIds([]);
      setReviewDeleteNotice(rtl?`تم حذف ${count} تقييم بنجاح.`:`${count} review(s) deleted successfully.`);
      await Promise.all([loadAdminReviews(),supabase.rpc("get_public_customer_reviews").then(({data})=>{if(Array.isArray(data))setCustomerReviews(data);})]);
    }catch(error){setReviewDeleteNotice((rtl?"تعذر حذف التقييمات: ":"Could not delete reviews: ")+(error.message||""));}
    finally{setReviewDeleting(false);}
  }

  async function loadAccountDeletionEvents(){
    if(!supabase||!adminAllowed)return;
    const {data,error}=await supabase.from("account_deletion_events").select("id,event_ref,event_type,status,reason_code,details,created_at").order("created_at",{ascending:false}).limit(200);
    if(error){setAccountDeletionError(error.message||(rtl?"تعذر تحميل سجل حذف الحسابات.":"Could not load account deletion log."));return;}
    setAccountDeletionError("");setAccountDeletionEvents(data||[]);
  }

 async function loadAdminOrders(force = false) {
    if (!supabase || (!adminAllowed && !force)) return;

    try {
      const { data: orders, error: ordersError } = await supabase
        .from("orders").select("*").order("created_at", { ascending: false });

      if (ordersError) throw ordersError;

      const orderList = orders || [];
      setAdminOrders(orderList);

      if (!orderList.length) {
        setAdminItems({});
        setAdminPayments({});
        setAdminFees({});
        return;
      }

      const ids = orderList.map(order => order.id);
      const [itemsResult, paymentsResult, receiptsResult] = await Promise.all([
        supabase.from("order_items").select("*").in("order_id", ids),
        supabase.from("payments").select("*").in("order_id", ids),
        supabase.from("payment_receipts").select("*").in("order_id", ids).order("created_at", { ascending: false })
      ]);

      if (itemsResult.error) throw itemsResult.error;
      if (paymentsResult.error) throw paymentsResult.error;
      if (receiptsResult.error) throw receiptsResult.error;

      const groupedItems = {};
      (itemsResult.data || []).forEach(item => {
        if (!groupedItems[item.order_id]) groupedItems[item.order_id] = [];
        groupedItems[item.order_id].push(item);
      });
      setAdminItems(groupedItems);

      const groupedPayments = {};
      (paymentsResult.data || []).forEach(payment => {
        if (!groupedPayments[payment.order_id]) groupedPayments[payment.order_id] = [];
        groupedPayments[payment.order_id].push(payment);
      });
      setAdminPayments(groupedPayments);
      const groupedReceipts = {};
      (receiptsResult.data || []).forEach(receipt => {
        if (!groupedReceipts[receipt.order_id]) groupedReceipts[receipt.order_id] = [];
        groupedReceipts[receipt.order_id].push(receipt);
      });
      setAdminReceipts(groupedReceipts);
      const { data: activityRows, error: activityError } = await supabase.from("admin_activity_log").select("id,actor_user_id,entity_type,entity_id,action,changes,created_at").order("created_at", { ascending: false }).limit(20);
      if (!activityError) setAdminActivity(activityRows || []);

      setAdminFees(old => {
        const next = { ...old };
        orderList.forEach(order => {
          if (next[order.id] === undefined && order.delivery_fee_usd != null) {
            next[order.id] = String(order.delivery_fee_usd);
          }
        });
        return next;
      });
    } catch (err) {
      setAdminError(err.message || "Could not load orders");
    } finally {
      setAdminLoading(false);
    }
  }

  async function loadCustomerOrders(user = accountUser) {
    if (!supabase || !user?.id) return;
    setAccountError("");
    setAccountOrdersLoading(true);
    try {
      const { data: customer, error: customerError } = await supabase
        .from("customers")
        .select("id")
        .eq("user_id", user.id)
        .maybeSingle();
      if (customerError) throw customerError;
      if (!customer?.id) {
        setCustomerOrders([]);
        setCustomerOrderItems({});
        return;
      }
      const { data: orders, error } = await supabase
        .from("orders")
        .select("id,order_number,status,total_usd,currency,created_at,delivery_fee_usd,delivery_city,discount_usd,coupon_code")
        .eq("customer_id", customer.id)
        .order("created_at", { ascending: false })
        .limit(30);
      if (error) throw error;
      const rows = orders || [];
      setCustomerOrders(rows);
      if (!rows.length) {
        setCustomerOrderItems({});
        return;
      }
      const { data: items, error: itemsError } = await supabase
        .from("order_items")
        .select("id,order_id,product_name,size,color,quantity,unit_price_usd,line_total_usd")
        .in("order_id", rows.map(order => order.id));
      if (itemsError) throw itemsError;
      const grouped = {};
      (items || []).forEach(item => {
        if (!grouped[item.order_id]) grouped[item.order_id] = [];
        grouped[item.order_id].push(item);
      });
      setCustomerOrderItems(grouped);
    } catch (err) {
      setAccountError(err.message || (rtl ? "تعذر تحميل طلباتك." : "Could not load your orders."));
    } finally {
      setAccountOrdersLoading(false);
    }
  }

  async function submitAccountAuth(event) {
    event.preventDefault();
    if (!supabase) return;
    setAccountError("");
    setAccountNotice("");
    const email = accountEmail.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || accountPassword.length < 8) {
      setAccountError(rtl ? "أدخل بريداً صحيحاً وكلمة مرور من 8 أحرف على الأقل." : "Enter a valid email and a password with at least 8 characters.");
      return;
    }
    if (accountMode === "signup" && accountName.trim().length < 2) {
      setAccountError(rtl ? "أدخل اسمك بشكل صحيح." : "Please enter your name.");
      return;
    }
    setAccountLoading(true);
    try {
      if (accountMode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email,
          password: accountPassword,
          options: {
            data: { full_name: accountName.trim() },
            emailRedirectTo: "https://elmasom.vercel.app/"
          }
        });
        if (error) throw error;
        setAccountPassword("");
        if (data.session?.user) {
          setAccountNeedsConfirmation(false);
          setAccountUser(data.session.user);
          setAccountNotice(rtl ? "تم إنشاء حسابك بنجاح." : "Your account was created successfully.");
        } else {
          setAccountNeedsConfirmation(true);
          setAccountNotice(rtl
            ? "أرسلنا رسالة تأكيد من نظام المتجر إلى بريدك الإلكتروني. افتح الرسالة واضغط «تأكيد البريد الإلكتروني» للعودة إلى المتجر وتفعيل حسابك."
            : "We sent a confirmation email. Open it and select “Confirm email” to return to the store and activate your account.");
          setAccountMode("login");
        }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password: accountPassword });
        if (error) throw error;
        setAccountNeedsConfirmation(false);
        setAccountUser(data.user);
        setAccountPassword("");
        setAccountNotice(rtl ? "مرحباً بعودتك." : "Welcome back.");
      }
    } catch (err) {
      setAccountError(err.message || (rtl ? "تعذر إكمال العملية." : "Could not complete the request."));
    } finally {
      setAccountLoading(false);
    }
  }

  async function resendSignupConfirmation() {
    if (!supabase) return;
    const email = accountEmail.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setAccountError(rtl ? "أدخل البريد الإلكتروني الذي سجلت به أولاً." : "Enter the email address you registered with.");
      return;
    }
    setAccountLoading(true);
    setAccountError("");
    try {
      const { error } = await supabase.auth.resend({
        type: "signup",
        email,
        options: { emailRedirectTo: "https://elmasom.vercel.app/" }
      });
      if (error) throw error;
      setAccountNotice(rtl ? "أعدنا إرسال رسالة التأكيد. افحص الوارد والرسائل غير المرغوب فيها." : "Confirmation email resent. Check your inbox and spam folder.");
    } catch (err) {
      setAccountError(err.message || (rtl ? "تعذر إعادة إرسال رسالة التأكيد." : "Could not resend the confirmation email."));
    } finally {
      setAccountLoading(false);
    }
  }

  async function accountLogout() {
    if (!supabase) return;
    setAccountLoading(true);
    setAccountError("");
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      setAccountNotice("");
      setAccountOpen(false);
    } catch (err) {
      setAccountError(err.message || (rtl ? "تعذر تسجيل الخروج." : "Could not sign out."));
    } finally {
      setAccountLoading(false);
    }
  }

  async function requestAccountDeletion() {
    if (!supabase || !accountUser?.email || adminAllowed || accountLoading) return;
    const confirmed = window.confirm(rtl
      ? "هل أنت متأكد من حذف حسابك؟ سيتم حذف تسجيل الدخول والمفضلة وإخفاء بياناتك الشخصية من الطلبات المكتملة أو الملغاة. لا يمكن التراجع عن هذا الإجراء."
      : "Delete your Elmasom account? Your sign-in and favorites will be removed, and your personal details will be anonymized on completed or cancelled orders. This cannot be undone.");
    if (!confirmed) return;

    setAccountLoading(true);
    setAccountError("");
    setAccountNotice("");
    try {
      const { data, error } = await supabase.functions.invoke("delete-customer-account", { body: {} });
      if (error) {
        let message = error.message || (rtl ? "تعذر حذف الحساب." : "Account deletion failed.");
        try {
          const response = error.context;
          if (response && typeof response.json === "function") {
            const payload = await response.json();
            if (typeof payload?.error === "string") message = payload.error;
          }
        } catch { /* Keep the safe fallback message. */ }
        throw new Error(message);
      }
      if (!data?.ok) throw new Error(data?.error || (rtl ? "لم يكتمل حذف الحساب." : "Account deletion was not completed."));

      await supabase.auth.signOut({ scope: "local" });
      setAccountUser(null);
      setCustomerOrders([]);
      setCustomerOrderItems({});
      setAccountOpen(false);
      const deletionReference = data.reference ? `\\n${rtl ? "رقم مرجع العملية: " : "Deletion reference: "}${data.reference}` : "";
      window.alert((rtl ? "تم حذف حسابك بنجاح." : "Your Elmasom account has been deleted.") + deletionReference);
    } catch (err) {
      setAccountError(err.message || (rtl ? "تعذر حذف الحساب. يرجى التواصل مع الدعم." : "Could not delete your account. Please contact support."));
    } finally {
      setAccountLoading(false);
    }
  }

  async function adminLogin(e) {
    e.preventDefault();
    if (!supabase) return;

    setAdminLoading(true);
    setAdminError("");

    try {
      const { data, error: loginError } = await supabase.auth.signInWithPassword({
        email: adminEmail.trim(),
        password: adminPassword
      });
      if (loginError) throw loginError;

      const { data: allowed, error: roleError } = await supabase.rpc("is_admin");
      if (roleError) throw roleError;

      if (allowed !== true) {
        await supabase.auth.signOut();
        throw new Error(adminText.adminOnly);
      }

      setAdminUser(data.user);
      setAdminAllowed(true);
      setAdminPassword("");
      setAdminOpen(true);

      const { data: orders, error: ordersError } = await supabase
        .from("orders").select("*").order("created_at", { ascending: false });
      if (ordersError) throw ordersError;

      const orderList = orders || [];
      setAdminOrders(orderList);

      if (orderList.length) {
        const ids = orderList.map(order => order.id);
        const [itemsResult, paymentsResult, receiptsResult] = await Promise.all([
          supabase.from("order_items").select("*").in("order_id", ids),
          supabase.from("payments").select("*").in("order_id", ids),
          supabase.from("payment_receipts").select("*").in("order_id", ids).order("created_at", { ascending: false })
        ]);

        if (itemsResult.error) throw itemsResult.error;
        if (paymentsResult.error) throw paymentsResult.error;
        if (receiptsResult.error) throw receiptsResult.error;

        const groupedItems = {};
        (itemsResult.data || []).forEach(item => {
          if (!groupedItems[item.order_id]) groupedItems[item.order_id] = [];
          groupedItems[item.order_id].push(item);
        });
        setAdminItems(groupedItems);

        const groupedPayments = {};
        (paymentsResult.data || []).forEach(payment => {
          if (!groupedPayments[payment.order_id]) groupedPayments[payment.order_id] = [];
          groupedPayments[payment.order_id].push(payment);
        });
        setAdminPayments(groupedPayments);
        const groupedReceipts = {};
        (receiptsResult.data || []).forEach(receipt => {
          if (!groupedReceipts[receipt.order_id]) groupedReceipts[receipt.order_id] = [];
          groupedReceipts[receipt.order_id].push(receipt);
        });
        setAdminReceipts(groupedReceipts);

        const fees = {};
        orderList.forEach(order => {
          if (order.delivery_fee_usd != null) fees[order.id] = String(order.delivery_fee_usd);
        });
        setAdminFees(fees);
      } else {
        setAdminItems({});
        setAdminPayments({});
        setAdminReceipts({});
        setAdminFees({});
      }
    } catch (err) {
      setAdminError(err.message || "Login failed");
      setAdminAllowed(false);
      setAdminUser(null);
      await supabase.auth.signOut();
    } finally {
      setAdminLoading(false);
    }
  }

  async function adminLogout() {
    if (supabase) await supabase.auth.signOut();
    setAdminUser(null);
    setAdminAllowed(false);
    setAdminOpen(false);
    setAdminOrders([]);
    setAdminItems({});
    setAdminPayments({});
    setAdminFees({});
    setAdminEmail("");
    setAdminPassword("");
    setAdminError("");
  }

  async function saveExchangeRate(e) {
    e.preventDefault();
    if (!supabase || !adminAllowed || rateSaving) return;
    const nextRate = Number(rateInput);
    if (!Number.isFinite(nextRate) || nextRate <= 0 || nextRate > 1000000000) {
      setRateMessage(rtl ? "أدخل سعر صرف صحيحاً أكبر من صفر." : "Enter a valid exchange rate greater than zero.");
      return;
    }
    setRateSaving(true);
    setRateMessage("");
    try {
      const { data, error } = await supabase.rpc("admin_set_exchange_rate", { p_usd_to_ssp: nextRate });
      if (error) throw error;
      const saved = Array.isArray(data) ? data[0] : data;
      if (!saved || !Number(saved.usd_to_ssp)) throw new Error(rtl ? "لم يتم تأكيد حفظ سعر الصرف." : "The exchange rate save could not be confirmed.");
      setRate(Number(saved.usd_to_ssp));
      setRateInput(String(saved.usd_to_ssp));
      setRateUpdatedAt(saved.updated_at || new Date().toISOString());
      setRateMessage(rtl ? "تم تحديث سعر الصرف بنجاح، وسيُستخدم فوراً في المتجر والطلبات الجديدة." : "Exchange rate updated. It now applies to the storefront and new orders.");
    } catch (err) {
      setRateMessage(err.message || (rtl ? "تعذر تحديث سعر الصرف." : "Could not update the exchange rate."));
    } finally {
      setRateSaving(false);
    }
  }

  async function loadAdminProducts() {
    if (!supabase || !adminAllowed) return;
    setProductSaving(true);
    try {
      const { data, error } = await supabase.from("products")
        .select("id,name,description,name_en,description_en,price_usd,stock,image_urls,color_images,sizes,colors,category_id,is_active,created_at")
        .order("created_at", { ascending: false });
      if (error) throw error;
      setAdminProducts(data || []);
    } catch (err) {
      setAdminError(err.message || (rtl ? "تعذر تحميل المنتجات" : "Could not load products"));
    } finally {
      setProductSaving(false);
    }
  }

  function resetProductForm() {
    setEditingProductId(null);
    setProductImageFiles([]);
    setProductColorImageFiles({});
    setProductForm(emptyProductForm);
  }

  function editProduct(product) {
    setEditingProductId(product.id);
    setProductImageFiles([]);
    setProductColorImageFiles({});
    setProductForm({
      name: product.name || "",
      description: product.description || "",
      name_en: product.name_en || "",
      description_en: product.description_en || "",
      price_usd: String(product.price_usd ?? ""),
      stock: String(product.stock ?? 0),
      category_id: product.category_id || "",
      sizes: (product.sizes || []).join(", "),
      colors: (product.colors || []).join(", "),
      is_active: product.is_active !== false
    });
    setShowProductsAdmin(true);
  }

  async function saveProduct(e) {
    e.preventDefault();
    if (!supabase || !adminAllowed) return;
    const price = Number(productForm.price_usd);
    const stock = Number(productForm.stock);
    if (!productForm.name.trim() || !Number.isFinite(price) || price < 0 || !Number.isInteger(stock) || stock < 0) {
      setAdminError(rtl ? "أدخل اسم المنتج وسعراً ومخزوناً صحيحين." : "Enter a product name, valid price and whole-number stock.");
      return;
    }
    setProductSaving(true);
    setAdminError("");
    try {
      const uploadedUrls = [];
      for (const file of productImageFiles) {
        if (!file.type.startsWith("image/")) throw new Error(rtl ? "اختر ملفات صور فقط." : "Please select image files only.");
        if (file.size > 8 * 1024 * 1024) throw new Error(rtl ? "حجم الصورة يجب ألا يتجاوز 8 ميجابايت." : "Each image must be 8 MB or smaller.");
        const ext = (file.name.split(".").pop() || "jpg").replace(/[^a-zA-Z0-9]/g, "").toLowerCase() || "jpg";
        const path = `${createClientRequestId()}.${ext}`;
        const { error: uploadError } = await supabase.storage.from("products").upload(path, file, { upsert: false, contentType: file.type });
        if (uploadError) throw uploadError;
        const { data: publicData } = supabase.storage.from("products").getPublicUrl(path);
        uploadedUrls.push(publicData.publicUrl);
      }
      const existing = adminProducts.find(item => item.id === editingProductId);
      const colorImages = { ...(existing?.color_images || {}) };
      for (const [color, files] of Object.entries(productColorImageFiles)) {
        if (!files?.length) continue;
        if (files.length !== 5) throw new Error(rtl ? `يجب اختيار 5 صور بالضبط للون ${color}.` : `Select exactly 5 images for ${color}.`);
        const urls = [];
        for (const file of files) {
          if (!file.type.startsWith("image/")) throw new Error(rtl ? "اختر ملفات صور فقط." : "Please select image files only.");
          if (file.size > 8 * 1024 * 1024) throw new Error(rtl ? "حجم الصورة يجب ألا يتجاوز 8 ميجابايت." : "Each image must be 8 MB or smaller.");
          const ext = (file.name.split(".").pop() || "jpg").replace(/[^a-zA-Z0-9]/g, "").toLowerCase() || "jpg";
          const path = `${createClientRequestId()}.${ext}`;
          const { error: uploadError } = await supabase.storage.from("products").upload(path, file, { upsert: false, contentType: file.type });
          if (uploadError) throw uploadError;
          const { data: publicData } = supabase.storage.from("products").getPublicUrl(path);
          urls.push(publicData.publicUrl);
        }
        colorImages[color] = urls;
      }
      const payload = {
        name: productForm.name.trim(),
        description: productForm.description.trim() || null,
        name_en: productForm.name_en.trim() || null,
        description_en: productForm.description_en.trim() || null,
        price_usd: price,
        stock,
        category_id: productForm.category_id || null,
        sizes: productForm.sizes.split(",").map(x => x.trim()).filter(Boolean),
        colors: productForm.colors.split(",").map(x => x.trim()).filter(Boolean),
        image_urls: [...(existing?.image_urls || []), ...uploadedUrls],
        color_images: colorImages,
        is_active: productForm.is_active,
        updated_at: new Date().toISOString()
      };
      const result = editingProductId
        ? await supabase.from("products").update(payload).eq("id", editingProductId).select().single()
        : await supabase.from("products").insert(payload).select().single();
      if (result.error) throw result.error;
      let restockNotice = "";
      if (existing && Number(result.data.stock) > 0 && result.data.is_active === true) {
        try {
          const { data: notificationResult, error: notificationError } = await supabase.functions.invoke("notify-product-restock", {
            body: { product_id: result.data.id }
          });
          if (notificationError) throw notificationError;
          if (notificationResult?.ok !== true) throw new Error(notificationResult?.error || "Restock email was not confirmed.");
          restockNotice = Number(notificationResult.notified || 0) > 0
            ? (rtl ? ` تم إرسال إشعار توفر المنتج إلى ${notificationResult.notified} عميل.` : ` Restock email sent to ${notificationResult.notified} subscriber(s).`)
            : (rtl ? " لا توجد طلبات انتظار معلقة لهذا المنتج." : " No pending restock subscribers for this product.");
        } catch (notificationError) {
          console.error("Restock notification:", notificationError);
          restockNotice = rtl
            ? " تعذر تأكيد إشعارات توفر المنتج. يمكنك إعادة المحاولة بتحديث المنتج مرة أخرى."
            : " Restock emails could not be confirmed. You can retry by saving the product again.";
        }
      }
      setAdminProducts(old => editingProductId ? old.map(p => p.id === editingProductId ? result.data : p) : [result.data, ...old]);
      resetProductForm();
      setAdminError((rtl ? "تم حفظ المنتج بنجاح." : "Product saved successfully.") + restockNotice);
      const { data: liveProducts } = await supabase.from("products").select("id,name,description,name_en,description_en,price_usd,stock,image_urls,sizes,colors,category_id").eq("is_active", true).order("created_at", { ascending: false });
      if (liveProducts) setProducts(liveProducts);
    } catch (err) {
      setAdminError(err.message || (rtl ? "تعذر حفظ المنتج" : "Could not save product"));
    } finally {
      setProductSaving(false);
    }
  }

  async function deleteProduct(product) {
    if (!window.confirm(rtl ? `هل تريد حذف المنتج "${getProductName(product)}"؟` : `Delete product "${getProductName(product)}"?`)) return;
    setProductSaving(true);
    setAdminError("");
    try {
      const { error } = await supabase.from("products").delete().eq("id", product.id);
      if (error) throw error;
      setAdminProducts(old => old.filter(p => p.id !== product.id));
      setProducts(old => old.filter(p => p.id !== product.id));
      if (editingProductId === product.id) resetProductForm();
      setAdminError(rtl ? "تم حذف المنتج." : "Product deleted.");
    } catch (err) {
      setAdminError(err.message || (rtl ? "تعذر حذف المنتج" : "Could not delete product"));
    } finally {
      setProductSaving(false);
    }
  }

  async function saveDeliveryFee(order) {
    const rawFee = adminFees[order.id];
    const fee = Number(rawFee);

    if (rawFee === "" || !Number.isFinite(fee) || fee < 0) {
      setAdminError(adminText.feeRequired);
      return;
    }
    if (order.status === "cancelled") {
      setAdminError(adminText.cancelledNotice);
      return;
    }

    setAdminUpdating(order.id);
    setAdminError("");
    try {
      const { data, error } = await supabase.rpc("admin_set_delivery_fee", {
        p_order_id: order.id,
        p_delivery_fee_usd: fee
      });
      if (error) throw error;
      if (!data?.success) throw new Error("Delivery fee update was not confirmed.");
      await loadAdminOrders();
      setAdminError(rtl ? "تم تحديث رسوم التوصيل والإجمالي ومبلغ الدفع معاً." : "Delivery fee, order total, and payment amount updated atomically.");
    } catch (err) {
      setAdminError(err.message || "Could not update delivery fee");
    } finally {
      setAdminUpdating(null);
    }
  }

  async function testStatusEmail() {
    if (!adminAllowed || !supabase) return;

    setAdminUpdating("mail-test");
    const testId = createClientRequestId();

    try {
      const payload = { test: true, test_id: testId };
      const first = await supabase.functions.invoke("notify-order-status", { body: payload });
      if (first.error) throw first.error;
      if (!first.data?.ok) throw new Error(first.data?.error || "Status email test failed.");

      // Repeat the exact same event ID: the mail bridge should suppress both
      // duplicate messages while returning a successful acknowledgement.
      const retry = await supabase.functions.invoke("notify-order-status", { body: payload });
      if (retry.error) throw retry.error;
      if (!retry.data?.ok) throw new Error(retry.data?.error || "Duplicate retry check failed.");

      window.alert(rtl
        ? "نجح اختبار إشعار تحديث الحالة وفحص إعادة المحاولة. راجع بريد المدير وبريد المتجر؛ يجب ألا تصلك رسائل مكررة من المحاولة الثانية."
        : "Status notification and retry test passed. Check the admin and store inboxes; the second identical request should not send duplicate emails.");
    } catch (err) {
      console.error("Status email self-test failed:", err);
      window.alert((rtl ? "فشل الاختبار: " : "Test failed: ") + (err?.message || "Unknown error"));
    } finally {
      setAdminUpdating(null);
    }
  }

  async function updateOrderStatus(order, nextStatus) {
    if (!orderStatuses.includes(nextStatus)) return;

    // Cancellation must go through cancelOrder so paid orders cannot be cancelled.
    if (nextStatus === "cancelled") {
      await cancelOrder(order);
      return;
    }

    if (order.status === "cancelled") {
      setAdminError(adminText.cancelledNotice);
      return;
    }

    if (nextStatus === order.status) return;

    setAdminUpdating(order.id);
    setAdminError("");

    try {
      const { error: updateError } = await supabase
        .from("orders").update({ status: nextStatus }).eq("id", order.id);
      if (updateError) throw updateError;

      // Notification is best-effort and must not roll back the saved status.
      const { error: mailError } = await supabase.functions.invoke("notify-order-status", {
        body: { order_id: order.id }
      });
      if (mailError) console.warn("Order status saved, but email notification failed:", mailError);
      await loadAdminOrders();
    } catch (err) {
      setAdminError(err.message || "Could not update order status");
    } finally {
      setAdminUpdating(null);
    }
  }

  async function cancelOrder(order) {
    if (!order || order.status === "cancelled") return;

    const payments = adminPayments[order.id] || [];
    if (payments.some(payment => payment.status === "paid")) {
      setAdminError(adminText.paidCancelNotice);
      return;
    }
    if (!["pending", "confirmed", "processing"].includes(order.status)) {
      setAdminError(adminText.cancelledStage);
      return;
    }

    if (!window.confirm(adminText.confirmCancel)) return;

    setAdminUpdating(order.id);
    setAdminError("");

    try {
      const { data, error: cancelError } = await supabase
        .from("orders")
        .update({ status: "cancelled" })
        .eq("id", order.id)
        .in("status", ["pending", "confirmed", "processing"])
        .select("id,status")
        .maybeSingle();

      if (cancelError) throw cancelError;
      if (!data) throw new Error(rtl        ? "لم يتم إلغاء الطلب. ربما تغيرت حالته؛ حدّث الطلبات."
        : "Order was not cancelled. Its status may have changed; refresh orders.");

      // Cancellation notification is best-effort; the cancellation itself is already committed.
      const { error: mailError } = await supabase.functions.invoke("notify-order-status", {
        body: { order_id: order.id }
      });
      if (mailError) console.warn("Order cancelled, but email notification failed:", mailError);

      await loadAdminOrders();
      setAdminError(rtl
        ? `تم إلغاء الطلب رقم ${order.order_number} وإعادة المخزون تلقائياً.`
        : `Order #${order.order_number} was cancelled and stock was restored automatically.`);
    } catch (err) {
      setAdminError(err.message || "Could not cancel order");
    } finally {
      setAdminUpdating(null);
    }
  }

  async function deleteCancelledOrder(order) {
    if (!order || order.status !== "cancelled") return;
    if (!window.confirm(adminText.confirmDelete)) return;

    setAdminUpdating(order.id);
    setAdminError("");

    try {
      const { data, error: deleteError } = await supabase
        .from("orders").delete()
        .eq("id", order.id)
        .eq("status", "cancelled")
        .select("id")
        .maybeSingle();

      if (deleteError) throw deleteError;
      if (!data) throw new Error(rtl
        ? "تعذر حذف الطلب. حدّث القائمة وحاول مجدداً."
        : "Order was not deleted. Refresh and try again.");

      await loadAdminOrders();
      setAdminError(adminText.deleted);
    } catch (err) {
      setAdminError(err.message || "Could not delete order");
    } finally {
      setAdminUpdating(null);
    }
  }

  async function openPaymentReceipt(path) {
    try {
      const { data, error } = await supabase.storage.from("payment-receipts").createSignedUrl(path, 90);
      if (error) throw error;
      window.open(data.signedUrl, "_blank", "noopener,noreferrer");
    } catch (err) {
      setAdminError(err.message || "تعذر فتح إيصال الدفع");
    }
  }

  async function uploadPaymentReceipt(e) {
    e.preventDefault();
    if (!orderResult?.order_id || !receiptFile || !supabase) return;
    if (!receiptFile.type.startsWith("image/") || receiptFile.size > 5 * 1024 * 1024) {
      setReceiptMessage("اختر صورة واضحة بحجم لا يتجاوز 5 ميجابايت.");
      return;
    }
    setReceiptUploading(true);
    setReceiptMessage("");
    try {
      const ext = (receiptFile.name.split(".").pop() || "jpg").replace(/[^a-z0-9]/gi, "").toLowerCase() || "jpg";
      const path = `${orderResult.order_id}/${createClientRequestId()}.${ext}`;
      const { error: uploadError } = await supabase.storage.from("payment-receipts").upload(path, receiptFile, { upsert: false, contentType: receiptFile.type });
      if (uploadError) throw uploadError;
      const { error: rowError } = await supabase.from("payment_receipts").insert({ order_id: orderResult.order_id, object_path: path, note: receiptNote.trim() || null });
      if (rowError) {
        await supabase.storage.from("payment-receipts").remove([path]);
        throw rowError;
      }
      setReceiptFile(null);
      setReceiptNote("");
      setReceiptMessage("تم إرسال الإيصال بنجاح. سيظهر في لوحة الإدارة للمراجعة.");
    } catch (err) {
      setReceiptMessage(err.message || "تعذر رفع الإيصال. حاول مرة أخرى.");
    } finally {
      setReceiptUploading(false);
    }
  }

  async function confirmPayment(order) {
    if (!order || order.status === "cancelled") return;
    if (!window.confirm(adminText.confirmPaid)) return;

    setAdminUpdating(order.id);
    setAdminError("");
    try {
      const { data, error } = await supabase.rpc("admin_confirm_order_payment", {
        p_order_id: order.id
      });
      if (error) throw error;
      if (!data?.success) throw new Error("Payment confirmation was not completed.");
      await loadAdminOrders();
      setAdminError(rtl ? "تم تأكيد الدفع بعد التحقق من المبلغ." : "Payment was confirmed.");
    } catch (err) {
      setAdminError(err.message || "Could not update payment");
    } finally {
      setAdminUpdating(null);
    }
  }

  async function trackOrder(e) {
    e.preventDefault(); setTrackingLoading(true); setTrackingError(""); setTrackingResult(null);
    try {
      const referenceDigits = trackingNumber.trim().toUpperCase().replace(/^ELM[-\s]*/, "").replace(/^#/, "").replace(/\s/g, "");
      const number = Number(referenceDigits);
      if (!/^\d+$/.test(referenceDigits) || !Number.isSafeInteger(number) || number <= 0 || trackingPhone.trim().length < 5) throw new Error(rtl ? "أدخل الرقم المرجعي ورقم الهاتف المستخدم في الطلب." : "Enter the order reference and checkout phone number.");
      const { data, error } = await supabase.rpc("track_order_by_phone", { p_order_number: number, p_phone: trackingPhone.trim() });
      if (error) throw error;
      if (!data?.length) throw new Error(rtl ? "لم نعثر على طلب بهذه البيانات. تحقق من رقم الطلب والهاتف." : "No order matched those details. Check the order number and phone.");
      setTrackingResult(data[0]);
    } catch (err) { setTrackingError(err.message || (rtl ? "تعذر تتبع الطلب." : "Could not track this order.")); }
    finally { setTrackingLoading(false); }
  }

  async function decorateSupportMessages(rows) {
    return Promise.all((rows || []).map(async message => {
      if (!message.attachment_path) return message;
      const cached = supportAttachmentUrlCache.get(message.attachment_path);
      if (cached?.url && cached.expiresAt > Date.now()) return { ...message, attachment_url: cached.url, attachment_error: null };
      if (cached?.retryAfter && cached.retryAfter > Date.now()) return { ...message, attachment_url: null, attachment_error: cached.error };
      try {
        const storage = supabase.storage.from("support-attachments");
        const { data, error } = await storage.createSignedUrl(message.attachment_path, 3600);
        if (error) {
          const downloaded = await storage.download(message.attachment_path);
          if (downloaded.error || !downloaded.data) throw downloaded.error || error;
          const localUrl = URL.createObjectURL(downloaded.data);
          supportAttachmentUrlCache.set(message.attachment_path, { url: localUrl, expiresAt: Date.now() + 55 * 60 * 1000 });
          return { ...message, attachment_url: localUrl, attachment_error: null };
        }
        const signedUrl = data?.signedUrl;
        if (!signedUrl) throw new Error("لم يتم إنشاء رابط المرفق");
        supportAttachmentUrlCache.set(message.attachment_path, { url: signedUrl, expiresAt: Date.now() + 55 * 60 * 1000 });
        return { ...message, attachment_url: signedUrl, attachment_error: null };
      } catch (error) {
        console.error("Support attachment URL:", message.attachment_path, error);
        const messageText = error.message || "تعذر فتح المرفق";
        supportAttachmentUrlCache.set(message.attachment_path, { error: messageText, retryAfter: Date.now() + 20000 });
        return { ...message, attachment_url: null, attachment_error: messageText };
      }
    }));
  }

  async function ensureCustomerSupportSession() {
    if (!supabase) throw new Error("خدمة الدعم الفني غير متاحة حالياً.");
    const { data: session, error } = await supabase.rpc("support_resolve_conversation", {
      p_conversation_id: supportConversation || null,
      p_client_token: supportToken || null,
      p_name: supportName.trim() || "زائر",
      p_phone: supportPhone.trim() || null
    });
    if (error) throw error;
    const conversationId = session?.conversation_id;
    const token = session?.client_token;
    if (!conversationId || !token) throw new Error(rtl ? "تعذر بدء المحادثة. حاول مرة أخرى." : "Could not start the chat. Please try again.");
    setSupportConversation(conversationId);
    setSupportToken(token);
    try { window.localStorage.setItem("elmasom-support-session", JSON.stringify(session)); } catch {}
    return { conversationId, token };
  }

  async function uploadSupportMedia(conversationId, token, file, message) {
    if (!file) return;
    const guessedExt = (file.name.split(".").pop() || "").toLowerCase();
    const mimeByExtension = {
      jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp",
      gif: "image/gif", avif: "image/avif", heic: "image/heic", heif: "image/heif",
      webm: "audio/webm", ogg: "audio/ogg", mp4: "audio/mp4", m4a: "audio/mp4",
      mp3: "audio/mpeg", wav: "audio/wav", aac: "audio/aac", "3gp": "audio/3gpp"
    };
    const browserMime = (file.type || "").split(";")[0].trim().toLowerCase();
    // Some mobile browsers label recordings as application/octet-stream; trust the known extension in that case.
    const mimeType = /^(image|audio)\//.test(browserMime) ? browserMime : (mimeByExtension[guessedExt] || browserMime);
    const isImage = mimeType.startsWith("image/");
    const isAudio = mimeType.startsWith("audio/");
    if (!isImage && !isAudio) throw new Error("نوع الملف غير مدعوم. أرسل صورة أو تسجيلاً صوتياً بصيغة معروفة.");
    if (file.size > 15 * 1024 * 1024) throw new Error("حجم المرفق يجب ألا يتجاوز 15 ميجابايت.");
    const extensionByMime = {
      "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif",
      "image/avif": "avif", "image/heic": "heic", "image/heif": "heif",
      "audio/webm": "webm", "audio/ogg": "ogg", "audio/mp4": "mp4",
      "audio/mpeg": "mp3", "audio/wav": "wav", "audio/x-wav": "wav",
      "audio/aac": "aac", "audio/3gpp": "3gp"
    };
    const ext = extensionByMime[mimeType] || (isAudio ? "webm" : "jpg");
    const folder = token ? String(token).trim() : "admin";
    if (!conversationId || !/^[0-9a-f-]{36}$/i.test(String(conversationId))) throw new Error("معرّف المحادثة غير صالح.");
    if (folder !== "admin" && !/^[0-9a-f-]{36}$/i.test(folder)) throw new Error("رمز المحادثة غير صالح. أعد فتح الدعم الفني.");
    // Use a generated ASCII-only object name; never put the original filename in the Storage path.
    const path = String(conversationId) + "/" + folder + "/" + createClientRequestId().replace(/-/g, "") + "." + ext;
    const { error: uploadError } = await supabase.storage.from("support-attachments").upload(path, file, { upsert: false, contentType: mimeType, cacheControl: "3600" });
    if (uploadError) throw uploadError;
    const { error } = await supabase.rpc("support_send_media", {
      p_conversation_id: conversationId, p_client_token: token || null,
      p_message: message || "", p_attachment_path: path,
      p_attachment_type: isImage ? "image" : "audio", p_attachment_name: file.name
    });
    if (error) {
      await supabase.storage.from("support-attachments").remove([path]);
      throw error;
    }
  }

  async function toggleSupportRecording() {
    if (supportRecording) {
      const activeRecorder = supportRecorderRef.current;
      if (activeRecorder && activeRecorder.state !== "inactive") activeRecorder.stop();
      return;
    }
    try {
      if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") throw new Error("المتصفح لا يدعم التسجيل الصوتي.");
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeCandidates = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus"];
      const selectedMime = mimeCandidates.find(type => MediaRecorder.isTypeSupported?.(type));
      const recorder = selectedMime ? new MediaRecorder(stream, { mimeType: selectedMime }) : new MediaRecorder(stream);
      supportChunksRef.current = [];
      recorder.ondataavailable = event => { if (event.data?.size) supportChunksRef.current.push(event.data); };
      recorder.onerror = event => {
        console.error("Support recorder:", event.error);
        stream.getTracks().forEach(track => track.stop());
        supportRecorderRef.current = null;
        setSupportRecording(false);
        alert(rtl ? "حدث خطأ أثناء التسجيل. حاول مرة أخرى." : "Recording failed. Please try again.");
      };
      recorder.onstop = () => {
        const recordedType = recorder.mimeType || supportChunksRef.current.find(chunk => chunk.type)?.type || selectedMime || "audio/webm";
        const actualType = recordedType.split(";")[0].trim().toLowerCase();
        const extension = actualType.includes("mp4") ? "mp4" : actualType.includes("ogg") ? "ogg" : actualType.includes("mpeg") ? "mp3" : actualType.includes("wav") ? "wav" : "webm";
        const blob = new Blob(supportChunksRef.current, { type: actualType });
        if (blob.size) {
          setSupportFile(new File([blob], `voice-message.${extension}`, { type: actualType }));
          setSupportDraft(current => current.trim() ? current : (rtl ? "تسجيل صوتي" : "Voice message"));
          ensureCustomerSupportSession().catch(error => {
            console.error("Support session after recording:", error);
            setSupportLoadError(error.message || (rtl ? "تعذر فتح المحادثة." : "Could not open the conversation."));
          });
          requestAnimationFrame(() => {
            const composer = document.querySelector(".support-compose-rich textarea");
            composer?.focus();
          });
        } else {
          alert(rtl ? "التسجيل فارغ. حاول مرة أخرى." : "The recording is empty. Please try again.");
        }
        stream.getTracks().forEach(track => track.stop());
        supportRecorderRef.current = null;
        setSupportRecording(false);
      };
      supportRecorderRef.current = recorder;
      recorder.start();
      setSupportRecording(true);
    } catch (err) {
      alert(err.message || "تعذر بدء التسجيل. تحقق من إذن الميكروفون.");
    }
  }

  async function sendCustomerSupport(e) {
    e.preventDefault();
    if ((!supportDraft.trim() && !supportFile) || !supabase) return;
    setSupportSending(true);
    try {
      const { conversationId, token } = await ensureCustomerSupportSession();

      if (supportFile) {
        await uploadSupportMedia(conversationId, token, supportFile, supportDraft.trim());
      } else {
        const { error } = await supabase.rpc("support_send_message", {
          p_conversation_id: conversationId, p_client_token: token, p_message: supportDraft.trim()
        });
        if (error) throw error;
      }

      setSupportDraft("");
      setSupportFile(null);
      const { data, error } = await supabase.rpc("support_get_messages", {
        p_conversation_id: conversationId, p_client_token: token
      });
      if (error) throw error;
      setSupportLoadError("");
      setSupportMessages(await decorateSupportMessages(Array.isArray(data) ? data : []));
    } catch (err) {
      console.error("Customer support send failed:", err);
      alert(err.message || (rtl ? "تعذر إرسال الرسالة" : "Unable to send message"));
    } finally {
      setSupportSending(false);
    }
  }

  async function sendAdminSupport(e) {
    e.preventDefault();
    if ((!adminSupportDraft.trim() && !supportFile) || !adminSupportSelected) return;
    setAdminSupportSending(true);
    try {
      if (supportFile) await uploadSupportMedia(adminSupportSelected, null, supportFile, adminSupportDraft.trim());
      else {
        const { error } = await supabase.rpc("support_send_message", { p_conversation_id: adminSupportSelected, p_client_token: null, p_message: adminSupportDraft.trim() });
        if (error) throw error;
      }
      setAdminSupportDraft("");
      setSupportFile(null);
      const { data, error } = await supabase.rpc("support_get_messages", { p_conversation_id: adminSupportSelected, p_client_token: null });
      if (error) throw error;
      setAdminSupportMessages(await decorateSupportMessages(Array.isArray(data) ? data : []));
    } catch (err) { setAdminError(err.message || "تعذر إرسال الرد"); }
    finally { setAdminSupportSending(false); }
  }

  async function deleteAdminSupportConversation(chat) {
    if (!chat?.id || adminSupportDeleting) return;
    const prompt = rtl
      ? `هل أنت متأكد من حذف محادثة ${chat.customer_name || "العميل"} نهائياً؟ سيتم حذف الرسائل والمرفقات المرتبطة بها ولا يمكن التراجع عن ذلك.`
      : `Permanently delete the conversation with ${chat.customer_name || "this customer"}? Its messages and attachments will be removed. This cannot be undone.`;
    if (!window.confirm(prompt)) return;

    setAdminSupportDeleting(chat.id);
    setAdminSupportError("");
    try {
      const storage = supabase.storage.from("support-attachments");
      const { data: folders, error: listError } = await storage.list(chat.id, { limit: 1000 });
      if (listError) throw new Error((rtl ? "تعذر فحص مرفقات المحادثة: " : "Could not inspect conversation attachments: ") + listError.message);

      const paths = [];
      for (const entry of folders || []) {
        if (!entry?.name) continue;
        if (entry.id) {
          paths.push(`${chat.id}/${entry.name}`);
          continue;
        }
        const { data: files, error: filesError } = await storage.list(`${chat.id}/${entry.name}`, { limit: 1000 });
        if (filesError) throw new Error((rtl ? "تعذر قراءة مجلد المرفقات: " : "Could not read attachment folder: ") + filesError.message);
        for (const file of files || []) {
          if (file?.name && file.id) paths.push(`${chat.id}/${entry.name}/${file.name}`);
        }
      }

      if (paths.length) {
        const { error: removeError } = await storage.remove(paths);
        if (removeError) throw new Error((rtl ? "تعذر حذف بعض المرفقات: " : "Could not remove some attachments: ") + removeError.message);
      }

      const { data: deleted, error } = await supabase.rpc("support_admin_delete_conversation", { p_conversation_id: chat.id });
      if (error) throw error;
      if (!deleted) throw new Error(rtl ? "المحادثة غير موجودة أو سبق حذفها." : "Conversation not found or already deleted.");

      for (const [path, cached] of supportAttachmentUrlCache.entries()) {
        if (path.startsWith(`${chat.id}/`)) {
          if (cached?.url?.startsWith("blob:")) URL.revokeObjectURL(cached.url);
          supportAttachmentUrlCache.delete(path);
        }
      }

      setAdminSupportList(current => current.filter(item => item.id !== chat.id));
      if (adminSupportSelected === chat.id) {
        setAdminSupportSelected(null);
        setAdminSupportMessages([]);
        setAdminSupportDraft("");
      }
    } catch (err) {
      setAdminSupportError(err.message || (rtl ? "تعذر حذف المحادثة." : "Could not delete conversation."));
    } finally {
      setAdminSupportDeleting(null);
    }
  }

  const visibleOrders = adminStatusFilter === "all"
    ? adminOrders
    : adminOrders.filter(order => order.status === adminStatusFilter);
  const paidOrders = adminOrders.filter(order => (adminPayments[order.id] || []).some(payment => payment.status === "paid"));
  const paidRevenueUsd = paidOrders.reduce((sum, order) => sum + Number(order.total_usd || 0), 0);
  const lowStockProducts = adminProducts.filter(product => product.is_active && Number(product.stock) <= 5);

  useEffect(() => {
    if (accountUser) loadCustomerOrders(accountUser);
    else { setCustomerOrders([]); setCustomerOrderItems({}); }
  }, [accountUser]);

  useEffect(() => {
    if (adminAllowed) { loadAdminCoupons(); loadAdminRestockSubscriptions(); }
  }, [adminAllowed]);

  return (
    <div dir={rtl ? "rtl" : "ltr"} lang={lang} className={`app ${rtl ? "rtl" : "ltr"}`}>
      <div className="top-strip">
        <div className="top-services">
          <button type="button" onClick={() => setSupportOpen(true)}><Headphones size={16} /> {rtl ? "الدعم الفني" : "Customer support"}</button>
          <i />
          <button type="button" onClick={() => setSupportInfo("payment")}><ShieldCheck size={16} /> {rtl ? "الدفع الآمن" : "Secure payment"}</button>
          <i />
          <button type="button" onClick={() => setSupportInfo("delivery")}><span className="motorbike-mark" aria-hidden="true">🏍️</span> {rtl ? "بودا" : "Boda"}</button>
        </div>
        <button className="top-language" type="button" aria-label={rtl ? "Switch language to English" : "تغيير اللغة إلى العربية"} onClick={() => setLang(lang === "ar" ? "en" : "ar")}><Globe size={17} /> {lang === "ar" ? "English" : "العربية"}⌄</button>
      </div>

      <header className="header">
        <a className="brand" href="#home" aria-label="Elmasom home">
          <span className="brand-emblem"><ShoppingBag size={45} /><b>E</b></span>
          <span className="brand-wordmark"><strong>{rtl ? "المعصوم" : "Elmasom"}</strong><small>{rtl ? "Elmasom Store" : "Your trusted store"}</small></span>
        </a>
        <label className="search header-search">
          <input value={query} onChange={e => setQuery(e.target.value)} placeholder={t.search} />
          <Search size={21} />
        </label>
        <div className="actions">
          <button className="icon-btn account-btn" onClick={() => { setAccountError(""); setAccountNotice(""); setAccountOpen(true); }}><UserRound size={19} /><span>{rtl ? "حسابي" : "Account"}</span></button>
          <button className="icon-btn favorites-header-btn" type="button" onClick={() => { setShowFavorites(true); setSelectedCategory("all"); setQuery(""); document.getElementById("shop")?.scrollIntoView({ behavior: "smooth", block: "start" }); }} aria-label={rtl ? "عرض المنتجات المفضلة" : "View favorite products"}><Heart size={19} /><span>{rtl ? "المفضلة" : "Saved"}</span><b>{favoriteIds.length}</b></button>
          <button className="icon-btn bag-btn" onClick={() => setBagOpen(true)}><ShoppingBag size={20} /><span>{cartCount}</span><b>{rtl ? "سلة التسوق" : "Cart"}</b></button>
          <button className="icon-btn admin-trigger" onClick={() => { setAdminError(""); setAdminOpen(true); }} title={adminText.login}><LockKeyhole size={17} /></button>
        </div>
      </header>
      <nav className="main-nav">
        <a className="active" href="#home"><Home size={17} />{rtl ? "الرئيسية" : "Home"}</a>
        <a href="#shop"><Grid3X3 size={17} />{rtl ? "الأقسام" : "Categories"}</a>
        <a href="#shop"><Flame size={17} />{rtl ? "العروض" : "Offers"}</a>
        <a href="#about"><UserRound size={17} />{rtl ? "من نحن" : "About us"}</a>
        <a href="#contact"><Headphones size={17} />{rtl ? "تواصل معنا" : "Contact"}</a>
        <a href="#customer-reviews">{rtl ? "شاركنا رأيك" : "Reviews"}</a>
      </nav>

      <main>
        <section
          className={`hero-banner ${heroPaused ? "is-paused" : ""}`}
          id="home"
          style={{ backgroundImage: `linear-gradient(90deg,rgba(5,5,5,.82),rgba(5,5,5,.38) 55%,rgba(5,5,5,.18)), url("${currentHero.background}")` }}
          onMouseEnter={() => setHeroPaused(true)}
          onMouseLeave={() => setHeroPaused(false)}
          onTouchStart={event => { heroTouchStart.current = event.touches[0].clientX; }}
          onTouchEnd={event => {
            if (heroTouchStart.current === null) return;
            const delta = event.changedTouches[0].clientX - heroTouchStart.current;
            if (Math.abs(delta) > 45) changeHero(delta > 0 ? -1 : 1);
            heroTouchStart.current = null;
          }}
          aria-label={rtl ? "عروض وتشكيلات المعصوم" : "Elmasom featured collections"}
        >
          <img key={currentHero.background} className="hero-background-image" src={currentHero.background} alt={rtl ? "صورة عرض لتشكيلة أزياء المعصوم" : "Elmasom fashion collection banner"} fetchPriority="high" />
          <div className="hero-gifts" />
          <div className="hero-banner-copy" key={heroIndex}>
            <span>{rtl ? "مرحباً بكم في" : "WELCOME TO"}</span>
            <h1>{rtl ? "المعصوم" : "ELMASOM"}</h1>
            <p>{rtl ? currentHero.ar : currentHero.en}</p>
            <a className="gold-btn" href="#shop">{rtl ? "تسوق الآن" : "SHOP NOW"} <ShoppingBag size={18} /></a>
          </div>
          <img key={currentHero.model} className="hero-model" src={currentHero.model} alt={rtl ? "عارض أزياء من تشكيلة المعصوم" : "Elmasom fashion model"} fetchPriority="high" />
          <div className="hero-progress" key={`progress-${heroIndex}`} aria-hidden="true"><span /></div>
          <div className="hero-arrows">
            <button type="button" onClick={() => changeHero(-1)} aria-label={rtl ? "الصورة السابقة" : "Previous slide"}>‹</button>
            <button type="button" onClick={() => changeHero(1)} aria-label={rtl ? "الصورة التالية" : "Next slide"}>›</button>
          </div>
          <div className="hero-dots" role="tablist" aria-label={rtl ? "اختيار صورة العرض" : "Choose featured slide"}>
            {heroSlides.map((slide, index) => (
              <button key={slide.background} type="button" className={index === heroIndex ? "active" : ""} onClick={() => setHeroIndex(index)} aria-label={rtl ? `الصورة ${index + 1}` : `Slide ${index + 1}`} aria-current={index === heroIndex ? "true" : undefined} />
            ))}
          </div>
        </section>
        <section className="benefits-strip">
          <div><BadgeCheck size={38} /><span><b>{rtl ? "جودة مضمونة" : "Quality assured"}</b><small>{rtl ? "أفضل المنتجات" : "Selected products"}</small></span></div>
          <div><Headphones size={38} /><span><b>{rtl ? "دعم فني" : "Customer support"}</b><small>{rtl ? "على مدار الساعة" : "Here to help"}</small></span></div>
          <div><Truck size={38} /><span><b>{rtl ? "شحن سريع" : "Fast delivery"}</b><small>{rtl ? "حسب المنطقة" : "By location"}</small></span></div>
          <div><ShieldCheck size={38} /><span><b>{rtl ? "دفع آمن" : "Secure payment"}</b><small>{rtl ? "خيارات دفع متعددة" : "Flexible options"}</small></span></div>
        </section>

        <section className="store-grid section" id="shop">
          <aside className="about-promo" id="about">
            <div className="about-promo-mark">E</div>
            <h2>{rtl ? "من نحن" : "ABOUT US"}</h2>
            <p>{rtl ? "المعصوم هو متجرك الإلكتروني الموثوق، نقدم لك أفضل المنتجات بجودة عالية وأسعار تنافسية مع خدمة توصيل سريعة ودعم متواصل." : "Elmasom is your trusted online store, bringing you carefully selected products, fair prices, fast delivery and friendly customer support."}</p>
            <div className="about-promo-more"><p>{rtl ? "نحن في متجر المعصوم نضع رضا العميل في مقدمة أولوياتنا، ونسعى إلى تقديم تجربة تسوق تجمع بين الذوق العصري والاختيار المدروس وسهولة الوصول إلى المنتجات. نعمل على تنسيق تشكيلة متنوعة تناسب احتياجات وأذواقاً مختلفة، مع الحرص على عرض تفاصيل المنتجات وأسعارها بصورة واضحة تساعدك على اتخاذ قرارك بكل اطمئنان." : "At Elmasom, customer satisfaction comes first. We bring together modern style, thoughtful selections and a convenient way to discover products for different needs and tastes. Clear product details and pricing help you make informed choices with confidence."}</p><p>{rtl ? "رحلتك معنا تبدأ بتصفح بسيط، ثم اختيار المنتج واللون والمقاس المتاح، وإكمال بيانات الطلب وطريقة الدفع المناسبة. وبعد إرسال الطلب يصلك رقم مرجعي يمكنك الاحتفاظ به لمتابعة الحالة، كما يتواصل معك فريقنا لتأكيد تفاصيل التوصيل والمبلغ النهائي. نحن نؤمن أن الثقة تُبنى بالوضوح والالتزام وحسن التواصل، ولذلك نحرص على أن تعرف ما الذي تتوقعه في كل خطوة." : "Your journey starts with simple browsing, choosing an available product, colour and size, then completing your delivery and payment details. Once submitted, you receive a reference number to track your order, while our team confirms delivery details and the final amount. We believe trust grows through clarity, care and communication at every step."}</p></div>
            <a href="#contact" className="gold-btn">{rtl ? "اعرف المزيد" : "LEARN MORE"} ←</a>
            <div className="social-row"><a href="#contact" aria-label="Facebook"><Facebook size={18}/></a><a href="#contact" aria-label="WhatsApp"><MessageCircle size={18}/></a><a href="#contact" aria-label="YouTube"><Youtube size={18}/></a></div>
          </aside>

          <div className="products-column">
            <div className="section-head">
              <div><h2>{rtl ? "منتجات مميزة" : "Featured products"} <span className="gold-star">★</span></h2></div>
              <label className="search products-search"><input value={query} onChange={e => setQuery(e.target.value)} placeholder={t.search} /><Search size={17}/></label>
            </div>
            <div className="catalog-tools">
              <button type="button" className={showFavorites ? "favorite-filter active" : "favorite-filter"} onClick={() => setShowFavorites(value => !value)} aria-pressed={showFavorites}>
                <Heart size={16} fill={showFavorites ? "currentColor" : "none"}/>
                {rtl ? (showFavorites ? "عرض كل المنتجات" : "المفضلة") : (showFavorites ? "All products" : "Favorites")}
                <span>{favoriteIds.length}</span>
              </button>
            </div>
            {loading ? (
              <div className="notice"><span className="loader" />{t.loading}</div>
            ) : !supabase ? (
              <div className="notice">{t.setup}</div>
            ) : error ? (
              <div className="notice error-notice">{rtl ? "تعذر تحميل المنتجات: " : "Could not load products: "}{error}</div>
            ) : filtered.length === 0 ? (
              <div className="notice">{selectedCategory === "all" && !query.trim() ? t.noProducts : t.noCategoryProducts}</div>
            ) : (
              <div className="products">
                {filtered.map(product => {
                  const options = selectedOptions[product.id] || {};
                  const colors = product.colors || [];
                  const sizes = product.sizes || [];
                  return (
                    <article className="product" key={product.id}>
                      <div className="product-photo">
                        <img src={getProductImages(product, options.color || colors[0])[0] || showcase} alt={getProductName(product)} loading="lazy" onError={e => { e.currentTarget.onerror = null; e.currentTarget.src = showcase; }} />
                        <button className={favoriteIds.includes(product.id) ? "favorite-btn active" : "favorite-btn"} type="button" onClick={() => toggleFavorite(product.id)} aria-label={favoriteIds.includes(product.id) ? (rtl ? "إزالة من المفضلة" : "Remove from favorites") : (rtl ? "إضافة للمفضلة" : "Add to favorites")} aria-pressed={favoriteIds.includes(product.id)}><Heart size={19} fill={favoriteIds.includes(product.id) ? "currentColor" : "none"}/></button>
                        {Number(product.stock) <= 0 ? <span className="sold-out">{rtl ? "نفد المخزون" : "Sold out"}</span> : Number(product.stock) <= 5 ? <span className="low-stock-badge">{rtl ? `باقي ${product.stock} فقط` : `Only ${product.stock} left`}</span> : null}
                      </div>
                      <div className="product-info">
                        <div><h3>{getProductName(product)}</h3><p>{getProductDescription(product) || " "}</p></div>
                      </div>
                      <div className="product-price">{money(product.price_usd)}</div>
                      <div className="meta"><span>{t.stock}: {product.stock}</span><span className={Number(product.stock)>0 ? "stock-available":"stock-empty"}>{Number(product.stock)>0 ? (rtl?"متوفر":"Available") : (rtl?"غير متوفر":"Unavailable")}</span></div>
                      {(colors.length>0 || sizes.length>0) && (
                        <div className="product-options">
                          {colors.length>0 && <label>{t.chooseColor}<select value={options.color||""} onChange={e=>setSelectedOptions(old=>({...old,[product.id]:{...old[product.id],color:e.target.value}}))}><option value="">{t.chooseColor}</option>{colors.map(color=><option key={color} value={color}>{getColorLabel(color)}</option>)}</select></label>}
                          {sizes.length>0 && <label>{t.chooseSize}<select value={options.size||""} onChange={e=>setSelectedOptions(old=>({...old,[product.id]:{...old[product.id],size:e.target.value}}))}><option value="">{t.chooseSize}</option>{sizes.map(size=><option key={size} value={size}>{getSizeLabel(size)}</option>)}</select></label>}
                        </div>
                      )}
                      <a className="quick-view-btn" href={productPath(product)} onClick={event => { event.preventDefault(); openProduct(product); }}>{rtl ? "عرض التفاصيل" : "View product"} <Search size={15}/></a>
                      {Number(product.stock)>0 ? <button className="add-btn" disabled={Number(product.stock)<=0} onClick={()=>add(product)}>{t.add}<ShoppingBag size={16}/></button> : <button type="button" className="restock-request-btn" onClick={() => { setRestockMessage(""); openProduct(product); }}>{rtl ? "سجل للتنبيه عند التوفر" : "Register for restock"}</button>}
                    </article>
                  );
                })}
              </div>
            )}
            {recentProducts.length > 0 && !showFavorites && (
              <section className="recently-viewed" aria-label={rtl ? "شوهدت مؤخراً" : "Recently viewed"}>
                <div className="recently-viewed-heading"><h3>{rtl ? "شاهدتها مؤخراً" : "Recently viewed"}</h3><span>{rtl ? "منتجات تصفحتها" : "Pick up where you left off"}</span></div>
                <div className="recently-viewed-list">
                  {recentProducts.map(product => <a href={productPath(product)} key={product.id} onClick={event => { event.preventDefault(); openProduct(product); }}><img src={getProductImages(product, (product.colors || [])[0])[0] || showcase} alt={getProductName(product)} loading="lazy"/><span>{getProductName(product)}</span><strong>{money(product.price_usd)}</strong></a>)}
                </div>
              </section>
            )}
          </div>

          <aside className="category-sidebar">
            <h3><Grid3X3 size={22}/>{rtl ? "أقسام المتجر" : "Shop categories"}</h3>
            <button className={selectedCategory==="all"?"active":""} onClick={()=>{setShowFavorites(false);setSelectedCategory("all");}}>{rtl?"كل المنتجات":"All products"}<span>‹</span></button>
            {categories.map(category=>{const Icon=categoryIcons[category.slug]||Store;return <button key={category.id} className={selectedCategory===category.id?"active":""} onClick={()=>{setShowFavorites(false);setSelectedCategory(category.id);}}><span className="category-name"><Icon size={19}/>{getCategoryName(category)}</span><span>‹</span></button>;})}
          </aside>
        </section>

        <section className="tracking-section section" id="track-order">
          <div className="eyebrow">{rtl ? "خدمة العملاء" : "CUSTOMER SERVICE"}</div><h2>{rtl ? "تتبع طلبك" : "Track your order"}</h2>
          <p>{rtl ? "أدخل الرقم المرجعي الذي استلمته بعد الطلب ورقم الهاتف نفسه الذي أدخلته عند الشراء لمعرفة حالة طلبك." : "Enter the reference shown after checkout and the same phone number used when placing the order."}</p>
          <form className="tracking-form" onSubmit={trackOrder}>
            <label>{rtl ? "الرقم المرجعي للطلب" : "Order reference"}<input inputMode="text" autoCapitalize="characters" placeholder="ELM-000012" required value={trackingNumber} onChange={e => setTrackingNumber(e.target.value)} /></label>
            <label>{rtl ? "رقم الهاتف" : "Phone number"}<input type="tel" required minLength={5} maxLength={40} value={trackingPhone} onChange={e => setTrackingPhone(e.target.value)} /></label>
            <button className="gold-btn" type="submit" disabled={trackingLoading}>{trackingLoading ? "..." : (rtl ? "تتبع الطلب" : "Track order")}</button>
          </form>
          {trackingError && <p className="notice error-notice">{trackingError}</p>}
          {trackingResult && <div className="tracking-result">
            <strong dir="ltr">{formatOrderReference(trackingResult.order_number)}</strong>
            <span>{rtl ? (statusLabels[trackingResult.status] || trackingResult.status) : (statusLabelsEn[trackingResult.status] || trackingResult.status)}</span>
            {trackingResult.status === "cancelled" ? <p className="tracking-cancelled">{rtl ? "تم إلغاء هذا الطلب. يرجى التواصل مع الدعم إذا كنت بحاجة إلى مساعدة." : "This order was cancelled. Contact support if you need help."}</p> : <div className="tracking-timeline">
              {["pending","confirmed","processing","shipped","delivered"].map((status,index) => {
                const currentIndex = ["pending","confirmed","processing","shipped","delivered"].indexOf(trackingResult.status);
                const done = currentIndex >= index;
                return <div className={done ? "tracking-step complete" : "tracking-step"} key={status}><span className="tracking-step-dot">{done ? "✓" : index + 1}</span><div><strong>{rtl ? statusLabels[status] : statusLabelsEn[status]}</strong>{index === 0 && <small>{new Date(trackingResult.created_at).toLocaleString()}</small>}</div></div>;
              })}
            </div>}
            <small>{rtl ? "تاريخ الطلب" : "Order date"}: {new Date(trackingResult.created_at).toLocaleString()}</small>
            {trackingResult.delivery_city && <small>{rtl ? "مدينة التوصيل" : "Delivery city"}: {trackingResult.delivery_city}</small>}
            <small>{rtl ? "رسوم التوصيل" : "Delivery fee"}: {trackingResult.delivery_fee_usd == null ? (rtl ? "لم تحدد بعد" : "Not set yet") : "$" + Number(trackingResult.delivery_fee_usd).toFixed(2)}</small>
            <small>{rtl ? "الإجمالي" : "Total"}: {trackingResult.total_usd == null ? (rtl ? "سيتم تأكيده" : "To be confirmed") : "$" + Number(trackingResult.total_usd).toFixed(2)}</small>
          </div>}
        </section>
        <section className="customer-reviews-section section" id="customer-reviews">
          <div className="customer-reviews-heading"><div className="eyebrow">ELMASOM · YOUR VOICE MATTERS</div><h2>{rtl?"شاركنا رأيك":"Share your feedback"}</h2><p>{rtl?"رأيك يهمنا ويساعدنا على تقديم تجربة تسوق أفضل.":"Your feedback matters and helps us make every shopping experience better."}</p>
            <div className="customer-reviews-summary"><strong>{customerReviews.length?(customerReviews.reduce((sum,item)=>sum+Number(item.rating||0),0)/customerReviews.length).toFixed(1):"—"}</strong><span className="review-summary-stars">★★★★★</span><small>{customerReviews.length} {rtl?"تقييم من العملاء":"customer ratings"}</small></div>
          </div>
          <form className="customer-review-form" onSubmit={submitCustomerReview}>
            <div className="review-form-title">{rtl?"يسعدنا أن نسمع رأيك":"We would love to hear from you"}</div>
            <label>{rtl?"الاسم":"Name"}<input type="text" autoComplete="name" minLength={2} maxLength={80} required value={reviewName} onChange={e=>setReviewName(e.target.value)} placeholder={rtl?"اكتب اسمك":"Enter your name"}/></label>
            <label>{rtl?"البريد الإلكتروني":"Email address"}<input type="email" autoComplete="email" maxLength={254} required value={reviewEmail} onChange={e=>setReviewEmail(e.target.value)} placeholder="example@email.com" dir="ltr"/></label>
            <label>{rtl?"التعليق":"Comment"}<textarea required minLength={3} maxLength={1000} rows={4} value={reviewComment} onChange={e=>setReviewComment(e.target.value)} placeholder={rtl?"اكتب تعليقك عن تجربتك معنا...":"Tell us about your experience..."}/></label>
            <div className="review-rating-picker"><span>{rtl?"تقييمك":"Your rating"}</span><div role="group" aria-label={rtl?"اختر تقييمك من نجمة إلى خمس نجوم":"Choose a rating from one to five stars"}>{[1,2,3,4,5].map(star=><button key={star} type="button" className={star<=reviewRating?"selected":""} onClick={()=>setReviewRating(star)} aria-label={rtl?`${star} من 5 نجوم`:`${star} out of 5 stars`} aria-pressed={reviewRating===star}>★</button>)}</div><small>{reviewRating?(rtl?`${reviewRating} من 5`:`${reviewRating} of 5`):(rtl?"اختر عدد النجوم":"Select your stars")}</small></div>
            {reviewError&&<p className="review-feedback error-notice" role="alert">{reviewError}</p>}{reviewNotice&&<p className="review-feedback success-notice" role="status">{reviewNotice}</p>}
            <button className="gold-btn review-submit-btn" type="submit" disabled={reviewSending||!reviewRating}>{reviewSending?(rtl?"جارٍ الإرسال...":"Submitting..."):(rtl?"إرسال التقييم":"Submit rating")} <Send size={16}/></button>
            <small className="review-privacy-note">{rtl?"لن يظهر بريدك الإلكتروني للزوار.":"Your email address will never be shown publicly."}</small>
          </form>
          <div className="customer-review-list"><h3>{rtl?"آراء عملائنا":"Customer ratings"}</h3>{customerReviews.length?customerReviews.slice(0,12).map(item=><article className="customer-review-card" key={item.id}><div className="review-avatar">{(item.name||"?").trim().charAt(0).toUpperCase()}</div><div className="review-card-content"><strong>{item.name}</strong><span className="review-card-stars" aria-label={`${item.rating} / 5`}>{"★".repeat(Number(item.rating))}{"☆".repeat(5-Number(item.rating))}</span><time>{new Date(item.created_at).toLocaleDateString(rtl?"ar":"en",{year:"numeric",month:"short",day:"numeric"})}</time><p className="review-card-comment">{item.comment}</p></div></article>):<p className="small-note">{rtl?"كن أول من يشاركنا تقييمه.":"Be the first to leave a rating."}</p>}</div>
        </section>

        <section className="policies-section section" id="policies"><div className="eyebrow">ELMASOM · CUSTOMER CARE</div><h2>{rtl ? "السياسات والشروط" : "Policies & Legal"}</h2><p className="section-intro">{rtl ? "كل ما تحتاج معرفته عن الطلبات والتوصيل والدفع والخصوصية وحقوقك، في مكان واحد." : "Everything you need to know about orders, delivery, payments, privacy and your rights — all in one place."}</p>
          <div className="policy-grid">
            <article><h3>{rtl ? "التوصيل" : "Delivery"}</h3><p>{rtl ? "تختلف رسوم ومدة التوصيل حسب المدينة والمنطقة. يتواصل فريق المعصوم معك لتأكيد الرسوم والمبلغ النهائي قبل الدفع أو التسليم." : "Delivery fees and timing depend on your city and area. Our team confirms the fee and final amount before payment or dispatch."}</p><p>{rtl ? "نحرص على ترتيب عملية التوصيل بأفضل صورة ممكنة، وتُحدد إمكانية الخدمة والمدة المتوقعة وفق موقع الاستلام وطبيعة الطلب وتوفر وسيلة التوصيل. لذلك نرجو كتابة المدينة والمنطقة والعنوان بالتفصيل، مع إضافة علامة مميزة قريبة أو وصف يساعد المندوب على الوصول بسهولة. وقد يتواصل معك فريقنا هاتفياً لتأكيد الموقع والوقت المناسب قبل إرسال الطلب." : "We arrange delivery as carefully as possible. Availability and estimated timing depend on the destination, order details and delivery options. Please provide your city, area and a complete address, including a nearby landmark where helpful. Our team may contact you to confirm the location and a suitable delivery time before dispatch."}</p><p>{rtl ? "لا تُعد رسوم التوصيل جزءاً من مجموع المنتجات عند إرسال الطلب الأولي؛ إذ يتم تحديدها بعد مراجعة موقعك والتواصل معك. لن نطلب منك اعتماد مبلغ نهائي قبل توضيح رسوم التوصيل والإجمالي المستحق. يرجى التأكد من إمكانية استقبال الاتصال والرد على فريق التوصيل، وإبلاغنا مسبقاً بأي تغيير في العنوان أو بيانات التواصل." : "Delivery fees are not included in the initial product subtotal because they are determined after reviewing your location. We will explain the delivery fee and final total before asking you to proceed. Please remain reachable and let us know in advance if your address or contact details change."}</p></article>
            <article><h3>{rtl ? "الاستبدال والاسترجاع" : "Returns & exchanges"}</h3><p>{rtl ? "يمكنك طلب الاستبدال أو الاسترجاع خلال 3 أيام من تاريخ استلام الطلب. يجب أن يكون المنتج غير مستخدم وبحالته الأصلية مع ملحقاته وتغليفه، مع تقديم رقم الطلب وإثبات الشراء. يرجى التواصل معنا قبل إعادة أي منتج للحصول على الموافقة وتعليمات الإرجاع. بعد فحص المنتج، نؤكد أهلية الطلب وطريقة المعالجة. لا يشمل ذلك المنتجات التي لا يُسمح بإرجاعها لأسباب صحية أو قانونية، أو المنتجات المستعملة أو التالفة بسبب سوء الاستخدام. تُحدد مسؤولية رسوم الإرجاع والاستبدال بحسب سبب الطلب وبعد مراجعة الحالة." : "You may request a return or exchange within 3 days of receiving your order. Items must be unused and in their original condition, with accessories and packaging, and you must provide your order number and proof of purchase. Contact us for approval and return instructions before sending anything back. Eligibility and resolution are confirmed after inspection. This policy excludes items that cannot legally or hygienically be returned, and items used or damaged through misuse. Return or exchange shipping costs are determined after reviewing the reason for the request."}</p><p>{rtl ? "عند مراسلتنا بشأن طلب الاستبدال أو الاسترجاع، يرجى توضيح رقم الطلب واسم المنتج وسبب الطلب، وإرفاق صور واضحة عند وجود اختلاف أو تلف ظاهر. يساعدنا ذلك على مراجعة الحالة بسرعة وتقديم الإرشادات المناسبة. لا ترسل المنتج إلى أي عنوان قبل الحصول على تعليمات فريق المعصوم، حتى نتمكن من توثيق الطلب ومتابعته بصورة صحيحة." : "When contacting us about a return or exchange, include your order reference, product name and reason for the request. Clear photos are helpful when an item appears damaged or different from what was ordered. Please do not send an item anywhere before receiving instructions from our team, so the request can be recorded and handled correctly."}</p></article>
            <article><h3>{rtl ? "الخصوصية" : "Privacy"}</h3><p>{rtl ? "نستخدم بيانات الاسم والهاتف والبريد والعنوان لمعالجة الطلب والتواصل بشأنه فقط، ولا نعرض بيانات العملاء للعامة." : "Your name, phone, email and address are used to process and support your order. Customer details are not public."}</p><p>{rtl ? "نتعامل مع بياناتك باعتبارها معلومات خاصة، ونستخدمها بالقدر اللازم لتجهيز الطلب والتحقق من تفاصيله والتواصل معك بشأن الدفع والتوصيل وخدمة ما بعد البيع. نرجو إدخال معلومات صحيحة ومحدثة حتى لا يتعطل تنفيذ الطلب أو تتأخر خدمتك. لا تكتب كلمات المرور أو بيانات الدخول أو أي معلومات سرية في حقول الطلب أو المحادثات." : "We treat your details as private information and use them only as needed to prepare your order, verify its details and contact you about payment, delivery and customer care. Please provide accurate, current information to avoid delays. Never enter passwords, login credentials or other sensitive secrets in order forms or support messages."}</p></article>
            <article><h3>{rtl ? "سياسة الخصوصية الكاملة" : "Full privacy policy"}</h3><p>{rtl ? "اطّلع على تفاصيل البيانات التي نجمعها وكيفية استخدامها وحمايتها والاحتفاظ بها وحقوقك في طلب الوصول إليها أو تصحيحها." : "Read the complete details about the information we handle, how it is used, protected and retained, and how to make a privacy request."}</p><p><a href="/privacy-policy.html">{rtl ? "اقرأ سياسة الخصوصية كاملة" : "Read the full privacy policy"} ↗</a></p></article><article><h3>{rtl ? "حذف الحساب والبيانات" : "Account & data deletion"}</h3><p>{rtl ? "يمكنك معرفة خطوات طلب حذف حسابك والبيانات المرتبطة به، وشروط معالجة الطلب والسجلات التي قد نحتفظ بها عند الحاجة." : "Find the steps to request account and associated data deletion, eligibility requirements and records that may need to be retained."}</p><p><a href="/delete-account.html">{rtl ? "عرض خطوات حذف الحساب" : "View account deletion instructions"} ↗</a></p></article><article><h3>{rtl ? "الدفع والتحقق" : "Payments"}</h3><p>{rtl ? "رفع الإيصال لا يعني اعتماد الدفع. يتم تأكيد الدفع بعد مراجعة الإدارة ووصول المبلغ فعلياً." : "Uploading a receipt does not confirm payment. Payment is confirmed only after funds are verified."}</p><p>{rtl ? "تتوفر وسائل دفع متعددة بحسب الخيارات الظاهرة عند إتمام الطلب، ويمكنك اختيار الوسيلة الأنسب لك. عند اختيار التحويل أو الدفع الإلكتروني، يرجى التأكد من صحة بيانات المستفيد والشبكة والمبلغ قبل تنفيذ العملية، ثم الاحتفاظ بإثبات التحويل ورفعه من خلال الخطوة المخصصة لذلك. لا تشارك رمز التحقق أو كلمة المرور أو بيانات محفظتك مع أي شخص." : "Several payment methods may be available at checkout. Choose the option that suits you and verify the recipient details, network and amount before transferring. Keep your receipt and submit it through the designated order step. Never share verification codes, passwords or wallet credentials."}</p><p>{rtl ? "يظل الطلب في حالة انتظار إلى أن تتم مراجعة الدفع وتأكيده من الإدارة. كما أن إرسال الطلب لا يعني أن رسوم التوصيل قد أُضيفت أو أن المبلغ النهائي قد تم اعتماده؛ سيتم إبلاغك بالتفاصيل بوضوح قبل إتمام الدفع أو التسليم." : "An order remains pending until the payment has been reviewed and confirmed by the team. Submitting an order does not mean delivery fees or the final payable amount have already been approved; these details will be communicated clearly before payment or delivery."}</p></article>
          
            <article><h3>{rtl ? "الطلبات وتأكيد الشراء" : "Orders & confirmation"}</h3><p>{rtl ? "بعد إرسال طلبك بنجاح، سيظهر لك رقم مرجعي خاص بالطلب. احتفظ بهذا الرقم واستخدمه مع رقم الهاتف المسجل لمتابعة حالة الطلب من صفحة تتبع الطلبات. قد يتواصل معك فريق المعصوم للتأكد من المنتجات والكميات والعنوان وطريقة الدفع قبل اعتماد الترتيبات النهائية." : "After submitting an order successfully, you will receive a unique reference number. Keep it and use it with your registered phone number to track the order. Our team may contact you to verify products, quantities, address and payment method before final arrangements."}</p></article>
            <article><h3>{rtl ? "المنتجات والأسعار" : "Products & pricing"}</h3><p>{rtl ? "نعمل على عرض صور ومعلومات وأسعار المنتجات بأكبر قدر ممكن من الوضوح، وقد تختلف بعض التفاصيل البسيطة في اللون أو المظهر بسبب الإضاءة أو إعدادات الشاشة. يرجى مراجعة وصف المنتج والخيارات المتاحة والمقاس واللون والكمية قبل إضافته إلى السلة. يعتمد السعر النهائي للمنتج على السعر المعروض وقت تأكيد الطلب، مع توضيح أي رسوم توصيل بصورة منفصلة." : "We aim to present product images, descriptions and prices as clearly as possible. Minor appearance differences may occur due to lighting or screen settings. Review the description, available options, size, colour and quantity before adding an item to your cart. Product pricing is based on the displayed price when the order is confirmed, with delivery fees shown separately."}</p></article>
            <article><h3>{rtl ? "العروض والتخفيضات" : "Offers & discounts"}</h3><p>{rtl ? "تخضع العروض، متى توفرت، للشروط والمدة الموضحة معها، وقد تكون مرتبطة بمنتجات أو كميات محددة. لا يُعد أي تخفيض سارياً ما لم يظهر بوضوح ضمن تفاصيل العرض أو يتم تأكيده من فريق المتجر. نحرص على توضيح السعر والرسوم قبل اعتماد الطلب، ويمكنك التواصل معنا إذا احتجت إلى الاستفسار عن عرض معين." : "Offers, when available, are subject to the terms and validity period shown with them and may apply to selected products or quantities. A discount is not considered active unless it is clearly displayed in the offer details or confirmed by our team. We aim to clarify prices and fees before an order is finalized."}</p></article>
            <article><h3>{rtl ? "خدمة العملاء والتواصل" : "Customer care & communication"}</h3><p>{rtl ? "يسعد فريق المعصوم بمساعدتك في الاستفسارات المتعلقة بالمنتجات والطلبات والدفع والتوصيل. يمكنك التواصل عبر واتساب أو البريد الإلكتروني الموضحين في الموقع، ويرجى ذكر الرقم المرجعي للطلب عند طلب المساعدة بشأن عملية شراء سابقة حتى نتمكن من الوصول إلى التفاصيل بصورة أسرع. نعمل على الرد ومتابعة الملاحظات بأفضل ما تسمح به أوقات العمل وتوفر فريق الدعم." : "Our team is happy to help with product, order, payment and delivery questions. Contact us through the WhatsApp number or email shown on the site. For help with an existing purchase, include your order reference so we can locate the details more quickly. We aim to respond and follow up as promptly as our support availability allows."}</p></article>
          </div><p className="policy-contact">{rtl ? "اقرأ التفاصيل الكاملة لحقوق الخصوصية وإجراءات حذف الحساب:" : "Read the full privacy notice and account deletion instructions:"} <a href="/privacy-policy.html">{rtl ? "سياسة الخصوصية" : "Privacy policy"}</a> · <a href="/delete-account.html">{rtl ? "حذف الحساب" : "Account deletion"}</a></p><p className="policy-contact">{rtl ? "للاستفسار أو طلب الاستبدال والاسترجاع، تواصل معنا عبر" : "For questions, returns or exchanges, contact us via"} <a href="https://wa.me/211981053572" target="_blank" rel="noreferrer">WhatsApp</a> · <a href="mailto:almasomkine@gmail.com">Email</a>.</p>
        </section>
        <section className="story section">
          <div className="story-mark">E</div>
          <div><div className="eyebrow">ELMASOM</div><h2>{t.story}</h2><p>{t.storyText}</p></div>
        </section>

        <section className="contact section" id="contact">
          <div className="eyebrow">ELMASOM STORE</div>
          <h2>{t.contact}</h2>
          <p>{rtl ? "يسعدنا استقبال استفساراتكم وطلباتكم عبر الواتساب أو البريد الإلكتروني." : "We would love to hear from you. Contact us on WhatsApp or email."}</p>
          <div className="contact-actions">
            <a href="https://wa.me/211981053572" target="_blank" rel="noreferrer">
              <MessageCircle size={18} /> WhatsApp: +211 981 053 572
            </a>
            <a href="mailto:almasomkine@gmail.com">
              <Mail size={18} /> almasomkine@gmail.com
            </a>
          </div>
        </section>
      </main>

      <footer>
        <a className="brand" href="#home"><span className="crown">♛</span><span>Elmasom <b>Store</b></span></a>
        <span>{rtl ? "جنوب السودان · تسوق بثقة" : t.footer}</span>
        <nav className="footer-links" aria-label={rtl ? "روابط السياسات والمساعدة" : "Policies and help"}><a href="#track-order">{rtl ? "تتبع الطلب" : "Track order"}</a><a href="/privacy-policy.html">{rtl ? "سياسة الخصوصية" : "Privacy policy"}</a><a href="/delete-account.html">{rtl ? "حذف الحساب" : "Delete account"}</a><a href="#policies">{rtl ? "السياسات والشروط" : "Policies & Legal"}</a><a href="#contact">{rtl ? "تواصل معنا" : "Contact"}</a></nav>
        <span>© {new Date().getFullYear()} Elmasom Store</span>
      </footer>

      {quickViewProduct && (
        <div className="overlay quick-view-overlay" onMouseDown={e => { if (e.target === e.currentTarget) closeProduct(); }}>
          <section className="quick-view-panel" role="dialog" aria-modal="true" aria-label={rtl ? "تفاصيل المنتج" : "Product details"}>
            <button type="button" className="quick-view-close icon-btn" onClick={closeProduct} aria-label={rtl ? "إغلاق" : "Close"}><X/></button>
            <div className="quick-view-gallery">
              <img className="quick-view-main-image" src={getProductImages(quickViewProduct, (selectedOptions[quickViewProduct.id] || {}).color || (quickViewProduct.colors || [])[0])[quickViewImage] || getProductImages(quickViewProduct, (selectedOptions[quickViewProduct.id] || {}).color || (quickViewProduct.colors || [])[0])[0] || showcase} alt={getProductName(quickViewProduct)} onError={e => { e.currentTarget.onerror = null; e.currentTarget.src = showcase; }}/>
              {getProductImages(quickViewProduct, (selectedOptions[quickViewProduct.id] || {}).color || (quickViewProduct.colors || [])[0]).length > 1 && <>
                <div className="quick-view-gallery-controls">
                  <button type="button" onClick={()=>setQuickViewImage(i=>(i+getProductImages(quickViewProduct, (selectedOptions[quickViewProduct.id] || {}).color || (quickViewProduct.colors || [])[0]).length-1)%getProductImages(quickViewProduct, (selectedOptions[quickViewProduct.id] || {}).color || (quickViewProduct.colors || [])[0]).length)} aria-label={rtl ? "الصورة السابقة" : "Previous image"}>‹</button>
                  <span>{Math.min(quickViewImage+1,getProductImages(quickViewProduct, (selectedOptions[quickViewProduct.id] || {}).color || (quickViewProduct.colors || [])[0]).length)} / {getProductImages(quickViewProduct, (selectedOptions[quickViewProduct.id] || {}).color || (quickViewProduct.colors || [])[0]).length}</span>
                  <button type="button" onClick={()=>setQuickViewImage(i=>(i+1)%getProductImages(quickViewProduct, (selectedOptions[quickViewProduct.id] || {}).color || (quickViewProduct.colors || [])[0]).length)} aria-label={rtl ? "الصورة التالية" : "Next image"}>›</button>
                </div>
                <div className="quick-view-thumbs">{getProductImages(quickViewProduct, (selectedOptions[quickViewProduct.id] || {}).color || (quickViewProduct.colors || [])[0]).slice(0,5).map((url,index)=><button type="button" key={url+index} className={quickViewImage===index?"active":""} onClick={()=>setQuickViewImage(index)}><img src={url} alt={rtl ? `صورة ${index+1}` : `Product image ${index+1}`} onError={e=>{e.currentTarget.onerror=null;e.currentTarget.src=showcase;}}/></button>)}</div>
              </>}
            </div>
            <div className="quick-view-content">
              <span className="eyebrow">{rtl ? "من تشكيلة المعصوم" : "ELMASOM COLLECTION"}</span><h2>{getProductName(quickViewProduct)}</h2>
              <strong className="quick-view-price">{money(quickViewProduct.price_usd)}</strong>
              <a className="product-share-link" href={`https://wa.me/?text=${encodeURIComponent((rtl ? "شاهد هذا المنتج من متجر المعصوم: " : "Check out this product from Elmasom: ") + getProductName(quickViewProduct) + " — " + window.location.origin + productPath(quickViewProduct))}`} target="_blank" rel="noopener noreferrer"><MessageCircle size={16}/>{rtl ? "مشاركة المنتج عبر واتساب" : "Share product on WhatsApp"}</a>
              <p>{getProductDescription(quickViewProduct) || (rtl ? "منتج من اختيارات المعصوم." : "Selected for the Elmasom collection.")}</p>
              <div className={Number(quickViewProduct.stock)>0 && Number(quickViewProduct.stock)<=5 ? "quick-view-stock low-stock-text" : "quick-view-stock"}>{Number(quickViewProduct.stock)>0 ? (Number(quickViewProduct.stock)<=5 ? (rtl ? `متبقي ${quickViewProduct.stock} فقط — اطلبه الآن` : `Only ${quickViewProduct.stock} left — order soon`) : (rtl ? `متوفر · ${quickViewProduct.stock} قطعة` : `In stock · ${quickViewProduct.stock} available`)) : (rtl ? "نفد المخزون" : "Out of stock")}</div>
              {Number(quickViewProduct.stock)<=0 && <div className="restock-subscribe-box"><p>{rtl ? "اترك بريدك الإلكتروني وسنحتفظ بطلبك لمعرفة موعد توفر المنتج." : "Leave your email to register your interest in this product."}</p><form onSubmit={e => { e.preventDefault(); subscribeToRestock(quickViewProduct); }}><input type="email" required maxLength={254} value={restockEmail} onChange={e => { setRestockEmail(e.target.value); setRestockMessage(""); }} placeholder={rtl ? "بريدك الإلكتروني" : "Your email address"} dir="ltr"/><button className="gold-btn" type="submit" disabled={restockSubmitting}>{restockSubmitting ? (rtl ? "جارٍ التسجيل..." : "Saving...") : (rtl ? "سجلني للتنبيه" : "Notify me")}</button></form>{restockMessage && <small role="status">{restockMessage}</small>}<a className="restock-request-btn quick-restock" href={`https://wa.me/211981053572?text=${encodeURIComponent((rtl ? "مرحباً، أرجو إبلاغي عند توفر المنتج مجدداً: " : "Hello, please let me know when this product is restocked: ") + getProductName(quickViewProduct))}`} target="_blank" rel="noopener noreferrer"><MessageCircle size={15}/>{rtl ? "التواصل عبر واتساب" : "Ask on WhatsApp"}</a></div>}
              {(quickViewProduct.colors || []).length>0 && <label>{t.chooseColor}<select value={(selectedOptions[quickViewProduct.id] || {}).color || ""} onChange={e=>{setSelectedOptions(old=>({...old,[quickViewProduct.id]:{...old[quickViewProduct.id],color:e.target.value}}));setQuickViewImage(0);}}><option value="">{t.chooseColor}</option>{quickViewProduct.colors.map(color=><option key={color} value={color}>{getColorLabel(color)}</option>)}</select></label>}
              {(quickViewProduct.sizes || []).length>0 && <label>{t.chooseSize}<select value={(selectedOptions[quickViewProduct.id] || {}).size || ""} onChange={e=>setSelectedOptions(old=>({...old,[quickViewProduct.id]:{...old[quickViewProduct.id],size:e.target.value}}))}><option value="">{t.chooseSize}</option>{quickViewProduct.sizes.map(size=><option key={size} value={size}>{getSizeLabel(size)}</option>)}</select></label>}
              <button className="gold-btn full" type="button" disabled={Number(quickViewProduct.stock)<=0} onClick={()=>{const chosen=selectedOptions[quickViewProduct.id]||{};if((quickViewProduct.colors||[]).length&&!chosen.color){alert(rtl?"يرجى اختيار اللون أولاً":"Please select a color first");return;}if((quickViewProduct.sizes||[]).length&&!chosen.size){alert(rtl?"يرجى اختيار المقاس أولاً":"Please select a size first");return;}add(quickViewProduct);closeProduct();}}>{t.add}<ShoppingBag size={17}/></button>
            </div>
          </section>
        </div>
      )}

      {bagOpen && (
        <div className="overlay" onMouseDown={e => {
          if (e.target === e.currentTarget) setBagOpen(false);
        }}>
          <aside className="drawer">
            <div className="drawer-head">
              <h2>{t.bag}</h2>
              <button className="icon-btn" onClick={() => setBagOpen(false)}><X /></button>
            </div>

            {cart.length === 0 ? <p className="notice">{t.empty}</p> : (
              <>
                <div className="cart-items">
                  {cart.map(item => (
                    <div className="cart-row" key={item.cartId}>
                      <img src={(item.image_urls && item.image_urls[0]) || showcase} alt={getProductName(item)} />
                      <div className="cart-details">
                        <b>{getProductName(item)}</b>
                        <span>{money(item.price_usd)}</span>
                        {item.selectedColor && <span>{t.color}: {getColorLabel(item.selectedColor)}</span>}
                        {item.selectedSize && <span>{t.size}: {getSizeLabel(item.selectedSize)}</span>}
                        <div className="qty">
                          <button onClick={() => changeQty(item.cartId, -1)}><Minus size={14} /></button>
                          <span>{item.qty}</span>
                          <button onClick={() => changeQty(item.cartId, 1)}><Plus size={14} /></button>
                          <button className="remove-btn" onClick={() => setCart(old => old.filter(x => x.cartId !== item.cartId))}>
                            <X size={14} />{t.remove}
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="cart-total"><span>{t.subtotal}</span><b>{money(totalUsd)}</b></div>
                <p className="small-note">{t.deliveryNotice}</p>
                <button className="gold-btn full" onClick={openCheckout} disabled={checkoutLoading}>{t.checkout}</button>
              </>
            )}
          </aside>
        </div>
      )}

      {checkoutOpen && (
        <div className="overlay" onMouseDown={e => {
          if (e.target === e.currentTarget && !checkoutLoading) setCheckoutOpen(false);
        }}>
          <aside className="drawer checkout-drawer">
            <div className="drawer-head">
              <h2>{orderResult ? t.success : t.checkout}</h2>
              {!checkoutLoading && <button className="icon-btn" onClick={() => {
                setCheckoutOpen(false);
                setOrderResult(null);
              }}><X /></button>}
            </div>

            {orderResult ? (
              <div className="success-panel">
                <div className="success-icon"><CheckCircle size={34} /></div>
                <h3>{t.success}</h3>
                <div className="order-reference-save"><span>{rtl ? "احفظ رقمك المرجعي لمتابعة الطلب" : "Save your reference to track this order"}</span><strong dir="ltr">{formatOrderReference(orderResult.order_number)}</strong><button type="button" className="icon-btn" onClick={() => { const ref = formatOrderReference(orderResult.order_number); if (navigator.clipboard?.writeText) navigator.clipboard.writeText(ref).then(() => setReceiptMessage(rtl ? "تم نسخ الرقم المرجعي." : "Reference copied.")); }}>{rtl ? "نسخ الرقم المرجعي" : "Copy reference"}</button><button type="button" className="icon-btn" onClick={() => { setTrackingNumber(formatOrderReference(orderResult.order_number)); setTrackingPhone(orderResult.customer_phone || ""); setCheckoutOpen(false); setBagOpen(false); setTimeout(() => document.getElementById("track-order")?.scrollIntoView({ behavior: "smooth", block: "start" }), 100); }}>{rtl ? "تتبع حالة الطلب الآن" : "Track this order now"}</button></div>
                <p className="small-note">{rtl ? "احتفظ بهذا الرقم، واستخدمه مع رقم الهاتف الذي أدخلته عند الشراء لتتبع حالة طلبك." : "Keep this reference. Use it with the phone number entered at checkout to track your order."}</p>
                {postOrderChoice && (
                  <section className="post-order-account-choice">
                    <h3>{rtl ? "كيف تود المتابعة؟" : "How would you like to continue?"}</h3>
                    <p>{accountUser && !adminAllowed ? (rtl ? "يمكنك متابعة طلباتك من حسابك الحالي، أو مواصلة التسوق كزائر. طلبك الحالي محفوظ ويمكنك تتبعه بالرقم المرجعي أعلاه." : "You can manage your orders from your current account, or continue as a guest. Your current order is saved and can be tracked using the reference above.") : (rtl ? "يمكنك إنشاء حساب اختياري لحفظ طلباتك القادمة ومتابعتها بسهولة، أو مواصلة التسوق كزائر. طلبك الحالي محفوظ ويمكنك تتبعه بالرقم المرجعي أعلاه." : "Create an optional account to keep track of future orders, or continue as a guest. Your current order is saved and can be tracked using the reference above.")}</p>
                    <button type="button" className="gold-btn full" onClick={async () => {
                      if (accountUser && !adminAllowed) {
                        setPostOrderChoice(false);
                        setCheckoutOpen(false);
                        setAccountOpen(true);
                        return;
                      }
                      if (adminAllowed) {
                        const { error: signOutError } = await supabase.auth.signOut();
                        if (signOutError) {
                          setCheckoutError(signOutError.message || (rtl ? "تعذر إنهاء جلسة الإدارة." : "Could not end the admin session."));
                          return;
                        }
                        setAccountUser(null);
                        setAdminUser(null);
                        setAdminAllowed(false);
                      }
                      setAccountMode("signup");
                      setAccountName(orderResult.customer_name || "");
                      setAccountEmail(orderResult.customer_email || "");
                      setAccountPassword("");
                      setAccountError("");
                      setAccountNotice("");
                      setPostOrderChoice(false);
                      setCheckoutOpen(false);
                      setAccountOpen(true);
                    }}>{accountUser && !adminAllowed ? (rtl ? "المتابعة بحسابي" : "Continue with my account") : (rtl ? "إنشاء حساب" : "Create an account")}</button>
                    <button type="button" className="icon-btn full" onClick={() => setPostOrderChoice(false)}>{rtl ? "المتابعة كزائر" : "Continue as guest"}</button>
                  </section>
                )}
                <p>{t.subtotal}: <strong>{money(orderResult.subtotal_usd)}</strong></p>
                {Number(orderResult.discount_usd) > 0 && <p>{rtl ? "الخصم المطبق" : "Discount applied"} ({orderResult.coupon_code}): <strong>−{money(orderResult.discount_usd)}</strong></p>}
                <p>{rtl ? "الإجمالي بعد الخصم" : "Total after discount"}: <strong>{money(orderResult.total_usd ?? orderResult.subtotal_usd)}</strong></p>
                <p>{t.successNote}</p>
                {orderResult?.payment_method !== "cash_on_delivery" && (
                  <form className="checkout-form" onSubmit={uploadPaymentReceipt}>
                    <label>إرفاق صورة إشعار الدفع (JPG / PNG / WEBP، حتى 5MB)
                      <input type="file" accept="image/jpeg,image/png,image/webp,image/heic" required onChange={e => setReceiptFile(e.target.files?.[0] || null)} />
                    </label>
                    <label>تعليق أو رقم العملية (اختياري)
                      <textarea rows={2} maxLength={500} value={receiptNote} onChange={e => setReceiptNote(e.target.value)} placeholder="اكتب ملاحظة للإدارة أو رقم التحويل..." />
                    </label>
                    <button className="gold-btn full" type="submit" disabled={!receiptFile || receiptUploading}>{receiptUploading ? "جارٍ رفع الإيصال..." : "إرسال إثبات الدفع"}</button>
                    {receiptMessage && <p className="small-note">{receiptMessage}</p>}
                  </form>
                )}
                <button className="gold-btn full" onClick={() => {
                  setCheckoutOpen(false);
                  setBagOpen(false);
                  setOrderResult(null);
                }}>{t.close}</button>
              </div>
            ) : (
              <form onSubmit={submitOrder} className="checkout-form">
                <label>{t.name}
                  <input required minLength={2} maxLength={120} autoComplete="name" value={checkoutForm.customer_name} onChange={e => updateForm("customer_name", e.target.value)} />
                </label>
                <label>{t.phone}
                  <input required minLength={5} maxLength={40} type="tel" autoComplete="tel" value={checkoutForm.customer_phone} onChange={e => updateForm("customer_phone", e.target.value)} />
                </label>
                <label>{t.email}
                  <input required type="email" maxLength={254} autoComplete="email" value={checkoutForm.customer_email} onChange={e => updateForm("customer_email", e.target.value)} />
                </label>
                <label>{t.city}
                  <input required minLength={2} maxLength={100} autoComplete="address-level2" value={checkoutForm.delivery_city} onChange={e => updateForm("delivery_city", e.target.value)} />
                </label>
                <label>{t.address}
                  <textarea required minLength={5} maxLength={500} rows={3} autoComplete="street-address" value={checkoutForm.delivery_address} onChange={e => updateForm("delivery_address", e.target.value)} />
                </label>
                <label>{t.payment}
                  <select required value={checkoutForm.payment_method} onChange={e => updateForm("payment_method", e.target.value)}>
                    <option value="cash_on_delivery">{t.cash}</option>
                    <option value="bank_transfer">{rtl ? "بنك الخرطوم / تحويل SWIFT" : "Bank of Khartoum / SWIFT transfer"}</option>
                    <option value="mobile_money">{t.mobile}</option>
                    <option value="binance_pay">{t.binance}</option>
                    <option value="usdt_trc20">{t.usdt}</option>
                  </select>
                </label>
                {checkoutForm.payment_method !== "cash_on_delivery" && (
                  <div className="notice payment-instructions" style={{textAlign:"right",lineHeight:1.9}}>
                    <strong>بيانات الدفع – متجر المعصوم</strong>
                    {checkoutForm.payment_method === "bank_transfer" && <>
                      <p><b>بنك الخرطوم</b><br/>اسم الحساب: المعصوم الصادق<br/>رقم الحساب: 3487808</p>
                      <p>للتحويل الدولي SWIFT من بنك آخر: تواصل معنا عبر واتساب للحصول على رمز SWIFT وبيانات البنك الوسيط/الفرع قبل تنفيذ التحويل. لا تستخدم بيانات غير مؤكدة.</p>
                    </>}
                    {checkoutForm.payment_method === "mobile_money" && <p>موبايل موني: <b dir="ltr">0924898604</b></p>}
                    {checkoutForm.payment_method === "binance_pay" && <p>Binance Pay ID: <b dir="ltr">889743608</b></p>}
                    {checkoutForm.payment_method === "usdt_trc20" && <p>USDT – شبكة TRON (TRC20):<br/><b dir="ltr" style={{wordBreak:"break-all"}}>TFeyGyUACi1vWnWjNUHtrGb6LVtLX8zYVq</b></p>}
                    <p>أرسل الطلب أولاً، ثم ارفع صورة إيصال التحويل في الخطوة التالية. لن يتم اعتماد الدفع إلا بعد مراجعة الإدارة.</p>
                  </div>
                )}
                <label>{t.currencyLabel}
                  <select value={currency} onChange={e => setCurrency(e.target.value)}>
                    <option value="USD">USD $</option>
                    <option value="SSP">SSP</option>
                  </select>
                </label>

                <div className="coupon-checkout-box"><label>{rtl ? "كود الخصم" : "Discount code"}<input value={couponCode} maxLength={40} onChange={e => { setCouponCode(e.target.value.toUpperCase()); setCouponPreview(null); setCouponMessage(""); }} placeholder={rtl ? "أدخل كود الخصم" : "Enter coupon code"} dir="ltr" /></label><div className="coupon-actions"><button type="button" className="icon-btn" onClick={applyCoupon} disabled={couponChecking || !couponCode.trim()}>{couponChecking ? (rtl ? "جارٍ التحقق..." : "Checking...") : (rtl ? "تطبيق الكود" : "Apply code")}</button>{couponPreview && <button type="button" className="icon-btn" onClick={removeCoupon}>{rtl ? "إزالة" : "Remove"}</button>}</div>{couponMessage && <small className={couponPreview ? "coupon-success" : "coupon-error"} role="status">{couponMessage}</small>}</div>
                <div className="cart-total"><span>{t.subtotal}</span><strong>{money(totalUsd)}</strong></div>
                {couponPreview && couponPreview.subtotal_usd === totalUsd && <><div className="cart-total coupon-discount-row"><span>{rtl ? "الخصم" : "Discount"} ({couponPreview.code})</span><strong>−{money(couponPreview.discount_usd)}</strong></div><div className="cart-total"><span>{rtl ? "الإجمالي بعد الخصم" : "Total after discount"}</span><strong>{money(Math.max(0,totalUsd-Number(couponPreview.discount_usd)))}</strong></div></>}
                <p className="small-note">{t.deliveryNotice}</p>
                {checkoutError && <p className="notice error-notice">{checkoutError}</p>}
                <button className="gold-btn full" type="submit" disabled={checkoutLoading || cart.length === 0}>
                  {checkoutLoading ? t.sending : t.sendOrder}
                </button>
              </form>
            )}
          </aside>
        </div>
      )}

      {supportOpen && (
        <div className="overlay support-overlay" onMouseDown={e => { if (e.target === e.currentTarget) setSupportOpen(false); }}>
          <aside className="drawer support-drawer">
            <div className="drawer-head"><h2><Headphones size={20}/> {rtl ? "الدردشة الفنية" : "Live support chat"}</h2><button className="icon-btn" onClick={() => setSupportOpen(false)}><X/></button></div>
            <p className="small-note">{rtl ? "اكتب رسالتك وسيرد عليك فريق المعصوم من لوحة الإدارة." : "Send a message and our team will reply from the admin dashboard."}</p>
            {!supportConversation && <div className="checkout-form"><label>{rtl ? "اسمك (اختياري)" : "Your name (optional)"}<input value={supportName} onChange={e => setSupportName(e.target.value)} maxLength={100}/></label><label>{rtl ? "رقم الهاتف (اختياري)" : "Phone (optional)"}<input value={supportPhone} onChange={e => setSupportPhone(e.target.value)} maxLength={40}/></label></div>}
            <div className="support-messages">{supportLoadError && <p className="support-attachment-error">{supportLoadError}</p>}{supportMessages.map(m => <div key={m.id} className={`support-message ${m.sender === "customer" ? "mine" : m.sender === "bot" ? "bot" : "theirs"}`}><small>{m.sender === "customer" ? (rtl ? "أنت" : "You") : m.sender === "bot" ? (rtl ? "المساعد الآلي" : "Elmasom assistant") : (rtl ? "فريق المعصوم" : "Elmasom team")}</small><p>{m.message}</p>{m.attachment_url && (m.attachment_type === "image" ? <a href={m.attachment_url} target="_blank" rel="noreferrer"><img className="support-attachment-image" src={m.attachment_url} alt={m.attachment_name || "مرفق"} /></a> : <><audio controls preload="metadata" playsInline src={m.attachment_url} /><a className="support-audio-fallback" href={m.attachment_url} target="_blank" rel="noreferrer">{rtl ? "فتح / تنزيل التسجيل الصوتي" : "Open / download audio"}</a></>)}{m.attachment_error && <small className="support-attachment-error">{rtl ? "تعذر تحميل المرفق. حدّث المحادثة وحاول مجدداً." : "Attachment unavailable. Refresh and try again."}</small>}<time>{new Date(m.created_at).toLocaleTimeString()}</time></div>)}{!supportMessages.length && <p className="small-note">{rtl ? "ابدأ المحادثة بإرسال رسالتك." : "Start by sending your message."}</p>}</div>
            <form className="support-compose support-compose-rich" onSubmit={sendCustomerSupport}><textarea value={supportDraft} onChange={e => setSupportDraft(e.target.value)} placeholder={rtl ? "اكتب رسالتك هنا..." : "Type your message..."} maxLength={2000}/><div className="support-tools"><label className="icon-btn"><Upload size={16}/>{rtl ? "صورة/صوت" : "Attach"}<input type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/avif,image/heic,image/heif,audio/webm,audio/ogg,audio/mp4,audio/mpeg,audio/wav,audio/aac,audio/3gpp" hidden onChange={e => { const file=e.target.files?.[0]||null; setSupportFile(file); if(file) { setSupportDraft(current=>current.trim()?current:(rtl?"مرفق":"Attachment")); ensureCustomerSupportSession().catch(error=>{console.error("Support session after attachment:",error);setSupportLoadError(error.message||(rtl?"تعذر فتح المحادثة.":"Could not open the conversation."));}); } }}/></label><button type="button" className="icon-btn" onClick={toggleSupportRecording} disabled={supportSending}>{supportRecording ? "إيقاف التسجيل" : "🎙️ تسجيل صوتي"}</button>{supportFile && <small>{supportFile.name} <button type="button" className="icon-btn" onClick={()=>setSupportFile(null)}>{rtl ? "إزالة" : "Remove"}</button></small>}<button className="gold-btn" disabled={supportSending || (!supportDraft.trim() && !supportFile) || supportRecording}><Send size={16}/>{rtl ? "إرسال" : "Send"}</button></div></form>
          </aside>
        </div>
      )}
      {supportInfo && (
        <div className="overlay" onMouseDown={e => { if (e.target === e.currentTarget) setSupportInfo(""); }}><aside className="drawer support-drawer"><div className="drawer-head"><h2>{supportInfo === "payment" ? <><ShieldCheck/> {rtl ? "طرق الدفع الآمنة" : "Secure payment methods"}</> : <><span className="motorbike-mark" aria-hidden="true">🏍️</span> {rtl ? "الشحن عبر بودا" : "Boda delivery"}</>}</h2><button className="icon-btn" onClick={() => setSupportInfo("")}><X/></button></div>{supportInfo === "payment" ? <div className="payment-method-list"><p><CreditCard/> {rtl ? "الدفع عند الاستلام" : "Cash on delivery"}</p><p><ShieldCheck/> {rtl ? "تحويل بنكي – بنك الخرطوم" : "Bank transfer – Bank of Khartoum"}</p><p><CreditCard/> {rtl ? "موبايل موني" : "Mobile Money"}</p><p><CreditCard/> Binance Pay</p><p><CreditCard/> USDT TRC20</p><small>{rtl ? "لن نعرض أرقام الحسابات أو بيانات التحويل في هذه النافذة." : "Account numbers and transfer details are not displayed here."}</small></div> : <div className="payment-method-list"><p><span className="motorbike-mark large" aria-hidden="true">🏍️</span> <strong>{rtl ? "بودا – توصيل بالدراجة النارية" : "Boda – motorbike delivery"}</strong></p><small>{rtl ? "تُحدد إمكانية ورسوم التوصيل حسب المنطقة عند تأكيد الطلب." : "Availability and delivery fees are confirmed based on your location."}</small></div>}</aside></div>
      )}

      {accountOpen && (
        <div className="overlay account-overlay" onMouseDown={e => { if (e.target === e.currentTarget && !accountLoading) setAccountOpen(false); }}>
          <aside className="drawer checkout-drawer account-drawer">
            <div className="drawer-head">
              <h2><UserRound size={21}/> {rtl ? "حساب العميل" : "Customer account"}</h2>
              <button className="icon-btn" type="button" onClick={() => setAccountOpen(false)}><X /></button>
            </div>
            {accountUser ? (
              <div className="account-content">
                <div className="account-welcome">
                  <strong>{rtl ? "مرحباً بك" : "Welcome"}</strong>
                  <span>{accountUser.email}</span>
                  <div className="account-actions">
                    <button type="button" className="icon-btn" onClick={() => loadCustomerOrders()} disabled={accountOrdersLoading}><RefreshCw size={15}/>{rtl ? "تحديث الطلبات" : "Refresh orders"}</button>
                    <button type="button" className="icon-btn" onClick={accountLogout} disabled={accountLoading}><LogOut size={15}/>{rtl ? "تسجيل الخروج" : "Sign out"}</button>
                    {!adminAllowed && <button type="button" className="icon-btn" onClick={requestAccountDeletion} disabled={accountLoading}><Trash2 size={15}/>{accountLoading ? (rtl ? "جارٍ حذف الحساب..." : "Deleting account...") : (rtl ? "حذف الحساب نهائياً" : "Delete account permanently")}</button>}
                  </div>
                </div>
                <section className="account-favorites">
                  <div className="account-favorites-heading">
                    <h3><Heart size={18} />{rtl ? "منتجاتي المفضلة" : "My favorites"}</h3>
                    <span>{favoriteProducts.length}</span>
                  </div>
                  {favoritesSyncLoading && <p className="small-note">{rtl ? "جارٍ مزامنة المفضلة..." : "Syncing favorites..."}</p>}
                  {favoritesSyncError && <p className="notice error-notice">{favoritesSyncError}</p>}
                  {loading && <p className="small-note">{rtl ? "جارٍ تحميل المنتجات المحفوظة..." : "Loading saved products..."}</p>}
                  {!loading && !favoritesSyncLoading && favoriteProducts.length === 0 && <p className="notice">{rtl ? "لم تضف أي منتجات للمفضلة بعد." : "You have not saved any favorites yet."}</p>}
                  <div className="account-favorites-list">
                    {favoriteProducts.map(product => (
                      <article className="account-favorite-item" key={product.id}>
                        <img src={getProductImages(product, (product.colors || [])[0])[0] || showcase} alt={getProductName(product)} loading="lazy" />
                        <div className="account-favorite-details">
                          <strong>{getProductName(product)}</strong>
                          <span>{money(product.price_usd)}</span>
                        </div>
                        <button type="button" className="icon-btn" onClick={() => { setAccountOpen(false); setShowFavorites(true); setSelectedCategory("all"); setQuery(""); openProduct(product); }} aria-label={rtl ? "عرض المنتج" : "View product"}><Search size={15}/></button>
                        <button type="button" className="icon-btn account-favorite-remove" onClick={() => toggleFavorite(product.id)} aria-label={rtl ? "إزالة من المفضلة" : "Remove from favorites"}><Heart size={16} fill="currentColor"/></button>
                      </article>
                    ))}
                  </div>
                </section>
                <h3>{rtl ? "سجل طلباتي" : "My order history"}</h3>
                {accountOrdersLoading && <p className="notice">{rtl ? "جارٍ تحميل طلباتك..." : "Loading your orders..."}</p>}
                {!accountOrdersLoading && !customerOrders.length && <p className="notice">{rtl ? "لا توجد طلبات مرتبطة بهذا الحساب بعد. يمكنك التسوق كضيف أو بحسابك." : "No orders are linked to this account yet. You can shop as a guest or while signed in."}</p>}
                {customerOrders.map(order => (
                  <article className="account-order-card" key={order.id}>
                    <div className="account-order-head">
                      <strong dir="ltr">{formatOrderReference(order.order_number)}</strong>
                      <span>{rtl ? (statusLabels[order.status] || order.status) : (statusLabelsEn[order.status] || order.status)}</span>
                    </div>
                    <small>{new Date(order.created_at).toLocaleString(rtl ? "ar" : "en")}</small>
                    <div className="account-order-items">
                      {(customerOrderItems[order.id] || []).map(item => <p key={item.id}>{item.product_name} · {item.quantity} × ${Number(item.unit_price_usd).toFixed(2)}{item.size ? ` · ${item.size}` : ""}{item.color ? ` · ${item.color}` : ""}</p>)}
                    </div>
                    <div className="account-order-total"><span>{rtl ? "الإجمالي قبل رسوم التوصيل" : "Subtotal after discount"}</span><strong>${Number(order.total_usd || 0).toFixed(2)} USD</strong></div>
                    {order.delivery_fee_usd == null && <small>{rtl ? "رسوم التوصيل لم تحدد بعد." : "Delivery fee is not set yet."}</small>}
                    {order.delivery_city && <small>{rtl ? "مدينة التوصيل: " : "Delivery city: "}{order.delivery_city}</small>}
                  </article>
                ))}
              </div>
            ) : (
              <form className="checkout-form account-auth-form" onSubmit={submitAccountAuth}>
                <p className="small-note">{rtl ? "أنشئ حساباً اختيارياً لحفظ طلباتك ومتابعتها. يمكنك الشراء كضيف دون إنشاء حساب." : "Create an optional account to keep your orders together. Guest checkout remains available."}</p>
                <div className="account-mode-switch">
                  <button type="button" className={accountMode === "login" ? "active" : ""} onClick={() => { setAccountMode("login"); setAccountError(""); setAccountNotice(""); }}>{rtl ? "تسجيل الدخول" : "Sign in"}</button>
                  <button type="button" className={accountMode === "signup" ? "active" : ""} onClick={() => { setAccountMode("signup"); setAccountError(""); setAccountNotice(""); }}>{rtl ? "إنشاء حساب" : "Create account"}</button>
                </div>
                {accountMode === "signup" && <label>{rtl ? "الاسم الكامل" : "Full name"}<input autoComplete="name" maxLength={120} required value={accountName} onChange={e => setAccountName(e.target.value)} /></label>}
                <label>{rtl ? "البريد الإلكتروني" : "Email"}<input type="email" autoComplete="email" maxLength={254} required value={accountEmail} onChange={e => setAccountEmail(e.target.value)} /></label>
                <label>{rtl ? "كلمة المرور (8 أحرف على الأقل)" : "Password (at least 8 characters)"}<input type="password" autoComplete={accountMode === "signup" ? "new-password" : "current-password"} minLength={8} maxLength={128} required value={accountPassword} onChange={e => setAccountPassword(e.target.value)} /></label>
                {accountError && <p className="notice error-notice">{accountError}</p>}
                {accountNotice && <p className="notice">{accountNotice}</p>}
                {accountNeedsConfirmation && <button type="button" className="gold-btn full" onClick={resendSignupConfirmation} disabled={accountLoading}>{accountLoading ? "..." : (rtl ? "إعادة إرسال رسالة التأكيد" : "Resend confirmation email")}</button>}
                <button className="gold-btn full" type="submit" disabled={accountLoading}>{accountLoading ? "..." : accountMode === "signup" ? (rtl ? "إنشاء الحساب" : "Create account") : (rtl ? "دخول" : "Sign in")}</button>
              </form>
            )}
            {accountError && accountUser && <p className="notice error-notice">{accountError}</p>}
            {accountNotice && accountUser && <p className="notice">{accountNotice}</p>}
          </aside>
        </div>
      )}

      {adminOpen && (
        <div className="overlay" onMouseDown={e => {
          if (e.target === e.currentTarget && !adminLoading) setAdminOpen(false);
        }}>
          <aside className="drawer checkout-drawer admin-drawer">
            <div className="drawer-head">
              <h2>{adminAllowed ? adminText.dashboard : adminText.login}</h2>
              <button className="icon-btn" onClick={() => setAdminOpen(false)}><X /></button>
            </div>

            {!adminAllowed ? (
              <form onSubmit={adminLogin} className="checkout-form">
                <label>{adminText.email}
                  <input type="email" required autoComplete="username" value={adminEmail} onChange={e => setAdminEmail(e.target.value)} />
                </label>
                <label>{adminText.password}
                  <input type="password" required autoComplete="current-password" value={adminPassword} onChange={e => setAdminPassword(e.target.value)} />
                </label>
                {adminError && <p className="notice error-notice">{adminError}</p>}
                <button className="gold-btn full" type="submit" disabled={adminLoading}>{adminLoading ? "..." : adminText.signIn}</button>
              </form>
            ) : (
              <div className="admin-content">
                <div className="admin-toolbar">
                  <span>{adminUser?.email} {newReceiptCount > 0 && <b className="receipt-notification"> · {newReceiptCount} إيصال دفع جديد</b>}</span>
                  <div className="admin-toolbar-actions">
                    <button className="icon-btn" onClick={testStatusEmail} disabled={adminUpdating === "mail-test"}><Mail size={16} />{rtl ? "اختبار البريد" : "Test email"}</button>
                    <button className="icon-btn" onClick={() => loadAdminOrders()} disabled={adminLoading}><RefreshCw size={16} />{adminText.refresh}</button>
                    <button className="icon-btn" onClick={adminLogout}><LogOut size={16} />{adminText.logout}</button>
                  </div>
                </div>

                <section className="admin-audit-panel exchange-rate-panel">
                  <div className="admin-panel-heading"><h3>{rtl ? "سعر صرف الدولار اليوم" : "Today's USD exchange rate"}</h3><span>USD → SSP</span></div>
                  <form className="checkout-form exchange-rate-form" onSubmit={saveExchangeRate}>
                    <p className="small-note">{rtl ? "أدخل قيمة الجنيه السوداني مقابل دولار أمريكي واحد. سيُحوّل المتجر أسعار المنتجات تلقائياً عند اختيار العميل SSP، وسيُحفظ سعر اليوم مع كل طلب جديد." : "Enter how many South Sudanese pounds equal one US dollar. Storefront prices convert automatically when customers choose SSP, and each new order stores the rate used."}</p>
                    <label>{rtl ? "1 دولار أمريكي يساوي (جنيه جنوب سوداني)" : "1 US dollar equals (South Sudanese pounds)"}
                      <input type="number" min="0.0001" max="1000000000" step="0.0001" required inputMode="decimal" value={rateInput} onChange={e => setRateInput(e.target.value)} placeholder="مثال: 4500" />
                    </label>
                    <div className="product-admin-actions">
                      <button className="gold-btn" type="submit" disabled={rateSaving || !rateInput.trim()}>{rateSaving ? (rtl ? "جارٍ الحفظ..." : "Saving...") : (rtl ? "تحديث سعر اليوم" : "Update today's rate")}<RefreshCw size={15}/></button>
                      <span className="small-note">{rateUpdatedAt ? (rtl ? "آخر تحديث: " : "Last updated: ") + new Date(rateUpdatedAt).toLocaleString(rtl ? "ar" : "en") : (rtl ? "لم يُسجل تحديث بعد" : "No update recorded yet")}</span>
                    </div>
                    {rateMessage && <p className="notice">{rateMessage}</p>}
                  </form>
                </section>

                <section className="admin-audit-panel coupon-admin-panel">
                  <div className="admin-panel-heading"><h3>{rtl ? "أكواد الخصم والعروض" : "Discount coupons"}</h3><span>{adminCoupons.length}</span></div>
                  <form className="checkout-form coupon-admin-form" onSubmit={saveStoreCoupon}>
                    <label>{rtl ? "رمز الخصم" : "Coupon code"}<input required maxLength={40} value={couponForm.code} onChange={e => setCouponForm(v => ({ ...v, code: e.target.value.toUpperCase().replace(/[^A-Z0-9_-]/g, "") }))} placeholder="WELCOME10" dir="ltr" /></label>
                    <div className="product-admin-grid"><label>{rtl ? "نوع الخصم" : "Discount type"}<select value={couponForm.discount_type} onChange={e => setCouponForm(v => ({ ...v, discount_type: e.target.value }))}><option value="percent">{rtl ? "نسبة مئوية %" : "Percentage %"}</option><option value="fixed">{rtl ? "مبلغ ثابت USD" : "Fixed amount USD"}</option></select></label><label>{rtl ? "قيمة الخصم" : "Discount value"}<input type="number" min="0.01" max={couponForm.discount_type === "percent" ? "100" : undefined} step="0.01" required value={couponForm.discount_value} onChange={e => setCouponForm(v => ({ ...v, discount_value: e.target.value }))}/></label></div>
                    <div className="product-admin-grid"><label>{rtl ? "الحد الأدنى للسلة USD" : "Minimum subtotal USD"}<input type="number" min="0" step="0.01" value={couponForm.min_subtotal_usd} onChange={e => setCouponForm(v => ({ ...v, min_subtotal_usd: e.target.value }))}/></label><label>{rtl ? "أقصى خصم USD (اختياري)" : "Maximum discount USD (optional)"}<input type="number" min="0.01" step="0.01" value={couponForm.max_discount_usd} onChange={e => setCouponForm(v => ({ ...v, max_discount_usd: e.target.value }))}/></label></div>
                    <div className="product-admin-grid"><label>{rtl ? "عدد الاستخدامات (اختياري)" : "Usage limit (optional)"}<input type="number" min="1" step="1" value={couponForm.usage_limit} onChange={e => setCouponForm(v => ({ ...v, usage_limit: e.target.value }))}/></label><label>{rtl ? "تاريخ الانتهاء (اختياري)" : "Expiry date (optional)"}<input type="datetime-local" value={couponForm.expires_at} onChange={e => setCouponForm(v => ({ ...v, expires_at: e.target.value }))}/></label></div>
                    <button className="gold-btn full" type="submit" disabled={couponSaving}>{couponSaving ? (rtl ? "جارٍ الإنشاء..." : "Creating...") : (rtl ? "إنشاء كود الخصم" : "Create coupon")}</button>
                  </form>
                  <div className="admin-coupon-list">{adminCoupons.map(coupon => <article key={coupon.id}><div><b dir="ltr">{coupon.code}</b><span>{coupon.discount_type === "percent" ? `${coupon.discount_value}%` : `${Number(coupon.discount_value).toFixed(2)}`} · {rtl ? `استخدم ${coupon.usage_count}${coupon.usage_limit ? ` من ${coupon.usage_limit}` : ""}` : `${coupon.usage_count}${coupon.usage_limit ? ` / ${coupon.usage_limit}` : ""} uses`}</span><small>{coupon.is_active ? (rtl ? "نشط" : "Active") : (rtl ? "متوقف" : "Disabled")}{coupon.expires_at ? ` · ${new Date(coupon.expires_at).toLocaleDateString()}` : ""}</small></div><button type="button" className="icon-btn" onClick={() => toggleStoreCoupon(coupon)}>{coupon.is_active ? (rtl ? "إيقاف" : "Disable") : (rtl ? "تفعيل" : "Enable")}</button></article>)}</div>
                  <button type="button" className="icon-btn" onClick={loadAdminCoupons}><RefreshCw size={15}/>{rtl ? "تحديث الأكواد" : "Refresh coupons"}</button>
                </section>
                <section className="admin-audit-panel restock-admin-panel">
                  <div className="admin-panel-heading"><h3>{rtl ? "طلبات إشعار توفر المنتجات" : "Restock notification requests"}</h3><span>{adminRestockSubscriptions.length}</span></div>
                  <p className="small-note">{rtl ? "هذه عناوين العملاء الذين طلبوا معرفة عودة المنتج. تُحفظ الطلبات بأمان ولا تُرسل رسائل تلقائية قبل ربط قالب حدث عودة المخزون بخدمة البريد." : "These customers are waiting for products to return to stock. Saving an active product with available stock sends the pending restock emails; saving again retries any requests still pending."}</p>
                  <div className="product-admin-actions"><button type="button" className="icon-btn" onClick={loadAdminRestockSubscriptions} disabled={restockAdminLoading}><RefreshCw size={15}/>{rtl ? "تحديث الطلبات" : "Refresh requests"}</button><button type="button" className="icon-btn" onClick={copyRestockEmails} disabled={!adminRestockSubscriptions.length}>{rtl ? "نسخ عناوين البريد" : "Copy email list"}</button></div>
                  {adminRestockSubscriptions.map(row => <article className="restock-admin-row" key={row.id}><b>{row.product?.name || row.product_id}</b><span dir="ltr">{row.customer_email}</span><small>{row.product?.stock > 0 ? (rtl ? "المنتج عاد للمخزون — بانتظار الإشعار" : "Back in stock — awaiting notification") : (rtl ? "بانتظار عودة المخزون" : "Waiting for restock")}</small></article>)}
                </section>
                <section className="admin-audit-panel account-deletion-admin-panel">
                  <div className="admin-panel-heading"><h3>{rtl?"سجل حذف الحسابات":"Account deletion log"}</h3><span>{accountDeletionEvents.length} {rtl?"عملية":"events"}</span></div>
                  <div className="admin-products-toolbar">
                    <label>{rtl?"تصفية حسب الحالة":"Filter by status"}
                      <select value={accountDeletionFilter} onChange={e=>setAccountDeletionFilter(e.target.value)}>
                        <option value="all">{rtl?"كل الحالات":"All statuses"}</option>
                        <option value="success">{rtl?"ناجح":"Success"}</option>
                        <option value="failed">{rtl?"فاشل":"Failed"}</option>
                        <option value="rejected">{rtl?"مرفوض":"Rejected"}</option>
                      </select>
                    </label>
                    <button type="button" className="icon-btn" onClick={loadAccountDeletionEvents}><RefreshCw size={15}/>{rtl?"تحديث السجل":"Refresh log"}</button>
                  </div>
                  {accountDeletionError&&<p className="notice error-notice">{accountDeletionError}</p>}
                  {accountDeletionEvents.length?<div style={{overflowX:"auto"}}><table className="admin-data-table" style={{width:"100%",borderCollapse:"collapse",minWidth:680}}><thead><tr><th>{rtl?"الرقم المرجعي":"Reference"}</th><th>{rtl?"نوع العملية":"Event"}</th><th>{rtl?"الحالة":"Status"}</th><th>{rtl?"سبب الفشل/الرفض":"Reason"}</th><th>{rtl?"إشعار الإدارة":"Admin notification"}</th><th>{rtl?"التاريخ":"Date"}</th></tr></thead><tbody>{accountDeletionEvents.filter(item=>accountDeletionFilter==="all"||item.status===accountDeletionFilter).map(item=><tr key={item.id}><td dir="ltr">{item.event_ref||"—"}</td><td>{item.event_type||"—"}</td><td>{item.status||"—"}</td><td>{item.reason_code||"—"}</td><td>{item.details?.email_notification==="sent"?(rtl?"تم الإرسال":"Sent"):item.details?.email_notification==="failed"?(rtl?"فشل الإرسال":"Failed"):item.details?.email_notification==="not_configured"?(rtl?"غير مهيأ":"Not configured"):"—"}</td><td>{new Date(item.created_at).toLocaleString(rtl?"ar":"en")}</td></tr>)}</tbody></table></div>:<p className="small-note">{rtl?"لا توجد عمليات حذف حسابات مسجلة حتى الآن.":"No account deletion events recorded yet."}</p>}
                </section>

                <section className="admin-audit-panel customer-reviews-admin-panel">
                  <div className="admin-panel-heading"><h3>{rtl?"تقييمات وآراء العملاء":"Customer ratings"}</h3><span>{adminReviews.length} {rtl?"تقييم":"ratings"}</span></div>
                  <div className="admin-review-summary"><strong>{adminReviews.length?(adminReviews.reduce((sum,item)=>sum+Number(item.rating||0),0)/adminReviews.length).toFixed(1):"—"}</strong><span>★★★★★</span><small>{rtl?"متوسط التقييم":"Average rating"}</small><button type="button" className="icon-btn" onClick={loadAdminReviews}><RefreshCw size={15}/>{rtl?"تحديث":"Refresh"}</button></div>
                  <div className="admin-products-toolbar" style={{alignItems:"center",flexWrap:"wrap"}}>
                    <label style={{display:"flex",alignItems:"center",gap:8}}><input type="checkbox" checked={adminReviews.length>0&&selectedReviewIds.length===adminReviews.length} onChange={e=>setSelectedReviewIds(e.target.checked?adminReviews.map(item=>item.id):[])} disabled={!adminReviews.length||reviewDeleting}/>{rtl?"تحديد الكل":"Select all"}</label>
                    <span className="small-note">{rtl?`تم تحديد ${selectedReviewIds.length} من ${adminReviews.length}`:`${selectedReviewIds.length} of ${adminReviews.length} selected`}</span>
                    <button type="button" className="danger-btn" onClick={deleteSelectedReviews} disabled={!selectedReviewIds.length||reviewDeleting}><Trash2 size={15}/>{reviewDeleting?(rtl?"جارٍ الحذف...":"Deleting..."):(rtl?`حذف المحدد (${selectedReviewIds.length})`:`Delete selected (${selectedReviewIds.length})`)}</button>
                  </div>
                  {reviewDeleteNotice&&<p className="notice">{reviewDeleteNotice}</p>}
                  {adminReviewsError&&<p className="notice error-notice">{adminReviewsError}</p>}
                  {adminReviews.length?<div className="admin-review-list">{adminReviews.map(item=><article key={item.id}><div style={{display:"flex",gap:10,alignItems:"flex-start"}}><input type="checkbox" aria-label={rtl?"تحديد تقييم":"Select review"} checked={selectedReviewIds.includes(item.id)} onChange={e=>setSelectedReviewIds(current=>e.target.checked?[...current,item.id]:current.filter(id=>id!==item.id))} disabled={reviewDeleting}/><div><b>{item.name}</b><small>{item.email}</small><time>{new Date(item.created_at).toLocaleString(rtl?"ar":"en")}</time><p className="admin-review-comment">{item.comment}</p></div></div><span>{"★".repeat(Number(item.rating))}{"☆".repeat(5-Number(item.rating))}</span></article>)}</div>:<p className="small-note">{rtl?"لا توجد تقييمات حتى الآن.":"No ratings yet."}</p>}
                </section>

                <section className="admin-audit-panel support-admin-panel"><div className="admin-panel-heading"><h3><MessageCircle size={17}/> {rtl ? "الدردشة الفنية" : "Support inbox"}</h3><span>{adminSupportList.length} {rtl ? "محادثة" : "chats"}</span></div><div className="support-admin-layout"><div className="support-conversation-list">{adminSupportError && <p className="support-attachment-error">{adminSupportError}</p>}{adminSupportList.map(chat => <div className={`support-conversation-row ${adminSupportSelected === chat.id ? "active" : ""}`} key={chat.id}><button type="button" className="support-conversation-item" onClick={() => setAdminSupportSelected(chat.id)} aria-current={adminSupportSelected === chat.id ? "true" : undefined}><b>{chat.customer_name || "زائر"}</b><small>{chat.customer_phone || "—"} · {new Date(chat.updated_at).toLocaleString()}</small><span>{chat.last_message || ""}</span></button><button type="button" className="support-delete-btn" title={rtl ? "حذف المحادثة" : "Delete conversation"} aria-label={rtl ? "حذف المحادثة" : "Delete conversation"} onClick={() => deleteAdminSupportConversation(chat)} disabled={Boolean(adminSupportDeleting)}><Trash2 size={15}/>{adminSupportDeleting === chat.id ? (rtl ? "جارٍ الحذف" : "Deleting") : (rtl ? "حذف" : "Delete")}</button></div>)}{!adminSupportList.length && <p className="small-note">{rtl ? "لا توجد محادثات حتى الآن." : "No conversations yet."}</p>}</div><div className="support-admin-chat">{adminSupportSelected ? <><div className="support-messages">{adminSupportError && <p className="support-attachment-error">{adminSupportError}</p>}{adminSupportMessages.map(m => <div key={m.id} className={`support-message ${m.sender === "admin" ? "mine" : m.sender === "bot" ? "bot" : "theirs"}`}><small>{m.sender === "admin" ? (rtl ? "الإدارة" : "Admin") : m.sender === "bot" ? (rtl ? "المساعد الآلي" : "Elmasom assistant") : (rtl ? "العميل" : "Customer")}</small><p>{m.message}</p>{m.attachment_url && (m.attachment_type === "image" ? <a href={m.attachment_url} target="_blank" rel="noreferrer"><img className="support-attachment-image" src={m.attachment_url} alt={m.attachment_name || "مرفق"} /></a> : <><audio controls preload="metadata" playsInline src={m.attachment_url} /><a className="support-audio-fallback" href={m.attachment_url} target="_blank" rel="noreferrer">{rtl ? "فتح / تنزيل التسجيل الصوتي" : "Open / download audio"}</a></>)}{m.attachment_error && <small className="support-attachment-error">{rtl ? "تعذر فتح المرفق حالياً." : "Attachment unavailable right now."}</small>}<time>{new Date(m.created_at).toLocaleString()}</time></div>)}</div><form className="support-compose support-compose-rich" onSubmit={sendAdminSupport}><textarea value={adminSupportDraft} onChange={e => setAdminSupportDraft(e.target.value)} placeholder={rtl ? "اكتب ردك للعميل..." : "Reply to customer..."} maxLength={2000}/><div className="support-tools"><label className="icon-btn"><Upload size={15}/>إرفاق<input type="file" accept="image/*,audio/*" hidden onChange={e => setSupportFile(e.target.files?.[0] || null)}/></label><button type="button" className="icon-btn" onClick={toggleSupportRecording}>{supportRecording ? "إيقاف التسجيل" : "🎙️ تسجيل صوتي"}</button>{supportFile && <small>{supportFile.name}</small>}<button className="gold-btn" disabled={adminSupportSending || (!adminSupportDraft.trim() && !supportFile) || supportRecording}><Send size={15}/>{rtl ? "رد" : "Reply"}</button></div></form></> : <p className="small-note">{rtl ? "اختر محادثة للرد على العميل." : "Select a conversation to reply."}</p>}</div></div></section>
                <section className="admin-report-grid">
                  <div><small>{rtl ? "إجمالي الطلبات" : "Orders"}</small><strong>{adminOrders.length}</strong></div><div><small>{rtl ? "طلبات مدفوعة" : "Paid orders"}</small><strong>{paidOrders.length}</strong></div><div><small>{rtl ? "إيراد مدفوع (USD)" : "Paid revenue (USD)"}</small><strong>${paidRevenueUsd.toFixed(2)}</strong></div><div><small>{rtl ? "طلبات مفتوحة" : "Open orders"}</small><strong>{adminOrders.filter(o => ["pending","confirmed","processing","shipped"].includes(o.status)).length}</strong></div>
                </section>
                <section className="admin-audit-panel"><div className="admin-panel-heading"><h3>{rtl ? "تنبيهات المخزون المنخفض" : "Low stock alerts"}</h3><span>{lowStockProducts.length}</span></div>{!showProductsAdmin ? <p className="small-note">{rtl ? "افتح إدارة المنتجات لتحميل بيانات المخزون." : "Open product management to load stock levels."}</p> : (lowStockProducts.length ? lowStockProducts.map(p => <p className="stock-alert-row" key={p.id}><b>{p.name}</b><span>{rtl ? "المتبقي " : "Left "}{p.stock}</span></p>) : <p className="small-note">{rtl ? "لا توجد منتجات نشطة بمخزون منخفض (5 أو أقل)." : "No active products have low stock (5 or fewer)."}</p>)}</section>
                <section className="admin-audit-panel"><div className="admin-panel-heading"><h3>{rtl ? "سجل نشاط الإدارة" : "Admin activity log"}</h3><span>{adminActivity.length}</span></div>{adminActivity.length ? adminActivity.map(x => <p className="audit-row" key={x.id}><b>{x.entity_type} · {x.action}</b><span>{new Date(x.created_at).toLocaleString()}</span><small>{JSON.stringify(x.changes)}</small></p>) : <p className="small-note">{rtl ? "لا توجد تغييرات مسجلة بعد." : "No activity recorded yet."}</p>}</section>
                <div className="admin-products-toolbar">
                  <button className="gold-btn" type="button" onClick={() => { setShowProductsAdmin(v => !v); if (!showProductsAdmin) loadAdminProducts(); }}>
                    <Store size={16} />{rtl ? "إدارة المنتجات" : "Manage products"}
                  </button>
                  <button className="icon-btn" type="button" onClick={() => loadAdminProducts()} disabled={productSaving}>
                    <RefreshCw size={15} />{rtl ? "تحديث المنتجات" : "Refresh products"}
                  </button>
                </div>
                {showProductsAdmin && (
                  <section className="product-admin-panel">
                    <h3>{rtl ? "إضافة وتعديل المنتجات" : "Add and edit products"}</h3>
                    <form className="checkout-form" onSubmit={saveProduct}>
                      <label>{rtl ? "اسم المنتج بالعربية" : "Product name (Arabic)"}
                        <input required maxLength={160} value={productForm.name} onChange={e => setProductForm(v => ({ ...v, name: e.target.value }))} />
                      </label>
                      <label>{rtl ? "وصف المنتج بالعربية" : "Product description (Arabic)"}
                        <textarea rows={2} maxLength={1200} value={productForm.description} onChange={e => setProductForm(v => ({ ...v, description: e.target.value }))} />
                      </label>
                      <label>{rtl ? "اسم المنتج بالإنجليزية" : "Product name (English)"}
                        <input maxLength={160} value={productForm.name_en} onChange={e => setProductForm(v => ({ ...v, name_en: e.target.value }))} />
                      </label>
                      <label>{rtl ? "وصف المنتج بالإنجليزية" : "Product description (English)"}
                        <textarea rows={2} maxLength={1200} value={productForm.description_en} onChange={e => setProductForm(v => ({ ...v, description_en: e.target.value }))} />
                      </label>
                      <div className="product-admin-grid">
                        <label>{rtl ? "السعر بالدولار" : "Price (USD)"}
                          <input type="number" required min="0" step="0.01" value={productForm.price_usd} onChange={e => setProductForm(v => ({ ...v, price_usd: e.target.value }))} />
                        </label>
                        <label>{rtl ? "الكمية بالمخزون" : "Stock quantity"}
                          <input type="number" required min="0" step="1" value={productForm.stock} onChange={e => setProductForm(v => ({ ...v, stock: e.target.value }))} />
                        </label>
                      </div>
                      <label>{rtl ? "القسم" : "Category"}
                        <select value={productForm.category_id} onChange={e => setProductForm(v => ({ ...v, category_id: e.target.value }))}>
                          <option value="">{rtl ? "بدون قسم" : "No category"}</option>
                          {categories.map(category => <option key={category.id} value={category.id}>{getCategoryName(category)}</option>)}
                        </select>
                      </label>
                      <label>{rtl ? "المقاسات (افصل بينها بفاصلة)" : "Sizes (comma separated)"}
                        <input placeholder="S, M, L, XL" value={productForm.sizes} onChange={e => setProductForm(v => ({ ...v, sizes: e.target.value }))} />
                      </label>
                      <label>{rtl ? "الألوان (افصل بينها بفاصلة)" : "Colors (comma separated)"}
                        <input placeholder="Black, White, Beige" value={productForm.colors} onChange={e => setProductForm(v => ({ ...v, colors: e.target.value }))} />
                      </label>
                      {productForm.colors.split(",").map(color => color.trim()).filter(Boolean).map(color => (
                        <label key={color}>{rtl ? `صور اللون ${getColorLabel(color)} (اختر 5 صور)` : `${getColorLabel(color)} images (select 5)`}
                          <input type="file" accept="image/*" multiple onChange={e => setProductColorImageFiles(old => ({ ...old, [color]: Array.from(e.target.files || []).slice(0, 5) }))} />
                          <small className="small-note">{(productColorImageFiles[color] || []).length ? `${productColorImageFiles[color].length}/5 ${rtl ? "صور محددة" : "images selected"}` : (rtl ? "ارفع 5 صور مختلفة لهذا اللون حتى تتغير صور المعرض عند اختياره." : "Upload five views for this color; the gallery changes when it is selected.")}</small>
                        </label>
                      ))}
                      <label>{rtl ? "صور المنتج (حتى 8 ميجابايت للصورة)" : "Product images (up to 8 MB each)"}
                        <input type="file" accept="image/*" multiple onChange={e => setProductImageFiles(Array.from(e.target.files || []))} />
                      </label>
                      <label className="admin-active-toggle">
                        <input type="checkbox" checked={productForm.is_active} onChange={e => setProductForm(v => ({ ...v, is_active: e.target.checked }))} />
                        {rtl ? "عرض المنتج في المتجر" : "Show product in storefront"}
                      </label>
                      <div className="product-admin-actions">
                        <button className="gold-btn" type="submit" disabled={productSaving}>{productSaving ? "..." : editingProductId ? (rtl ? "حفظ التعديلات" : "Save changes") : (rtl ? "إضافة المنتج" : "Add product")}<Upload size={15} /></button>
                        {editingProductId && <button className="icon-btn" type="button" onClick={resetProductForm}>{rtl ? "إلغاء التعديل" : "Cancel edit"}</button>}
                      </div>
                    </form>
                    <h3>{rtl ? "المنتجات الحالية" : "Current products"} ({adminProducts.length})</h3>
                    {adminProducts.map(product => (
                      <div className="admin-product-row" key={product.id}>
                        <img src={product.image_urls?.[0] || showcase} alt={getProductName(product)} onError={e => { e.currentTarget.onerror = null; e.currentTarget.src = showcase; }} />
                        <div className="admin-product-details">
                          <b>{getProductName(product)}</b>
                          <span>${Number(product.price_usd).toFixed(2)} · {rtl ? "الكمية" : "Stock"}: {product.stock}</span>
                          <span>{product.is_active ? (rtl ? "ظاهر" : "Active") : (rtl ? "مخفي" : "Hidden")}</span>
                        </div>
                        <button className="icon-btn" type="button" title={rtl ? "تعديل" : "Edit"} onClick={() => editProduct(product)}><Pencil size={15} /></button>
                        <button className="danger-btn" type="button" title={rtl ? "حذف" : "Delete"} onClick={() => deleteProduct(product)} disabled={productSaving}><Trash2 size={15} /></button>
                      </div>
                    ))}
                    {productSaving && <p className="small-note">{rtl ? "جارٍ تنفيذ العملية..." : "Working..."}</p>}
                  </section>
                )}

                <label>{adminText.filter}
                  <select value={adminStatusFilter} onChange={e => setAdminStatusFilter(e.target.value)}>
                    <option value="all">{adminText.all}</option>
                    {orderStatuses.map(status => <option key={status} value={status}>{currentStatusLabels[status]}</option>)}
                  </select>
                </label>

                {adminError && <p className="notice error-notice">{adminError}</p>}
                {adminLoading && <p className="notice">{t.adminLoading}</p>}
                {!adminLoading && visibleOrders.length === 0 && <p className="notice">{adminText.noOrders}</p>}

                {visibleOrders.map(order => {
                  const items = adminItems[order.id] || [];
                  const payments = adminPayments[order.id] || [];
                  const payment = payments[0];
                  const feeIsSet = order.delivery_fee_usd !== null && order.delivery_fee_usd !== undefined;
                  const paymentAlreadyPaid = payments.some(p => p.status === "paid");
                  const canCancel = ["pending", "confirmed", "processing"].includes(order.status) && !paymentAlreadyPaid;

                  return (
                    <section className="order-card" key={order.id}>
                      <div className="order-card-head">
                        <strong>#{order.order_number}</strong>
                        <span>{new Date(order.created_at).toLocaleString()}</span>
                      </div>

                      <div className="order-info">
                        <b>{adminText.customer}</b>
                        <p>{order.customer_name}</p>
                        <p>{order.customer_phone}</p>
                        <p>{order.customer_email || "—"}</p>
                      </div>

                      <div className="order-info">
                        <b>{adminText.address}</b>
                        <p>{order.delivery_city || ""} - {order.delivery_address}</p>
                      </div>

                      <div className="order-info">
                        <b>{adminText.items}</b>
                        {items.map(item => (
                          <p key={item.id}>{item.product_name} · {item.size || "—"} · {item.color || "—"} · {item.quantity} × ${Number(item.unit_price_usd).toFixed(2)}</p>
                        ))}
                      </div>

                      <div className="order-summary">
                        <p>{adminText.subtotal}: ${Number(order.subtotal_usd).toFixed(2)}</p>
                        {Number(order.discount_usd || 0) > 0 && <p>{rtl ? "الخصم" : "Discount"} ({order.coupon_code || "—"}): −${Number(order.discount_usd).toFixed(2)}</p>}
                        <p>{adminText.fee}: {feeIsSet ? `$${Number(order.delivery_fee_usd).toFixed(2)}` : adminText.deliveryPending}</p>
                        <strong>{adminText.total}: {feeIsSet ? `$${Number(order.total_usd).toFixed(2)}` : adminText.deliveryPending}</strong>
                        {feeIsSet && order.currency === "SSP" && order.total_local != null && <p>SSP {Number(order.total_local).toLocaleString()}</p>}
                      </div>

                      <label>{adminText.fee}
                        <input type="number" min="0" step="0.01" value={adminFees[order.id] ?? ""} disabled={order.status === "cancelled"} onChange={e => setAdminFees(old => ({ ...old, [order.id]: e.target.value }))} placeholder="0.00" />
                      </label>

                      <button className="gold-btn full" disabled={adminUpdating === order.id || order.status === "cancelled" || paymentAlreadyPaid} onClick={() => saveDeliveryFee(order)}>
                        {adminUpdating === order.id ? "..." : adminText.saveFee}
                      </button>

                      <label>{adminText.status}
                        <select value={order.status} disabled={adminUpdating === order.id || order.status === "cancelled"} onChange={e => updateOrderStatus(order, e.target.value)}>
                          {orderStatuses.filter(status => status !== "cancelled").map(status => (
                            <option key={status} value={status}>{currentStatusLabels[status]}</option>
                          ))}
                        </select>
                      </label>

                      {order.status === "cancelled" && (
                        <>
                          <p className="notice">{adminText.cancelledNotice}</p>
                          <button className="danger-btn" disabled={adminUpdating === order.id || paymentAlreadyPaid} onClick={() => deleteCancelledOrder(order)}>
                            <XCircle size={16} />{adminText.deleteCancelled}
                          </button>
                        </>
                      )}

                      <div className="order-info">
                        <b>{rtl ? "طريقة الدفع" : "Payment method"}:</b>{" "}
                        {order.payment_method === "cash_on_delivery" ? t.cash :
                          order.payment_method === "bank_transfer" ? t.bank :
                          order.payment_method === "mobile_money" ? t.mobile :
                          order.payment_method === "binance_pay" ? "Binance Pay" :
                          order.payment_method === "usdt_trc20" ? "USDT (TRC20)" : order.payment_method || "—"}
                      </div>

                      <div className="order-info">
                        <b>{adminText.payment}:</b>{" "}
                        {payment ? (currentPaymentLabels[payment.status] || payment.status) : "—"}
                      </div>
                      {(adminReceipts[order.id] || []).length > 0 && (
                        <div className="order-info">
                          <b>إثباتات الدفع ({adminReceipts[order.id].length})</b>
                          {adminReceipts[order.id].map((receipt, index) => (
                            <div className="receipt-admin-item" key={receipt.id}>
                              <button className="icon-btn" type="button" onClick={() => openPaymentReceipt(receipt.object_path)}>
                                <Upload size={15}/> عرض إيصال الدفع {index + 1} · {new Date(receipt.created_at).toLocaleString()}
                              </button>
                              {receipt.note && <p className="small-note">تعليق العميل: {receipt.note}</p>}
                            </div>
                          ))}
                        </div>
                      )}

                      {canCancel && (
                        <button className="danger-btn" disabled={adminUpdating === order.id} onClick={() => cancelOrder(order)}>
                          {adminUpdating === order.id ? <RefreshCw size={16} /> : <XCircle size={16} />}
                          {adminText.cancelOrder}
                        </button>
                      )}

                      {payments.some(p => p.status === "paid") && order.status !== "cancelled" && (
                        <p className="notice error-notice">{adminText.paidCancelNotice}</p>
                      )}

                      {payments.some(p => p.status === "pending") && feeIsSet && order.status !== "cancelled" && (
                        <button className="gold-btn full" disabled={adminUpdating === order.id} onClick={() => confirmPayment(order)}>
                          <CheckCircle size={16} />{adminText.markPaid}
                        </button>
                      )}
                    </section>
                  );
                })}              </div>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}

export default App;
