import React, { useEffect, useMemo, useState } from "react";
import {
  Plus, Pencil, X, Save, Trash2, RefreshCw,
  Upload, Eye, EyeOff, Package
} from "lucide-react";

const emptyProduct = {
  name: "",
  description: "",
  price_usd: "",
  stock: "0",
  category_id: "",
  colors: "",
  sizes: "",
  image_urls: "",
  is_active: true
};

export default function AdminProducts({ supabase, categories = [], rtl = true }) {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(emptyProduct);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [imageFile, setImageFile] = useState(null);

  const text = {
    title: rtl ? "إدارة المنتجات" : "Product Management",
    add: rtl ? "إضافة منتج" : "Add Product",
    edit: rtl ? "تعديل المنتج" : "Edit Product",
    name: rtl ? "اسم المنتج" : "Product name",
    description: rtl ? "الوصف" : "Description",
    price: rtl ? "السعر بالدولار" : "Price in USD",
    stock: rtl ? "المخزون" : "Stock",
    category: rtl ? "القسم" : "Category",
    colors: rtl ? "الألوان (افصل بينها بفاصلة)" : "Colors (comma separated)",
    sizes: rtl ? "المقاسات (افصل بينها بفاصلة)" : "Sizes (comma separated)",
    images: rtl ? "روابط الصور (رابط في كل سطر)" : "Image URLs (one per line)",
    upload: rtl ? "رفع صورة من الجهاز" : "Upload image",
    active: rtl ? "المنتج نشط وظاهر للزبائن" : "Active and visible",
    save: rtl ? "حفظ المنتج" : "Save Product",
    cancel: rtl ? "إلغاء" : "Cancel",
    search: rtl ? "ابحث عن منتج..." : "Search products...",
    all: rtl ? "جميع المنتجات" : "All products",
    visible: rtl ? "النشطة" : "Active",
    hidden: rtl ? "المخفية" : "Hidden",
    refresh: rtl ? "تحديث" : "Refresh",
    noProducts: rtl ? "لا توجد منتجات." : "No products found.",
    saving: rtl ? "جارٍ الحفظ..." : "Saving...",
    saved: rtl ? "تم حفظ المنتج بنجاح." : "Product saved successfully.",
    deleted: rtl ? "تم حذف المنتج." : "Product deleted.",
    confirmDelete: rtl ? "هل تريد حذف المنتج نهائياً؟" : "Permanently delete this product?",
    nameRequired: rtl ? "يرجى إدخال اسم المنتج." : "Product name is required.",
    invalidPrice: rtl ? "أدخل سعراً صحيحاً." : "Enter a valid price.",
    invalidStock: rtl ? "أدخل كمية مخزون صحيحة." : "Enter a valid stock quantity.",
    uploadError: rtl ? "فشل رفع الصورة." : "Image upload failed.",
    error: rtl ? "حدث خطأ: " : "Error: "
  };

  async function loadProducts() {
    setLoading(true);
    setMessage("");

    try {
      const { data, error } = await supabase
        .from("products")
        .select("id,name,description,price_usd,stock,image_urls,sizes,colors,category_id,is_active,created_at")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setProducts(data || []);
    } catch (err) {
      setMessage(text.error + err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProducts();
  }, []);

  const filteredProducts = useMemo(() => {
    const term = search.trim().toLowerCase();

    return products.filter(product => {
      const matchesSearch = (product.name || "").toLowerCase().includes(term);
      const matchesFilter =
        filter === "all" ||
        (filter === "active" && product.is_active) ||
        (filter === "hidden" && !product.is_active);

      return matchesSearch && matchesFilter;
    });
  }, [products, search, filter]);

  function update(field, value) {
    setForm(old => ({ ...old, [field]: value }));
  }

  function parseList(value) {
    return value.split(",").map(x => x.trim()).filter(Boolean);
  }

  function editProduct(product) {
    setEditingId(product.id);

    setForm({
      name: product.name || "",
      description: product.description || "",
      price_usd: String(product.price_usd ?? ""),
      stock: String(product.stock ?? 0),
      category_id: product.category_id || "",
      colors: (product.colors || []).join(", "),
      sizes: (product.sizes || []).join(", "),
      image_urls: (product.image_urls || []).join("\n"),
      is_active: product.is_active !== false
    });

    setImageFile(null);
    setMessage("");
  }

  function newProduct() {
    setEditingId(null);
    setForm(emptyProduct);
    setImageFile(null);
    setMessage("");
  }

  async function uploadImage() {
    if (!imageFile) return null;

    const extension = imageFile.name.split(".").pop()?.toLowerCase() || "jpg";
    const path = `products/${crypto.randomUUID()}.${extension}`;

    const { error } = await supabase.storage
      .from("products")
      .upload(path, imageFile, {
        cacheControl: "3600",
        upsert: false,
        contentType: imageFile.type || undefined
      });

    if (error) throw new Error(text.uploadError + " " + error.message);

    const { data } = supabase.storage
      .from("products")
      .getPublicUrl(path);

    if (!data?.publicUrl) throw new Error(text.uploadError);

    return data.publicUrl;
  }

  async function saveProduct(e) {
    e.preventDefault();
    setMessage("");

    if (form.name.trim().length < 2) {
      setMessage(text.nameRequired);
      return;
    }

    const price = Number(form.price_usd);
    const stock = Number(form.stock);

    if (!Number.isFinite(price) || price < 0) {
      setMessage(text.invalidPrice);
      return;
    }

    if (!Number.isInteger(stock) || stock < 0) {
      setMessage(text.invalidStock);
      return;
    }

    setSaving(true);

    try {
      const imageUrls = form.image_urls
        .split("\n")
        .map(url => url.trim())
        .filter(Boolean);

      if (imageFile) {
        const uploadedUrl = await uploadImage();
        imageUrls.unshift(uploadedUrl);
      }

      const payload = {
        name: form.name.trim(),
        description: form.description.trim() || null,
        price_usd: price,
        stock,
        category_id: form.category_id || null,
        colors: parseList(form.colors),
        sizes: parseList(form.sizes),
        image_urls: imageUrls,
        is_active: Boolean(form.is_active)
      };

      let result;

      if (editingId) {
        result = await supabase
          .from("products")
          .update(payload)
          .eq("id", editingId)
          .select()
          .single();
      } else {
        result = await supabase
          .from("products")
          .insert(payload)
          .select()
          .single();
      }

      if (result.error) throw result.error;

      setMessage(text.saved);
      newProduct();
      await loadProducts();
    } catch (err) {
      setMessage(text.error + err.message);
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(product) {
    setMessage("");

    try {
      const { error } = await supabase
        .from("products")
        .update({ is_active: !product.is_active })
        .eq("id", product.id);

      if (error) throw error;

      await loadProducts();
    } catch (err) {
      setMessage(text.error + err.message);
    }
  }

  async function deleteProduct(product) {
    if (!window.confirm(text.confirmDelete)) return;

    setMessage("");

    try {
      const { error } = await supabase
        .from("products")
        .delete()
        .eq("id", product.id);

      if (error) throw error;

      setMessage(text.deleted);
      await loadProducts();
    } catch (err) {
      setMessage(
        text.error +
        err.message +
        (rtl
          ? " قد يكون المنتج مرتبطاً بطلب سابق. يمكنك إخفاؤه بدلاً من حذفه."
          : " The product may be linked to an existing order. You can hide it instead.")
      );
    }
  }

  return (
    <section className="product-admin">
      <div className="product-admin-heading">
        <div>
          <h3><Package size={20} /> {text.title}</h3>
          <p>{rtl ? `عدد المنتجات: ${products.length}` : `Products: ${products.length}`}</p>
        </div>

        <button type="button" className="admin-small-btn" onClick={loadProducts} disabled={loading}>
          <RefreshCw size={16} /> {text.refresh}
        </button>
      </div>

      <div className="product-admin-toolbar">
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder={text.search}
        />

        <select value={filter} onChange={e => setFilter(e.target.value)}>
          <option value="all">{text.all}</option>
          <option value="active">{text.visible}</option>
          <option value="hidden">{text.hidden}</option>
        </select>
      </div>

      <button type="button" className="gold-btn full" onClick={newProduct}>
        <Plus size={17} /> {text.add}
      </button>

      {message && <p className="notice">{message}</p>}

      <form className="product-admin-form" onSubmit={saveProduct}>
        <div className="product-admin-form-heading">
          <h4>{editingId ? text.edit : text.add}</h4>
          {editingId && (
            <button type="button" className="admin-small-btn" onClick={newProduct}>
              <X size={15} /> {text.cancel}
            </button>
          )}
        </div>

        <label>{text.name}
          <input required minLength={2} maxLength={180} value={form.name} onChange={e => update("name", e.target.value)} />
        </label>

        <label>{text.description}
          <textarea rows={3} value={form.description} onChange={e => update("description", e.target.value)} />
        </label>

        <div className="product-admin-two">
          <label>{text.price}
            <input type="number" min="0" step="0.01" required value={form.price_usd} onChange={e => update("price_usd", e.target.value)} />
          </label>

          <label>{text.stock}
            <input type="number" min="0" step="1" required value={form.stock} onChange={e => update("stock", e.target.value)} />
          </label>
        </div>

        <label>{text.category}
          <select value={form.category_id} onChange={e => update("category_id", e.target.value)}>
            <option value="">—</option>
            {categories.map(category => (
              <option key={category.id} value={category.id}>{category.name}</option>
            ))}
          </select>
        </label>

        <label>{text.colors}
          <input value={form.colors} onChange={e => update("colors", e.target.value)} placeholder="Black, White, Beige" />
        </label>

        <label>{text.sizes}
          <input value={form.sizes} onChange={e => update("sizes", e.target.value)} placeholder="S, M, L, XL" />
        </label>

        <label>{text.images}
          <textarea rows={3} value={form.image_urls} onChange={e => update("image_urls", e.target.value)} placeholder="https://..." />
        </label>

        <label className="product-upload">
          <Upload size={17} /> {text.upload}
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={e => setImageFile(e.target.files?.[0] || null)}
          />
          {imageFile && <small>{imageFile.name}</small>}
        </label>

        <label className="product-active-toggle">
          <input type="checkbox" checked={form.is_active} onChange={e => update("is_active", e.target.checked)} />
          {text.active}
        </label>

        <button className="gold-btn full" type="submit" disabled={saving}>
          <Save size={17} /> {saving ? text.saving : text.save}
        </button>
      </form>

      <div className="product-admin-list">
        {loading && <p className="notice">{rtl ? "جارٍ التحميل..." : "Loading..."}</p>}

        {!loading && filteredProducts.length === 0 && (
          <p className="notice">{text.noProducts}</p>
        )}

        {filteredProducts.map(product => (
          <article className="product-admin-row" key={product.id}>
            <img
              src={product.image_urls?.[0] || ""}
              alt={product.name}
              onError={e => { e.currentTarget.style.visibility = "hidden"; }}
            />

            <div className="product-admin-row-info">
              <strong>{product.name}</strong>
              <span>${Number(product.price_usd).toFixed(2)} · {rtl ? "المخزون" : "Stock"}: {product.stock}</span>
              <small>{product.is_active ? text.visible : text.hidden}</small>
            </div>

            <div className="product-admin-row-actions">
              <button type="button" title={text.edit} onClick={() => editProduct(product)}>
                <Pencil size={16} />
              </button>
              <button type="button" title={text.hidden} onClick={() => toggleActive(product)}>
                {product.is_active ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
              <button type="button" title={rtl ? "حذف" : "Delete"} onClick={() => deleteProduct(product)}>
                <Trash2 size={16} />
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
