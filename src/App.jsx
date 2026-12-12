
import React, { useEffect, useMemo, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import {
  ShoppingBag, Globe, Search, X, Plus, Minus, MessageCircle,
  LockKeyhole, LogOut, RefreshCw, CheckCircle, XCircle,
  Shirt, Footprints, Watch, Baby, Store
} from "lucide-react";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

const supabase = supabaseUrl && supabaseKey
  ? createClient(supabaseUrl, supabaseKey)
  : null;

const showcase =
  "https://ncpuhzhitamycnfsvosh.supabase.co/storage/v1/object/public/products/Elmasom%20Store%20Premium%20T-Shirt%20Showcase.png";

const categoryTranslations = {
  "mens-clothing": "Men's Clothing",
  "womens-clothing": "Women's Clothing",
  shoes: "Shoes",
  accessories: "Accessories",
  "kids-clothing": "Kids' Clothing"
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
    heroText: "Thoughtfully selected essentials, made for everyday comfort.",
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
    heroText: "اختيارات مميزة تجمع الراحة والجودة لتناسب يومك.",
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
    size: "المقاس",
    chooseColor: "اختر اللون",
    chooseSize: "اختر المقاس",
    adminLoading: "جارٍ تحميل البيانات...",
    categoryError: "تعذر تحميل الأقسام."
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

export default function App() {
  const [lang, setLang] = useState("ar");
  const [currency, setCurrency] = useState("USD");

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("all");

  const [rate, setRate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");

  const [cart, setCart] = useState([]);
  const [selectedOptions, setSelectedOptions] = useState({});
  const [bagOpen, setBagOpen] = useState(false);

  const [error, setError] = useState("");
  const [categoryError, setCategoryError] = useState("");

  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [checkoutError, setCheckoutError] = useState("");
  const [checkoutForm, setCheckoutForm] = useState(initialForm);
  const [requestId, setRequestId] = useState(null);
  const [orderResult, setOrderResult] = useState(null);

  // Admin state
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

  const t = copy[lang];
  const rtl = lang === "ar";
  const adminArabic = rtl;

  const adminText = {
    login: adminArabic ? "دخول المدير" : "Admin login",
    dashboard: adminArabic ? "لوحة الإدارة" : "Admin dashboard",
    email: adminArabic ? "البريد الإلكتروني" : "Email",
    password: adminArabic ? "كلمة المرور" : "Password",
    signIn: adminArabic ? "تسجيل الدخول" : "Sign in",
    logout: adminArabic ? "تسجيل الخروج" : "Log out",
    refresh: adminArabic ? "تحديث الطلبات" : "Refresh orders",
    fee: adminArabic ? "رسوم التوصيل بالدولار" : "Delivery fee in USD",
    saveFee: adminArabic ? "حفظ الرسوم والإجمالي" : "Save fee and total",
    status: adminArabic ? "حالة الطلب" : "Order status",
    payment: adminArabic ? "حالة الدفع" : "Payment status",
    markPaid: adminArabic ? "تأكيد استلام الدفع" : "Confirm payment received",
    cancelOrder: adminArabic ? "إلغاء الطلب الآن" : "Cancel order now",
    deleteCancelled: adminArabic ? "حذف الطلب نهائياً" : "Delete order permanently",
    confirmDelete: adminArabic
      ? "هل أنت متأكد من حذف هذا الطلب نهائياً؟ لا يمكن التراجع."
      : "Permanently delete this order? This cannot be undone.",
    deleted: adminArabic ? "تم حذف الطلب نهائياً." : "Order permanently deleted.",
    cancelledNotice: adminArabic
      ? "هذا الطلب ملغي ولا يمكن إعادة تفعيله."
      : "This order is cancelled and cannot be reactivated.",
    paidCancelNotice: adminArabic
      ? "لا يمكن إلغاء طلب مدفوع قبل معالجة استرداد المبلغ."
      : "A paid order cannot be cancelled before its refund is handled.",
    noOrders: adminArabic ? "لا توجد طلبات." : "No orders found.",
    customer: adminArabic ? "بيانات العميل" : "Customer",
    address: adminArabic ? "عنوان التوصيل" : "Delivery address",
    items: adminArabic ? "المنتجات" : "Items",
    subtotal: adminArabic ? "مجموع المنتجات" : "Products subtotal",
    total: adminArabic ? "الإجمالي النهائي" : "Final total",
    deliveryPending: adminArabic ? "لم تحدد رسوم التوصيل بعد" : "Delivery fee not set",
    filter: adminArabic ? "تصفية الطلبات" : "Filter orders",
    all: adminArabic ? "كل الطلبات" : "All orders",
    confirmCancel: adminArabic
      ? "هل تريد إلغاء هذا الطلب؟ ستتم إعادة المخزون تلقائياً."
      : "Cancel this order? Stock will be restored automatically.",
    confirmPaid: adminArabic
      ? "هل تحققت بنفسك من وصول المبلغ؟"
      : "Have you personally verified that the payment arrived?",
    feeRequired: adminArabic ? "أدخل رسوم توصيل صحيحة." : "Enter a valid delivery fee.",
    paymentMissing: adminArabic
      ? "لم يتم العثور على سجل دفع لهذا الطلب."
      : "No payment record found for this order.",
    adminOnly: adminArabic
      ? "هذا الحساب ليس لديه صلاحية المدير."
      : "This account is not an administrator.",
    cancelledStage: adminArabic
      ? "لا يمكن إلغاء الطلب في هذه المرحلة."
      : "This order cannot be cancelled at this stage."
  };

  const currentStatusLabels = rtl ? statusLabels : statusLabelsEn;
  const currentPaymentLabels = rtl ? paymentLabels : paymentLabelsEn;

  function getCategoryName(category) {
    if (!category) return "";
    if (rtl) return category.name;
    return categoryTranslations[category.slug] || category.name;
  }

  // Load products, exchange rate and categories.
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
          supabase
            .from("products")
            .select("id,name,description,price_usd,stock,image_urls,sizes,colors,category_id")
            .eq("is_active", true)
            .order("created_at", { ascending: false }),

          supabase
            .from("exchange_rates")
            .select("usd_to_ssp")
            .eq("is_active", true)
            .order("updated_at", { ascending: false })
            .limit(1)
            .maybeSingle(),

          supabase
            .from("categories")
            .select("id,name,slug,image_url")
            .eq("is_active", true)
            .order("sort_order", { ascending: true })
        ]);

        if (!alive) return;

        if (p.error) setError(p.error.message);
        else setProducts(p.data || []);

        if (r.error) {
          console.error("Exchange rate loading error:", r.error.message);
        } else if (r.data) {
          setRate(Number(r.data.usd_to_ssp));
        }

        if (c.error) {
          console.error("Categories loading error:", c.error.message);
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
    return () => {
      alive = false;
    };
  }, []);

  // Search and category filtering work together.
  const filtered = useMemo(() => {
    const searchText = query.trim().toLowerCase();

    return products.filter(product => {
      const matchesSearch = (product.name || "")
        .toLowerCase()
        .includes(searchText);

      const matchesCategory =
        selectedCategory === "all" ||
        product.category_id === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [products, query, selectedCategory]);

  const totalUsd = cart.reduce(
    (sum, item) => sum + Number(item.price_usd) * item.qty,
    0
  );

  function money(usd) {
    const amount = Number(usd);

    if (currency === "SSP") {
      if (!rate) return t.rateMissing;

      return "SSP " + (amount * rate).toLocaleString(undefined, {
        maximumFractionDigits: 0
      });
    }

    return "$" + amount.toFixed(2);
  }

  function add(product) {
    if (Number(product.stock) <= 0) return;

    const options = selectedOptions[product.id] || {};

    if (!options.color || !options.size) {
      alert(rtl
        ? "يرجى اختيار اللون والمقاس أولاً"
        : "Please select a color and size first");
      return;
    }

    const totalInCart = cart
      .filter(item => item.id === product.id)
      .reduce((sum, item) => sum + item.qty, 0);

    if (totalInCart >= Number(product.stock)) {
      alert(rtl
        ? "وصلت إلى الحد الأقصى للمخزون المتاح"
        : "Maximum available stock reached");
      return;
    }

    const cartId = `${product.id}-${options.color}-${options.size}`;

    setCart(old => {
      const found = old.find(item => item.cartId === cartId);

      if (found) {
        return old.map(item =>
          item.cartId === cartId
            ? { ...item, qty: item.qty + 1 }
            : item
        );
      }

      return [...old, {
        ...product,
        cartId,
        selectedColor: options.color,
        selectedSize: options.size,
        qty: 1
      }];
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

      if (functionError) throw functionError;

      if (!data || data.success !== true || !data.order_number) {
        throw new Error(data?.error || t.genericError);
      }

      setOrderResult(data);
      setCart([]);
      setRequestId(null);
      setCheckoutForm(initialForm);

      setProducts(old => old.map(product => {
        const ordered = cart
          .filter(item => item.id === product.id)
          .reduce((sum, item) => sum + item.qty, 0);

        return {
          ...product,
          stock: Math.max(0, Number(product.stock) - ordered)
        };
      }));
    } catch (err) {
      console.error("Checkout error:", err);
      setCheckoutError(err?.message || t.genericError);
    } finally {
      setCheckoutLoading(false);
    }
  }

  async function loadAdminOrders() {
    if (!supabase || !adminAllowed) return;

    setAdminLoading(true);
    setAdminError("");

    try {
      const { data: orders, error: ordersError } = await supabase
        .from("orders")
        .select("*")
        .order("created_at", { ascending: false });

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

      const [itemsResult, paymentsResult] = await Promise.all([
        supabase.from("order_items").select("*").in("order_id", ids),
        supabase.from("payments").select("*").in("order_id", ids)
      ]);

      if (itemsResult.error) throw itemsResult.error;
      if (paymentsResult.error) throw paymentsResult.error;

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

  async function adminLogin(e) {
    e.preventDefault();
    if (!supabase) return;

    setAdminLoading(true);
    setAdminError("");

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: adminEmail.trim(),
        password: adminPassword
      });

      if (error) throw error;

      const { data: allowed, error: roleError } =
        await supabase.rpc("is_admin");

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
        .from("orders")
        .select("*")
        .order("created_at", { ascending: false });

      if (ordersError) throw ordersError;

      const orderList = orders || [];
      setAdminOrders(orderList);

      if (orderList.length) {
        const ids = orderList.map(order => order.id);

        const [itemsResult, paymentsResult] = await Promise.all([
          supabase.from("order_items").select("*").in("order_id", ids),
          supabase.from("payments").select("*").in("order_id", ids)
        ]);

        if (itemsResult.error) throw itemsResult.error;
        if (paymentsResult.error) throw paymentsResult.error;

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

        const fees = {};
        orderList.forEach(order => {
          if (order.delivery_fee_usd != null) {
            fees[order.id] = String(order.delivery_fee_usd);
          }
        });
        setAdminFees(fees);
      } else {
        setAdminItems({});
        setAdminPayments({});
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
      const totalUsd = Number(order.subtotal_usd) + fee;
      const totalLocal = order.currency === "SSP"
        ? totalUsd * Number(order.exchange_rate || 0)
        : null;

      const { error: orderError } = await supabase
        .from("orders")
        .update({
          delivery_fee_usd: fee,
          total_usd: totalUsd,
          total_local: totalLocal
        })
        .eq("id", order.id);

      if (orderError) throw orderError;

      const paymentAmount = order.currency === "SSP" ? totalLocal : totalUsd;

      const { error: paymentError } = await supabase
        .from("payments")
        .update({
          amount: paymentAmount,
          currency: order.currency
        })
        .eq("order_id", order.id)
        .eq("status", "pending");

      if (paymentError) {
        throw new Error(
          "تم تحديث الطلب، لكن تعذر تحديث سجل الدفع: " + paymentError.message
        );
      }

      await loadAdminOrders();
    } catch (err) {
      setAdminError(err.message || "Could not update delivery fee");
    } finally {
      setAdminUpdating(null);
    }
  }

  async function updateOrderStatus(order, nextStatus) {
    if (!orderStatuses.includes(nextStatus)) return;

    if (order.status === "cancelled" && nextStatus !== "cancelled") {
      setAdminError(adminText.cancelledNotice);
      return;
    }

    if (nextStatus === order.status) return;

    if (
      nextStatus === "cancelled" &&
      !window.confirm(adminText.confirmCancel)
    ) return;

    setAdminUpdating(order.id);
    setAdminError("");

    try {
      const { error: updateError } = await supabase
        .from("orders")
        .update({ status: nextStatus })
        .eq("id", order.id);

      if (updateError) throw updateError;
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
    const hasPaidPayment = payments.some(p => p.status === "paid");

    if (hasPaidPayment) {
      setAdminError(adminText.paidCancelNotice);
      return;
    }

    if (!["pending", "confirmed", "processing"].includes(order.status)) {
      setAdminError(adminText.cancelledStage);
      return;
    }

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

      if (!data) {
        throw new Error(
          adminArabic
            ? "لم يتم إلغاء الطلب. ربما تغيرت حالته؛ حدّث الطلبات."
            : "Order was not cancelled. Its status may have changed; refresh orders."
        );
      }

      await loadAdminOrders();

      setAdminError(
        adminArabic
          ? `تم إلغاء الطلب رقم ${order.order_number} وإعادة المخزون تلقائياً.`
          : `Order #${order.order_number} was cancelled and stock was restored automatically.`
      );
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
        .from("orders")
        .delete()
        .eq("id", order.id)
        .eq("status", "cancelled")
        .select("id")
        .maybeSingle();

      if (deleteError) throw deleteError;

      if (!data) {
        throw new Error(
          adminArabic
            ? "تعذر حذف الطلب. حدّث القائمة وحاول مجدداً."
            : "Order was not deleted. Refresh and try again."
        );
      }

      await loadAdminOrders();
      setAdminError(adminText.deleted);
    } catch (err) {
      setAdminError(err.message || "Could not delete order");
    } finally {
      setAdminUpdating(null);
    }
  }

  async function confirmPayment(order) {
    if (order.status === "cancelled") return;
    if (!window.confirm(adminText.confirmPaid)) return;

    const payments = adminPayments[order.id] || [];
    const pending = payments.filter(p => p.status === "pending");

    if (!pending.length) {
      setAdminError(adminText.paymentMissing);
      return;
    }

    setAdminUpdating(order.id);
    setAdminError("");

    try {
      for (const payment of pending) {
        const { error: paymentError } = await supabase
          .from("payments")
          .update({ status: "paid" })
          .eq("id", payment.id)
          .eq("status", "pending");

        if (paymentError) throw paymentError;
      }

      await loadAdminOrders();
    } catch (err) {
      setAdminError(err.message || "Could not update payment");
    } finally {
      setAdminUpdating(null);
    }
  }

  const visibleOrders = adminStatusFilter === "all"
    ? adminOrders
    : adminOrders.filter(order => order.status === adminStatusFilter);

  return (
    <div
      dir={rtl ? "rtl" : "ltr"}
      lang={lang}
      className={rtl ? "app rtl" : "app"}
    >
      <div className="announcement">{t.announcement}</div>

      <header className="header">
        <a className="brand" href="#home">
          <span className="crown">♛</span>
          <span>Elmasom <b>Store</b></span>
        </a>

        <nav>
          {t.nav.map((item, index) => (
            <a
              key={item}
              href={["#home", "#shop", "#about", "#contact"][index]}
            >
              {item}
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
            <span>{cart.reduce((sum, item) => sum + item.qty, 0)}</span>
          </button>

          <button
            className="icon-btn"
            onClick={() => {
              setAdminError("");
              setAdminOpen(true);
            }}
            title={adminText.login}
          >
            <LockKeyhole size={17} />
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
            <img
              src={showcase}
              alt="Elmasom Store premium T-shirt collection"
            />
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

          {!loading && supabase && !error && (
            <div className="categories-section">
              <h3>{t.categories}</h3>

              <div className="categories-list">
                <button
                  type="button"
                  className={`category-card ${selectedCategory === "all" ? "active" : ""}`}
                  onClick={() => setSelectedCategory("all")}
                >
                  <span className="category-icon">
                    <Store size={25} />
                  </span>
                  <span>{t.allCategories}</span>
                </button>

                {categories.map(category => {
                  const Icon = categoryIcons[category.slug] || Store;

                  return (
                    <button
                      type="button"
                      key={category.id}
                      className={`category-card ${selectedCategory === category.id ? "active" : ""}`}
                      onClick={() => setSelectedCategory(category.id)}
                    >
                      <span className="category-icon">
                        {category.image_url ? (
                          <img
                            src={category.image_url}
                            alt={getCategoryName(category)}
                          />
                        ) : (
                          <Icon size={25} />
                        )}
                      </span>
                      <span>{getCategoryName(category)}</span>
                    </button>
                  );
                })}
              </div>

              {categoryError && (
                <p className="small-note">{t.categoryError}</p>
              )}
            </div>
          )}

          {loading ? (
            <div className="notice">{t.loading}</div>
          ) : !supabase ? (
            <div className="notice">{t.setup}</div>
          ) : error ? (
            <div className="notice">
              {rtl ? "تعذر تحميل المنتجات: " : "Could not load products: "}
              {error}
            </div>
          ) : filtered.length === 0 ? (
            <div className="notice">
              {selectedCategory === "all" && !query.trim()
                ? t.noProducts
                : t.noCategoryProducts}
            </div>
          ) : (
            <div className="products">
              {filtered.map(product => (
                <article className="product" key={product.id}>
                  <div className="product-photo">
                    <img
                      src={(product.image_urls && product.image_urls[0]) || showcase}
                      alt={product.name}
                    />
                  </div>

                  <div className="product-info">
                    <div>
                      <h3>{product.name}</h3>
                      <p>{product.description || " "}</p>
                    </div>
                    <strong>{money(product.price_usd)}</strong>
                  </div>

                  <div className="meta">
                    <span>{t.stock}: {product.stock}</span>
                  </div>

                  <div className="product-options">
                    <label>
                      {t.chooseColor}
                      <select
                        value={(selectedOptions[product.id] || {}).color || ""}
                        onChange={e => setSelectedOptions(old => ({
                          ...old,
                          [product.id]: {
                            ...old[product.id],
                            color: e.target.value
                          }
                        }))}
                      >
                        <option value="">{t.chooseColor}</option>
                        {(product.colors || []).map(color => (
                          <option key={color} value={color}>{color}</option>
                        ))}
                      </select>
                    </label>

                    <label>
                      {t.chooseSize}
                      <select
                        value={(selectedOptions[product.id] || {}).size || ""}
                        onChange={e => setSelectedOptions(old => ({
                          ...old,
                          [product.id]: {
                            ...old[product.id],
                            size: e.target.value
                          }
                        }))}
                      >
                        <option value="">{t.chooseSize}</option>
                        {(product.sizes || []).map(size => (
                          <option key={size} value={size}>{size}</option>
                        ))}
                      </select>
                    </label>
                  </div>

                  <button
                    className="add-btn"
                    disabled={Number(product.stock) <= 0}
                    onClick={() => add(product)}
                  >
                    {Number(product.stock) <= 0
                      ? (rtl ? "نفد المخزون" : "Out of stock")
                      : t.add}
                    <Plus size={16} />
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

      {/* Shopping cart */}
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
                {cart.map(item => (
                  <div className="cart-row" key={item.cartId}>
                    <img
                      src={(item.image_urls && item.image_urls[0]) || showcase}
                      alt={item.name}
                    />

                    <div className="cart-details">
                      <b>{item.name}</b>
                      <span>{money(item.price_usd)}</span>
                      <span>{t.color}: {item.selectedColor}</span>
                      <span>{t.size}: {item.selectedSize}</span>

                      <div className="qty">
                        <button onClick={() => changeQty(item.cartId, -1)}>
                          <Minus size={14} />
                        </button>
                        <span>{item.qty}</span>
                        <button onClick={() => changeQty(item.cartId, 1)}>
                          <Plus size={14} />
                        </button>
                        <button
                          onClick={() => setCart(old =>
                            old.filter(x => x.cartId !== item.cartId)
                          )}
                          style={{
                            color: "#b42318",
                            marginInlineStart: "10px"
                          }}
                        >
                          <X size={15} /> {t.remove}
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

      {/* Checkout */}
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
                style={{
                  display: "grid",
                  gap: "13px",
                  paddingBottom: "20px"
                }}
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

      {/* Admin login and dashboard */}
      {adminOpen && (
        <div
          className="overlay"
          onMouseDown={e => {
            if (e.target === e.currentTarget && !adminLoading) {
              setAdminOpen(false);
            }
          }}
        >
          <aside
            className="drawer checkout-drawer"
            style={{ width: "min(900px, 96vw)", maxWidth: "900px" }}
          >
            <div className="drawer-head">
              <h2>{adminAllowed ? adminText.dashboard : adminText.login}</h2>
              <button
                className="icon-btn"
                onClick={() => setAdminOpen(false)}
              >
                <X />
              </button>
            </div>

            {!adminAllowed ? (
              <form
                onSubmit={adminLogin}
                style={{ display: "grid", gap: "14px" }}
              >
                <label>
                  {adminText.email}
                  <input
                    type="email"
                    required
                    autoComplete="username"
                    value={adminEmail}
                    onChange={e => setAdminEmail(e.target.value)}
                  />
                </label>

                <label>
                  {adminText.password}
                  <input
                    type="password"
                    required
                    autoComplete="current-password"
                    value={adminPassword}
                    onChange={e => setAdminPassword(e.target.value)}
                  />
                </label>

                {adminError && (
                  <p className="notice" style={{ color: "#b42318" }}>
                    {adminError}
                  </p>
                )}

                <button
                  className="gold-btn full"
                  type="submit"
                  disabled={adminLoading}
                >
                  {adminLoading ? "..." : adminText.signIn}
                </button>
              </form>
            ) : (
              <div style={{ display: "grid", gap: "16px" }}>
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: "10px",
                    alignItems: "center",
                    justifyContent: "space-between"
                  }}
                >
                  <span>{adminUser?.email}</span>

                  <div style={{ display: "flex", gap: "8px" }}>
                    <button
                      className="icon-btn"
                      onClick={loadAdminOrders}
                      disabled={adminLoading}
                    >
                      <RefreshCw size={16} /> {adminText.refresh}
                    </button>

                    <button className="icon-btn" onClick={adminLogout}>
                      <LogOut size={16} /> {adminText.logout}
                    </button>
                  </div>
                </div>

                <label>
                  {adminText.filter}
                  <select
                    value={adminStatusFilter}
                    onChange={e => setAdminStatusFilter(e.target.value)}
                  >
                    <option value="all">{adminText.all}</option>
                    {orderStatuses.map(status => (
                      <option key={status} value={status}>
                        {currentStatusLabels[status]}
                      </option>
                    ))}
                  </select>
                </label>

                {adminError && (
                  <p className="notice" style={{ color: "#b42318" }}>
                    {adminError}
                  </p>
                )}

                {adminLoading && (
                  <p className="notice">{t.adminLoading}</p>
                )}

                {!adminLoading && visibleOrders.length === 0 && (
                  <p className="notice">{adminText.noOrders}</p>
                )}

                {visibleOrders.map(order => {
                  const items = adminItems[order.id] || [];
                  const payments = adminPayments[order.id] || [];
                  const payment = payments[0];

                  const feeIsSet =
                    order.delivery_fee_usd !== null &&
                    order.delivery_fee_usd !== undefined;

                  const canCancel =
                    ["pending", "confirmed", "processing"].includes(order.status) &&
                    !payments.some(p => p.status === "paid");

                  return (
                    <section
                      key={order.id}
                      style={{
                        border: "1px solid #ddd",
                        borderRadius: "10px",
                        padding: "14px",
                        display: "grid",
                        gap: "12px"
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          gap: "10px",
                          flexWrap: "wrap"
                        }}
                      >
                        <strong>#{order.order_number}</strong>
                        <span>{new Date(order.created_at).toLocaleString()}</span>
                      </div>

                      <div>
                        <b>{adminText.customer}:</b>
                        <p>{order.customer_name}</p>
                        <p>{order.customer_phone}</p>
                        <p>{order.customer_email || "—"}</p>
                      </div>

                      <div>
                        <b>{adminText.address}:</b>
                        <p>
                          {order.delivery_city || ""} - {order.delivery_address}
                        </p>
                      </div>

                      <div>
                        <b>{adminText.items}:</b>
                        {items.map(item => (
                          <p key={item.id}>
                            {item.product_name} · {item.size || "—"} · {item.color || "—"} ·
                            {item.quantity} × ${Number(item.unit_price_usd).toFixed(2)}
                          </p>
                        ))}
                      </div>

                      <div style={{ borderTop: "1px solid #ddd", paddingTop: "10px" }}>
                        <p>
                          {adminText.subtotal}: ${Number(order.subtotal_usd).toFixed(2)}
                        </p>

                        <p>
                          {adminText.fee}:{" "}
                          {feeIsSet
                            ? `$${Number(order.delivery_fee_usd).toFixed(2)}`
                            : adminText.deliveryPending}
                        </p>

                        {feeIsSet ? (
                          <strong>
                            {adminText.total}: ${Number(order.total_usd).toFixed(2)}
                          </strong>
                        ) : (
                          <strong>
                            {adminText.total}: {adminText.deliveryPending}
                          </strong>
                        )}

                        {feeIsSet && order.currency === "SSP" && order.total_local != null && (
                          <p>SSP {Number(order.total_local).toLocaleString()}</p>
                        )}
                      </div>

                      <label>
                        {adminText.fee}
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={adminFees[order.id] ?? ""}
                          disabled={order.status === "cancelled"}
                          onChange={e => setAdminFees(old => ({
                            ...old,
                            [order.id]: e.target.value
                          }))}
                          placeholder="0.00"
                        />
                      </label>

                      <button
                        className="gold-btn full"
                        disabled={
                          adminUpdating === order.id ||
                          order.status === "cancelled"
                        }
                        onClick={() => saveDeliveryFee(order)}
                      >
                        {adminUpdating === order.id ? "..." : adminText.saveFee}
                      </button>

                      <label>
                        {adminText.status}
                        <select
                          value={order.status}
                          disabled={
                            adminUpdating === order.id ||
                            order.status === "cancelled"
                          }
                          onChange={e => updateOrderStatus(order, e.target.value)}
                        >
                          {orderStatuses.map(status => (
                            <option key={status} value={status}>
                              {currentStatusLabels[status]}
                            </option>
                          ))}
                        </select>
                      </label>

                      {order.status === "cancelled" && (
                        <>
                          <p className="notice">{adminText.cancelledNotice}</p>

                          <button
                            type="button"
                            className="icon-btn"
                            style={{
                              width: "100%",
                              justifyContent: "center",
                              color: "#b42318",
                              border: "1px solid #b42318",
                              padding: "12px",
                              fontWeight: 700
                            }}
                            disabled={adminUpdating === order.id}
                            onClick={() => deleteCancelledOrder(order)}
                          >
                            {adminUpdating === order.id
                              ? <RefreshCw size={16} />
                              : <XCircle size={17} />}
                            {adminText.deleteCancelled}
                          </button>
                        </>
                      )}

                      <div>
                        <b>{adminArabic ? "طريقة الدفع" : "Payment Method"}:</b>{" "}
                        {order.payment_method === "cash_on_delivery"
                          ? (adminArabic ? "الدفع عند الاستلام" : "Cash on Delivery")
                          : order.payment_method === "bank_transfer"
                          ? (adminArabic ? "تحويل بنكي" : "Bank Transfer")
                          : order.payment_method === "mobile_money"
                          ? (adminArabic ? "محفظة إلكترونية" : "Mobile Money")
                          : order.payment_method === "binance_pay"
                          ? "Binance Pay"
                          : order.payment_method === "usdt_trc20"
                          ? "USDT (TRC20)"
                          : order.payment_method || "—"}
                      </div>

                      <div>
                        <b>{adminText.payment}:</b>{" "}
                        {payment
                          ? (currentPaymentLabels[payment.status] || payment.status)
                          : "—"}
                      </div>

                      {canCancel && (
                        <button
                          type="button"
                          className="icon-btn"
                          style={{
                            width: "100%",
                            justifyContent: "center",
                            color: "#b42318",
                            border: "1px solid #b42318",
                            padding: "12px",
                            fontWeight: 700
                          }}
                          disabled={adminUpdating === order.id}
                          onClick={() => cancelOrder(order)}
                        >
                          {adminUpdating === order.id
                            ? <RefreshCw size={16} />
                            : <XCircle size={17} />}
                          {adminText.cancelOrder}
                        </button>
                      )}

                      {payments.some(p => p.status === "paid") &&
                        order.status !== "cancelled" && (
                          <p className="notice">{adminText.paidCancelNotice}</p>
                        )}

                      {payment?.status === "pending" &&
                        feeIsSet &&
                        order.status !== "cancelled" && (
                          <button
                            className="gold-btn full"
                            disabled={adminUpdating === order.id}
                            onClick={() => confirmPayment(order)}
                          >
                            <CheckCircle size={16} /> {adminText.markPaid}
                          </button>
                        )}
                    </section>
                  );
                })}
              </div>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}
