
import React from "react";
import { useEffect, useMemo, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import {
  ShoppingBag,
  Globe,
  Search,
  X,
  Plus,
  Minus,
  MessageCircle,
  LockKeyhole,
  LogOut,
  ClipboardList,
  RefreshCw,
  CheckCircle
} from "lucide-react";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase = supabaseUrl && supabaseKey
  ? createClient(supabaseUrl, supabaseKey)
  : null;

const showcase =
  "https://ncpuhzhitamycnfsvosh.supabase.co/storage/v1/object/public/products/Elmasom%20Store%20Premium%20T-Shirt%20Showcase.png";

const copy = {
  en: {
    announcement: "DELIVERY FEE BASED ON YOUR LOCATION",
    nav: ["Home", "Shop", "About", "Contact"],
    heroEyebrow: "NEW COLLECTION",
    heroTitle: "Wear confidence.\nLive your style.",
    heroText: "Thoughtfully selected essentials, made for everyday comfort.",
    shopNow: "SHOP THE COLLECTION",
    discover: "DISCOVER ELMASOM",
    collection: "Featured collection",
    collectionSub: "A first look at what’s in store.",
    loading: "Loading products…",
    noProducts: "Our collection is being prepared. Please check back soon.",
    setup: "Connect your Supabase settings to load live products.",
    add: "Add to bag",
    currency: "Currency",
    bag: "Your bag",
    empty: "Your bag is empty.",
    subtotal: "Products subtotal",
    checkout: "Continue to checkout",
    checkoutNote: "Delivery fee will be calculated according to your location. This is not the final amount.",
    story: "Your style. Your identity.",
    storyText: "Elmasom Store brings together everyday essentials with a focus on comfort, quality and confident style.",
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
    size: "Size"
  },
  ar: {
    announcement: "رسوم التوصيل تُحدد حسب موقعك",
    nav: ["الرئيسية", "المتجر", "من نحن", "تواصل معنا"],
    heroEyebrow: "التشكيلة الجديدة",
    heroTitle: "ارتدِ بثقة.\nوعِش أسلوبك.",
    heroText: "اختيارات مميزة تجمع الراحة والجودة لتناسب يومك.",
    shopNow: "تسوق التشكيلة",
    discover: "اكتشف Elmasom",
    collection: "منتجات مختارة",
    collectionSub: "اكتشف أول منتجات متجرنا.",
    loading: "جارٍ تحميل المنتجات…",
    noProducts: "نجهز تشكيلتنا حالياً. يرجى العودة قريباً.",
    setup: "اربط إعدادات Supabase لعرض المنتجات الفعلية.",
    add: "أضف للسلة",
    currency: "العملة",
    bag: "سلة التسوق",
    empty: "سلة التسوق فارغة.",
    subtotal: "مجموع المنتجات",
    checkout: "متابعة الطلب",
    checkoutNote: "رسوم التوصيل ستُحسب حسب موقعك. هذا المبلغ ليس الإجمالي النهائي.",
    story: "أسلوبك. هويتك.",
    storyText: "يجمع Elmasom Store أساسيات الأناقة اليومية مع التركيز على الراحة والجودة والثقة.",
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
    size: "المقاس"
  }
};

const initialForm = {
  customer_name: "",
  customer_phone: "",
  customer_email: "",
  delivery_city: "",
  delivery_address: "",
  payment_method: "cash_on_delivery"
};

export default function App() {
  const   [adminOpen, setAdminOpen] = useState(false);
  const [adminEmail, setAdminEmail] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [adminUser, setAdminUser] = useState(null);
  const [adminLoading, setAdminLoading] = useState(false);
  const [adminError, setAdminError] = useState("");
  const [adminAllowed, setAdminAllowed] = useState(false);
    const [adminOrders, setAdminOrders] = useState([]);
  const [adminItems, setAdminItems] = useState({});
  const [adminStatusFilter, setAdminStatusFilter] = useState("all");
  const [adminUpdating, setAdminUpdating] = useState(null);
  const [lang, setLang] = useState("ar");
  const [currency, setCurrency] = useState("USD");
  const [products, setProducts] = useState([]);
  const [rate, setRate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [cart, setCart] = useState([]);
  const [selectedOptions, setSelectedOptions] = useState({});
  const [bagOpen, setBagOpen] = useState(false);
  const [error, setError] = useState("");
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [checkoutError, setCheckoutError] = useState("");
  const [checkoutForm, setCheckoutForm] = useState(initialForm);
  const [requestId, setRequestId] = useState(null);
  const [orderResult, setOrderResult] = useState(null);
  async function adminLogin(e) {
    e.preventDefault();

    if (!supabase) return;

    setAdminLoading(true);
    setAdminError("");

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: adminEmail.trim(),
        password: adminPassword,
      });

      if (error) throw error;

      const { data: allowed, error: roleError } =
        await supabase.rpc("is_admin");

      if (roleError) throw roleError;

      if (allowed !== true) {
        await supabase.auth.signOut();
        throw new Error("ليس لديك صلاحية الدخول إلى لوحة الإدارة");
      }

      setAdminUser(data.user);
      setAdminAllowed(true);
      setAdminPassword("");
      setAdminOpen(true);
    } catch (err) {
      setAdminError(err.message || "تعذر تسجيل الدخول");
    } finally {
      setAdminLoading(false);
    }
  }
  const t = copy[lang];
  const rtl = lang === "ar";

  useEffect(() => {
    let alive = true;

    async function load() {
      if (!supabase) {
        setLoading(false);
        setError("setup");
        return;
      }

      const [p, r] = await Promise.all([
        supabase.from("products")
          .select("id,name,description,price_usd,stock,image_urls,sizes,colors")
          .eq("is_active", true)
          .order("created_at", { ascending: false }),

        supabase.from("exchange_rates")
          .select("usd_to_ssp")
          .eq("is_active", true)
          .order("updated_at", { ascending: false })
          .limit(1)
          .maybeSingle()
      ]);

      if (!alive) return;

      if (p.error) setError(p.error.message);
      else setProducts(p.data || []);

      if (!r.error && r.data) setRate(Number(r.data.usd_to_ssp));

      setLoading(false);
    }

    load();
    return () => { alive = false; };
  }, []);

  const filtered = useMemo(
    () => products.filter(p =>
      (p.name || "").toLowerCase().includes(query.toLowerCase())
    ),
    [products, query]
  );

  const totalUsd = cart.reduce(
    (sum, item) => sum + Number(item.price_usd) * item.qty,
    0
  );

  const money = (usd) =>
    currency === "SSP"
      ? rate
        ? `SSP ${(usd * rate).toLocaleString(undefined, { maximumFractionDigits: 0 })}`
        : t.rateMissing
      : `$${Number(usd).toFixed(2)}`;

  function add(p) {
    if (Number(p.stock) <= 0) return;

    const options = selectedOptions[p.id] || {};

    if (!options.color || !options.size) {
      alert(lang === "ar"
        ? "يرجى اختيار اللون والمقاس أولاً"
        : "Please select a color and size first");
      return;
    }

    const totalInCart = cart
      .filter(x => x.id === p.id)
      .reduce((sum, x) => sum + x.qty, 0);

    if (totalInCart >= Number(p.stock)) {
      alert(lang === "ar"
        ? "وصلت إلى الحد الأقصى للمخزون المتاح"
        : "Maximum available stock reached");
      return;
    }

    const cartId = `${p.id}-${options.color}-${options.size}`;

    setCart(old => {
      const found = old.find(x => x.cartId === cartId);

      if (found) {
        return old.map(x =>
          x.cartId === cartId ? { ...x, qty: x.qty + 1 } : x
        );
      }

      return [
        ...old,
        {
          ...p,
          cartId,
          selectedColor: options.color,
          selectedSize: options.size,
          qty: 1
        }
      ];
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

      return old.map(x =>
        x.cartId === cartId
          ? {
              ...x,
              qty: delta > 0
                ? Math.min(x.qty + delta, maxQty)
                : Math.max(1, x.qty + delta)
            }
          : x
      );
    });
  }

  function updateForm(field, value) {
    setCheckoutForm(old => ({ ...old, [field]: value }));
  }

  function openCheckout() {
    if (!cart.length) return;
    setCheckoutError("");
    setOrderResult(null);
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

    if (
      form.customer_name.trim().length < 2 ||
      form.customer_phone.trim().length < 5 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.customer_email.trim()) ||
      form.delivery_city.trim().length < 2 ||
      form.delivery_address.trim().length < 5
    ) {
      setCheckoutError(t.required);
      return;
    }

    if (!supabase) {
      setCheckoutError(t.genericError);
      return;
    }

    setCheckoutLoading(true);

    // Keep the same request ID if the network fails and the customer retries.
    const currentRequestId = requestId || crypto.randomUUID();
    if (!requestId) setRequestId(currentRequestId);

    const payload = {
      client_request_id: currentRequestId,
      customer_name: form.customer_name.trim(),
      customer_phone: form.customer_phone.trim(),
      customer_email: form.customer_email.trim(),
      delivery_city: form.delivery_city.trim(),
      delivery_address: form.delivery_address.trim(),
      currency,
      payment_method: form.payment_method,
      items: cart.map(item => ({
        product_id: item.id,
        quantity: item.qty,
        size: item.selectedSize,
        color: item.selectedColor
      }))
    };

    try {
      const { data, error: functionError } =
        await supabase.functions.invoke("create-order", {
          body: payload
        });

      if (functionError) {
        throw functionError;
      }

      if (!data || data.success !== true || !data.order_number) {
        throw new Error(data?.error || t.genericError);
      }

      setOrderResult(data);
      setCart([]);
      setRequestId(null);
      setCheckoutForm(initialForm);
      setProducts(old => old.map(p => {
        const ordered = cart
          .filter(item => item.id === p.id)
          .reduce((sum, item) => sum + item.qty, 0);

        return { ...p, stock: Math.max(0, Number(p.stock) - ordered) };
      }));
    } catch (err) {
      console.error("Checkout error:", err);
      setCheckoutError(err?.message || t.genericError);
    } finally {
      setCheckoutLoading(false);
    }
  }

  return (
    <div dir={rtl ? "rtl" : "ltr"} className={rtl ? "app rtl" : "app"}>
      <div className="announcement">{t.announcement}</div>

      <header className="header">
        <a className="brand" href="#home">
          <span className="crown">♛</span>
          <span>Elmasom <b>Store</b></span>
        </a>

        <nav>
          {t.nav.map((n, i) => (
            <a key={n} href={["#home", "#shop", "#about", "#contact"][i]}>
              {n}
            </a>
          ))}
        </nav>

        <div className="actions">
          <button
            className="icon-btn"
            aria-label="Toggle language"
            onClick={() => setLang(lang === "ar" ? "en" : "ar")}
          >
            <Globe size={17} />
            <span>{lang === "ar" ? "EN" : "عربي"}</span>
          </button>

          <select
            aria-label={t.currency}
            value={currency}
            onChange={e => setCurrency(e.target.value)}
          >
            <option value="USD">USD $</option>
            <option value="SSP">SSP</option>
          </select>

          <button className="icon-btn bag-btn" onClick={() => setBagOpen(true)}>
            <ShoppingBag size={19} />
            <span>{cart.reduce((s, x) => s + x.qty, 0)}</span>
          </button>
        </div>
      </header>

      <main>
        <section className="hero" id="home">
          <div className="hero-copy">
            <div className="eyebrow"><span /> {t.heroEyebrow}</div>
            <h1>{t.heroTitle}</h1>
            <p>{t.heroText}</p>
            <a className="gold-btn" href="#shop">{t.shopNow}</a>
          </div>

          <div className="hero-image">
            <img src={showcase} alt="Elmasom Store premium cotton T-shirt collection" />
          </div>
        </section>

        <section className="collection section" id="shop">
          <div className="section-head">
            <div>
              <div className="eyebrow">{t.discover}</div>
              <h2>{t.collection}</h2>
              <p>{t.collectionSub}</p>
            </div>

            <label className="search">
              <Search size={17} />
              <input
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder={t.search}
              />
            </label>
          </div>

          {loading ? (
            <div className="notice">{t.loading}</div>
          ) : !supabase ? (
            <div className="notice">{t.setup}</div>
          ) : error ? (
            <div className="notice">تعذر تحميل المنتجات: {error}</div>
          ) : filtered.length === 0 ? (
            <div className="notice">{t.noProducts}</div>
          ) : (
            <div className="products">
              {filtered.map(p => (
                <article className="product" key={p.id}>
                  <div className="product-photo">
                    <img
                      src={(p.image_urls && p.image_urls[0]) || showcase}
                      alt={p.name}
                    />
                  </div>

                  <div className="product-info">
                    <div>
                      <h3>{p.name}</h3>
                      <p>{p.description || " "}</p>
                    </div>
                    <strong>{money(p.price_usd)}</strong>
                  </div>

                  <div className="meta">
                    <span>{t.stock}: {p.stock}</span>
                  </div>

                  <div className="product-options">
                    <label>
                      {lang === "ar" ? "اختر اللون" : "Choose Color"}
                      <select
                        value={(selectedOptions[p.id] || {}).color || ""}
                        onChange={e => setSelectedOptions(old => ({
                          ...old,
                          [p.id]: {
                            ...old[p.id],
                            color: e.target.value
                          }
                        }))}
                      >
                        <option value="">
                          {lang === "ar" ? "اختر اللون" : "Select color"}
                        </option>
                        {(p.colors || []).map(color => (
                          <option key={color} value={color}>{color}</option>
                        ))}
                      </select>
                    </label>

                    <label>
                      {lang === "ar" ? "اختر المقاس" : "Choose Size"}
                      <select
                        value={(selectedOptions[p.id] || {}).size || ""}
                        onChange={e => setSelectedOptions(old => ({
                          ...old,
                          [p.id]: {
                            ...old[p.id],
                            size: e.target.value
                          }
                        }))}
                      >
                        <option value="">
                          {lang === "ar" ? "اختر المقاس" : "Select size"}
                        </option>
                        {(p.sizes || []).map(size => (
                          <option key={size} value={size}>{size}</option>
                        ))}
                      </select>
                    </label>
                  </div>

                  <button
                    className="add-btn"
                    disabled={Number(p.stock) <= 0}
                    onClick={() => add(p)}
                  >
                    {t.add} <Plus size={16} />
                  </button>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="story section" id="about">
          <div className="story-mark">♛</div>
          <div>
            <div className="eyebrow">ELMASOM STORE</div>
            <h2>{t.story}</h2>
            <p>{t.storyText}</p>
          </div>
        </section>

        <section className="contact section" id="contact">
          <h2>{t.contact}</h2>
          <p>South Sudan</p>
          <a href="https://wa.me/" target="_blank" rel="noreferrer">
            <MessageCircle size={18} /> WhatsApp
          </a>
        </section>
      </main>

      <footer>
        <a className="brand" href="#home">
          <span className="crown">♛</span>
          <span>Elmasom <b>Store</b></span>
        </a>
        <span>{t.footer}</span>
        <span>© {new Date().getFullYear()} Elmasom Store</span>
      </footer>

      {bagOpen && (
        <div
          className="overlay"
          onMouseDown={e => {
            if (e.target === e.currentTarget) setBagOpen(false);
          }}
        >
          <aside className="drawer">
            <div className="drawer-head">
              <h2>{t.bag}</h2>
              <button className="icon-btn" onClick={() => setBagOpen(false)}>
                <X />
              </button>
            </div>

            {cart.length === 0 ? (
              <p className="notice">{t.empty}</p>
            ) : (
              <>
                {cart.map(x => (
                  <div className="cart-row" key={x.cartId}>
                    <img
                      src={(x.image_urls && x.image_urls[0]) || showcase}
                      alt={x.name}
                    />

                    <div className="cart-details">
                      <b>{x.name}</b>
                      <span>{money(x.price_usd)}</span>
                      <span>{t.color}: {x.selectedColor}</span>
                      <span>{t.size}: {x.selectedSize}</span>

                      <div className="qty">
                        <button onClick={() => changeQty(x.cartId, -1)}>
                          <Minus size={14} />
                        </button>
                        <span>{x.qty}</span>
                        <button onClick={() => changeQty(x.cartId, 1)}>
                          <Plus size={14} />
                        </button>
                        <button
                          onClick={() => setCart(old =>
                            old.filter(item => item.cartId !== x.cartId)
                          )}
                          style={{
                            color: "#b42318",
                            background: "#fff1f0",
                            border: "1px solid #f0c5c2",
                            borderRadius: "5px",
                            padding: "6px 10px",
                            marginInlineStart: "10px",
                            cursor: "pointer",
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "5px"
                          }}
                        >
                          <X size={15} />
                          {t.remove}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}

                <div className="cart-total">
                  <span>{t.subtotal}</span>
                  <b>{money(totalUsd)}</b>
                </div>

                <p className="small-note">{t.deliveryNotice}</p>

                <button
                  className="gold-btn full"
                  onClick={openCheckout}
                  disabled={checkoutLoading}
                >
                  {t.checkout}
                </button>
              </>
            )}
          </aside>
        </div>
      )}

      {checkoutOpen && (
        <div
          className="overlay"
          onMouseDown={e => {
            if (e.target === e.currentTarget && !checkoutLoading) {
              setCheckoutOpen(false);
            }
          }}
        >
          <aside className="drawer checkout-drawer">
            <div className="drawer-head">
              <h2>{orderResult ? t.success : t.checkout}</h2>
              {!checkoutLoading && (
                <button
                  className="icon-btn"
                  onClick={() => {
                    setCheckoutOpen(false);
                    setOrderResult(null);
                  }}
                >
                  <X />
                </button>
              )}
            </div>

            {orderResult ? (
              <div className="notice">
                <h3>{t.success}</h3>
                <p>
                  {t.orderNumber}: <strong>{orderResult.order_number}</strong>
                </p>
                <p>
                  {t.subtotal}: <strong>{money(orderResult.subtotal_usd)}</strong>
                </p>
                <p>{t.successNote}</p>
                <button
                  className="gold-btn full"
                  onClick={() => {
                    setCheckoutOpen(false);
                    setBagOpen(false);
                    setOrderResult(null);
                  }}
                >
                  {t.close}
                </button>
              </div>
            ) : (
              <form
                onSubmit={submitOrder}
                style={{ display: "grid", gap: "13px", paddingBottom: "20px" }}
              >
                <label>
                  {t.name}
                  <input
                    required
                    minLength={2}
                    maxLength={120}
                    autoComplete="name"
                    value={checkoutForm.customer_name}
                    onChange={e => updateForm("customer_name", e.target.value)}
                  />
                </label>

                <label>
                  {t.phone}
                  <input
                    required
                    minLength={5}
                    maxLength={40}
                    type="tel"
                    autoComplete="tel"
                    value={checkoutForm.customer_phone}
                    onChange={e => updateForm("customer_phone", e.target.value)}
                  />
                </label>

                <label>
                  {t.email}
                  <input
                    required
                    type="email"
                    maxLength={254}
                    autoComplete="email"
                    value={checkoutForm.customer_email}
                    onChange={e => updateForm("customer_email", e.target.value)}
                  />
                </label>

                <label>
                  {t.city}
                  <input
                    required
                    minLength={2}
                    maxLength={100}
                    autoComplete="address-level2"
                    value={checkoutForm.delivery_city}
                    onChange={e => updateForm("delivery_city", e.target.value)}
                  />
                </label>

                <label>
                  {t.address}
                  <textarea
                    required
                    minLength={5}
                    maxLength={500}
                    rows={3}
                    autoComplete="street-address"
                    value={checkoutForm.delivery_address}
                    onChange={e => updateForm("delivery_address", e.target.value)}
                  />
                </label>

                <label>
                  {t.payment}
                  <select
                    required
                    value={checkoutForm.payment_method}
                    onChange={e => updateForm("payment_method", e.target.value)}
                  >
                    <option value="cash_on_delivery">{t.cash}</option>
                    <option value="bank_transfer">{t.bank}</option>
                    <option value="mobile_money">{t.mobile}</option>
                    <option value="binance_pay">{t.binance}</option>
                    <option value="usdt_trc20">{t.usdt}</option>
                  </select>
                </label>

                <label>
                  {t.currencyLabel}
                  <select
                    value={currency}
                    onChange={e => setCurrency(e.target.value)}
                  >
                    <option value="USD">USD $</option>
                    <option value="SSP">SSP</option>
                  </select>
                </label>

                <div className="cart-total">
                  <span>{t.subtotal}</span>
                  <strong>{money(totalUsd)}</strong>
                </div>

                <p className="small-note">{t.deliveryNotice}</p>

                {checkoutError && (
                  <p className="notice" style={{ color: "#b42318" }}>
                    {checkoutError}
                  </p>
                )}

                <button
                  className="gold-btn full"
                  type="submit"
                  disabled={checkoutLoading || cart.length === 0}
                >
                  {checkoutLoading ? t.sending : t.sendOrder}
                </button>
              </form>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}
