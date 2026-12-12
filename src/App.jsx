import React from 'react';
import { useEffect, useMemo, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import { ShoppingBag, Globe, Search, Menu, X, Plus, Minus, Instagram, MessageCircle } from "lucide-react";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase = supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null;
const showcase = "https://ncpuhzhitamycnfsvosh.supabase.co/storage/v1/object/public/products/Elmasom%20Store%20Premium%20T-Shirt%20Showcase.png";

const copy = {
  en: {
    announcement: "FREE DELIVERY IN JUBA ON SELECTED ORDERS",
    nav: ["Home", "Shop", "About", "Contact"],
    heroEyebrow: "NEW COLLECTION",
    heroTitle: "Wear confidence.\nLive your style.",
    heroText: "Thoughtfully selected essentials, made for everyday comfort.",
    shopNow: "SHOP THE COLLECTION", discover: "DISCOVER ELmasom",
    collection: "Featured collection", collectionSub: "A first look at what’s in store.",
    loading: "Loading products…", noProducts: "Our collection is being prepared. Please check back soon.",
    setup: "Connect your Supabase settings to load live products.",
    add: "Add to bag", added: "Added", sizes: "Sizes", colors: "Colors",
    currency: "Currency", bag: "Your bag", empty: "Your bag is empty.",
    subtotal: "Subtotal", checkout: "Continue to checkout",
    checkoutNote: "Online order submission is being securely connected. Contact us to place an order today.",
    story: "Your style. Your identity.", storyText: "Elmasom Store brings together everyday essentials with a focus on comfort, quality and confident style.",
    contact: "Get in touch", footer: "South Sudan · USD / SSP",
    search: "Search products", stock: "In stock", unavailable: "Out of stock",
    rateMissing: "Exchange rate not set"
  },
  ar: {
    announcement: "توصيل مجاني داخل جوبا على طلبات مختارة",
    nav: ["الرئيسية", "المتجر", "من نحن", "تواصل معنا"],
    heroEyebrow: "التشكيلة الجديدة",
    heroTitle: "ارتدِ بثقة.\nوعِش أسلوبك.",
    heroText: "اختيارات مميزة تجمع الراحة والجودة لتناسب يومك.",
    shopNow: "تسوق التشكيلة", discover: "اكتشف Elmasom",
    collection: "منتجات مختارة", collectionSub: "اكتشف أول منتجات متجرنا.",
    loading: "جارٍ تحميل المنتجات…", noProducts: "نجهز تشكيلتنا حالياً. يرجى العودة قريباً.",
    setup: "اربط إعدادات Supabase لعرض المنتجات الفعلية.",
    add: "أضف للسلة", added: "تمت الإضافة", sizes: "المقاسات", colors: "الألوان",
    currency: "العملة", bag: "سلة التسوق", empty: "سلة التسوق فارغة.",
    subtotal: "المجموع", checkout: "متابعة الطلب",
    checkoutNote: "نعمل على تفعيل إرسال الطلبات بشكل آمن. تواصل معنا للطلب حالياً.",
    story: "أسلوبك. هويتك.", storyText: "يجمع Elmasom Store أساسيات الأناقة اليومية مع التركيز على الراحة والجودة والثقة.",
    contact: "تواصل معنا", footer: "جنوب السودان · USD / SSP",
    search: "ابحث عن المنتجات", stock: "متوفر", unavailable: "غير متوفر",
    rateMissing: "لم يتم تحديد سعر الصرف"
  }
};

export default function App() {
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
  const t = copy[lang];
  const rtl = lang === "ar";

  useEffect(() => {
    let alive = true;
    async function load() {
      if (!supabase) { setLoading(false); setError("setup"); return; }
      const [p, r] = await Promise.all([
        supabase.from("products").select("id,name,description,price_usd,stock,image_urls,sizes,colors").eq("is_active", true).order("created_at", { ascending: false }),
        supabase.from("exchange_rates").select("usd_to_ssp").eq("is_active", true).order("updated_at", { ascending: false }).limit(1).maybeSingle()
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

  const filtered = useMemo(() => products.filter(p => (p.name || "").toLowerCase().includes(query.toLowerCase())), [products, query]);
  const totalUsd = cart.reduce((s, item) => s + Number(item.price_usd) * item.qty, 0);
  const money = (usd) => currency === "SSP" ? (rate ? `SSP ${(usd * rate).toLocaleString(undefined,{maximumFractionDigits:0})}` : t.rateMissing) : `$${Number(usd).toFixed(2)}`;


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
        x.cartId === cartId
          ? { ...x, qty: x.qty + 1 }
          : x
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


  return <div dir={rtl ? "rtl" : "ltr"} className={rtl ? "app rtl" : "app"}>
    <div className="announcement">{t.announcement}</div>
    <header className="header">
      <a className="brand" href="#home"><span className="crown">♛</span><span>Elmasom <b>Store</b></span></a>
      <nav>{t.nav.map((n,i)=><a key={n} href={["#home","#shop","#about","#contact"][i]}>{n}</a>)}</nav>
      <div className="actions">
        <button className="icon-btn" aria-label="Toggle language" onClick={()=>setLang(lang==="ar"?"en":"ar")}><Globe size={17}/><span>{lang==="ar"?"EN":"عربي"}</span></button>
        <select aria-label={t.currency} value={currency} onChange={e=>setCurrency(e.target.value)}><option value="USD">USD $</option><option value="SSP">SSP</option></select>
        <button className="icon-btn bag-btn" onClick={()=>setBagOpen(true)}><ShoppingBag size={19}/><span>{cart.reduce((s,x)=>s+x.qty,0)}</span></button>
      </div>
    </header>

    <main>
      <section className="hero" id="home">
        <div className="hero-copy">
          <div className="eyebrow"><span/> {t.heroEyebrow}</div>
          <h1>{t.heroTitle}</h1>
          <p>{t.heroText}</p>
          <a className="gold-btn" href="#shop">{t.shopNow}</a>
        </div>
        <div className="hero-image"><img src={showcase} alt="Elmasom Store premium cotton T-shirt collection"/></div>
      </section>

      <section className="collection section" id="shop">
        <div className="section-head"><div><div className="eyebrow">{t.discover}</div><h2>{t.collection}</h2><p>{t.collectionSub}</p></div>
          <label className="search"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder={t.search}/></label>
        </div>
        {loading ? <div className="notice">{t.loading}</div> : !supabase ? <div className="notice">{t.setup}</div> : error ? <div className="notice">تعذر تحميل المنتجات: {error}</div> : filtered.length===0 ? <div className="notice">{t.noProducts}</div> :
          <div className="products">{filtered.map(p=><article className="product" key={p.id}>
            
<div className="product-photo">
  <img src={(p.image_urls && p.image_urls[0]) || showcase} alt={p.name}/>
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

<button className="add-btn" disabled={Number(p.stock)<=0} onClick={()=>add(p)}>
  {t.add} <Plus size={16}/>
</button>
          </article>)}</div>}
      </section>

      <section className="story section" id="about"><div className="story-mark">♛</div><div><div className="eyebrow">ELMASOM STORE</div><h2>{t.story}</h2><p>{t.storyText}</p></div></section>
      <section className="contact section" id="contact"><h2>{t.contact}</h2><p>South Sudan</p><a href="https://wa.me/" target="_blank" rel="noreferrer"><MessageCircle size={18}/> WhatsApp</a></section>
    </main>

    <footer><a className="brand" href="#home"><span className="crown">♛</span><span>Elmasom <b>Store</b></span></a><span>{t.footer}</span><span>© {new Date().getFullYear()} Elmasom Store</span></footer>

    {bagOpen && <div className="overlay" onMouseDown={e=>{if(e.target===e.currentTarget)setBagOpen(false)}}><aside className="drawer">
      <div className="drawer-head"><h2>{t.bag}</h2><button className="icon-btn" onClick={()=>setBagOpen(false)}><X/></button></div>



{cart.length===0 ? (
  <p className="notice">{t.empty}</p>
) : (
  <>
    {cart.map(x => (
      <div className="cart-row" key={x.cartId}>
        <img src={(x.image_urls && x.image_urls[0]) || showcase}/>

        <div className="cart-details">
          <b>{x.name}</b>
          <span>{money(x.price_usd)}</span>

          <span>
            {lang === "ar" ? "اللون" : "Color"}: {x.selectedColor}
          </span>

          <span>
            {lang === "ar" ? "المقاس" : "Size"}: {x.selectedSize}
          </span>

          <div className="qty">
            <button onClick={() => changeQty(x.cartId, -1)}>
              <Minus size={14}/>
            </button>

            <span>{x.qty}</span>

            <button onClick={() => changeQty(x.cartId, 1)}>
              <Plus size={14}/>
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
              <X size={15}/>
              {lang === "ar" ? "حذف" : "Remove"}
            </button>
          </div>
        </div>
      </div>
    ))}

    <div className="cart-total">
      <span>{t.subtotal}</span>
      <b>{money(totalUsd)}</b>
    </div>

    <button className="gold-btn full" disabled>
      {t.checkout}
    </button>

    <p className="small-note">{t.checkoutNote}</p>
  </>
)}
            </aside>
    </div>}
  </div>;
}
