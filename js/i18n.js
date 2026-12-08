/* Lightweight bilingual layer for ShopZone. Arabic/English preference is shared across pages. */
(() => {
  const AR = {"Shop by category": "تسوق حسب الفئة", "Best sellers": "الأكثر مبيعاً", "Deals & discounts": "العروض والخصومات", "See all": "عرض الكل", "See all deals": "عرض جميع العروض", "New arrivals": "وصل حديثاً", "Recommended for you": "موصى به لك", "Trending now": "الأكثر رواجاً", "Top brands": "أفضل العلامات التجارية", "Search products, brands and more": "ابحث عن المنتجات والعلامات التجارية والمزيد", "All": "الكل", "Account": "الحساب", "Your profile": "ملفك الشخصي", "Your orders": "طلباتك", "Your wishlist": "قائمة أمنياتك", "Admin dashboard": "لوحة تحكم المدير", "Sign out": "تسجيل الخروج", "Sign in": "تسجيل الدخول", "Create account": "إنشاء حساب", "New customer?": "عميل جديد؟", "Start here": "ابدأ من هنا", "Returns": "المرتجعات", "& Orders": "والطلبات", "Wishlist": "قائمة الأمنيات", "Cart": "السلة", "Today's Deals": "عروض اليوم", "Best Sellers": "الأكثر مبيعاً", "New Releases": "أحدث المنتجات", "Admin": "الإدارة", "Hello": "مرحباً", "Shop deals": "تسوق العروض", "See what's new": "اكتشف الجديد", "Shop best sellers": "تسوق الأكثر مبيعاً", "Big deals on top electronics": "عروض كبيرة على أفضل الأجهزة الإلكترونية", "Headphones, smart watches, cameras and more at unbeatable prices.": "سماعات وساعات ذكية وكاميرات والمزيد بأسعار لا تُقاوم.", "New season, new style": "موسم جديد، أناقة جديدة", "Fresh arrivals in fashion, home and outdoor gear.": "أحدث المنتجات في الأزياء والمنزل ومستلزمات الأنشطة الخارجية.", "Free shipping over $50": "شحن مجاني للطلبات فوق 50 دولاراً", "Stock up on your favorites and ship for free.": "اشترِ منتجاتك المفضلة واحصل على شحن مجاني.", "Shop": "تسوق", "No categories yet.": "لا توجد فئات حتى الآن.", "No brands yet.": "لا توجد علامات تجارية حتى الآن.", "Add to cart": "أضف إلى السلة", "Out of stock": "غير متوفر", "Add to wishlist": "أضف إلى قائمة الأمنيات", "In your wishlist": "في قائمة أمنياتك", "Removed from wishlist": "تمت الإزالة من قائمة الأمنيات", "Added to wishlist": "تمت الإضافة إلى قائمة الأمنيات", "Label": "التسمية", "Home": "المنزل", "Full name *": "الاسم الكامل *", "Phone *": "الهاتف *", "Street address *": "عنوان الشارع *", "City *": "المدينة *", "State / Region": "الولاية / المنطقة", "Postal code": "الرمز البريدي", "Country *": "الدولة *", "Set as default address": "تعيين كعنوان افتراضي", "Products": "المنتجات", "Categories": "الفئات", "Brands": "العلامات التجارية", "Search": "بحث", "Menu": "القائمة", "Electronics": "الإلكترونيات", "Computers": "أجهزة الكمبيوتر", "Home & Kitchen": "المنزل والمطبخ", "Fashion": "الأزياء", "Books": "الكتب", "Sports & Outdoors": "الرياضة والأنشطة الخارجية"};
  Object.assign(AR, {"Product name (English) *": "اسم المنتج (بالإنجليزية) *", "Product name (Arabic)": "اسم المنتج (بالعربية)", "Brand (English) *": "العلامة التجارية (بالإنجليزية) *", "Brand (Arabic)": "العلامة التجارية (بالعربية)", "Description (English) *": "الوصف (بالإنجليزية) *", "Description (English)": "الوصف (بالإنجليزية)", "Description (Arabic)": "الوصف (بالعربية)", "Category name (English) *": "اسم الفئة (بالإنجليزية) *", "Category name (Arabic)": "اسم الفئة (بالعربية)", "Product name (English)": "اسم المنتج (بالإنجليزية)", "Parent category": "الفئة الرئيسية", "Image URL": "رابط الصورة", "Image URLs (one per line)": "روابط الصور (رابط في كل سطر)", "Tags (comma separated)": "الوسوم (مفصولة بفواصل)", "Original price (for sale badge)": "السعر الأصلي (لإظهار التخفيض)", "Featured (shown in \"Recommended\")": "منتج مميز (يظهر في «موصى به»)", "Visible in the store": "ظاهر في المتجر", "New product": "منتج جديد", "Edit product": "تعديل المنتج", "New category": "فئة جديدة", "Edit category": "تعديل الفئة", "Save": "حفظ", "Cancel": "إلغاء", "Search products": "ابحث عن المنتجات", "Category": "الفئة", "Brand": "العلامة التجارية", "Name": "الاسم", "Price": "السعر", "Stock": "المخزون", "Status": "الحالة", "Products": "المنتجات", "Categories": "الفئات", "Overview": "نظرة عامة", "Orders": "الطلبات", "Users": "المستخدمون", "Coupons": "القسائم", "Home page": "الصفحة الرئيسية"} );
  const KEY = 'shopzone-language';
  const getLang = () => localStorage.getItem(KEY) || 'en';
  const translate = (s) => {
    const raw = s;
    const t = raw.trim();
    if (!t) return raw;
    if (AR[t]) return raw.replace(t, AR[t]);
    // Translate common mixed/interpolated interface strings without touching product data.
    let out = t;
    for (const [en, ar] of Object.entries(AR)) {
      if (en.length > 3 && out.includes(en)) out = out.replaceAll(en, ar);
    }
    return raw.replace(t, out);
  };
  function apply(root=document) {
    if (getLang() !== 'ar') return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(n => { if (!n.parentElement?.closest('script,style,textarea,input,[contenteditable="true"]')) n.nodeValue = translate(n.nodeValue); });
    root.querySelectorAll?.('[placeholder],[title],[aria-label]').forEach(el => {
      ['placeholder','title','aria-label'].forEach(a => { const v=el.getAttribute(a); if(v) el.setAttribute(a, translate(v)); });
    });
    document.documentElement.lang = 'ar';
    document.documentElement.dir = 'rtl';
    document.body?.classList.add('lang-ar');
  }
  function set(lang) {
    localStorage.setItem(KEY, lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.body?.classList.toggle('lang-ar', lang === 'ar');
    location.reload();
  }
  window.I18N = { getLang, set, apply, t: (s) => getLang()==='ar' ? (AR[s] || s) : s };
  document.addEventListener('DOMContentLoaded', () => {
    apply(document.body);
    const observer = new MutationObserver(records => records.forEach(r => {
      r.addedNodes.forEach(n => { if(n.nodeType===Node.TEXT_NODE) n.nodeValue=translate(n.nodeValue); else if(n.nodeType===Node.ELEMENT_NODE) apply(n); });
    }));
    observer.observe(document.body, {childList:true,subtree:true});
  });
})();