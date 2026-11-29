
const products = [
  {
    id: 1,
    name: 'ساعة ذهبية',
    category: 'Watches',
    price: 400,
    image: 'images/watch.png'
  },
  {
    id: 2,
    name: 'قلادة فضية',
    category: 'Necklace',
    price: 150,
    image: 'images/necklace.png'
  },
  {
    id: 3,
    name: 'أقراط ذهبية',
    category: 'Earrings',
    price: 200,
    image: 'assets/products/earrings-gold.svg'
  },
  {
    id: 4,
    name: 'ساعة سوداء',
    category: 'Watches',
    price: 350,
    image: 'assets/products/watch-black.svg'
  },
  {
    id: 5,
    name: 'خواتم فضية',
    category: 'Rings',
    price: 580,
    image: 'images/ring.png'
  },
  {
    id: 6,
    name: 'قلادة أنيقة',
    category: 'Necklace',
    price: 150,
    image: 'images/chain.png'
  },
  {
    id: 7,
    name: 'سوار أسود',
    category: 'Bracelet',
    price: 100,
    image: 'assets/products/bracelet-black.svg'
  },
  {
    id: 8,
    name: 'طقم قلادة',
    category: 'Necklace',
    price: 500,
    image: 'assets/products/necklace-set.svg'
  },
  {
    id: 9,
    name: 'طقم أساور ذهبي',
    category: 'Bracelet',
    price: 300,
    image: 'assets/products/bracelet-set.svg'
  }
];

// قراءة البيانات المحفوظة
const read = (key, fallback = []) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
};

let cart = read('atta_cart');
let favorites = read('atta_favorites');
let favoritesOnly = false;

const row = document.getElementById('productsRow');

const categories = {
  Watches: 'ساعات',
  Necklace: 'سلاسل وقلادات',
  Earrings: 'أقراط',
  Rings: 'خواتم',
  Bracelet: 'إكسسوارات'
};

const safe = s => String(s).replace(
  /[&<>"']/g,
  c => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[c])
);

// عرض المنتجات
function render() {
  if (!row) return;

  const q = (
    document.getElementById('searchBox')?.value || ''
  ).trim().toLowerCase();

  const cat =
    document.getElementById('categoryFilter')?.value || 'all';

  const list = products.filter(p =>
    (cat === 'all' || p.category === cat) &&
    (!favoritesOnly || favorites.includes(p.id)) &&
    (
      p.name.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      (categories[p.category] || '').includes(q)
    )
  );

  document.getElementById('resultCount').textContent =
    list.length + ' منتجات';

  row.innerHTML = list.length
    ? list.map(p => `
      <article class="product">

        <img
          loading="lazy"
          src="${p.image}"
          alt="${safe(p.name)}"
        >

        <div class="product-info">

          <h3>${safe(p.name)}</h3>

          <span class="category">
            ${safe(categories[p.category] || p.category)}
          </span>

          <div class="product-bottom">

            <span class="price">
              $ ${p.price}
            </span>

            <div class="actions">

              <button
                class="icon-btn ${favorites.includes(p.id) ? 'active' : ''}"
                aria-label="المفضلة"
                aria-pressed="${favorites.includes(p.id)}"
                onclick="toggleFavorite(${p.id})"
              >
                <i class="fas fa-heart"></i>
              </button>

              <button
                class="add-btn"
                onclick="addCart(${p.id})"
              >
                أضف للسلة
              </button>

            </div>

          </div>

        </div>

      </article>
    `).join('')
    : '<p class="empty">لا توجد منتجات مطابقة للبحث.</p>';

  updateCart();
}

// حفظ السلة والمفضلة
function persist() {
  localStorage.setItem(
    'atta_cart',
    JSON.stringify(cart)
  );

  localStorage.setItem(
    'atta_favorites',
    JSON.stringify(favorites)
  );

  updateCart();
}

// إضافة وحذف المفضلة
function toggleFavorite(id) {
  favorites = favorites.includes(id)
    ? favorites.filter(x => x !== id)
    : [...favorites, id];

  persist();
  render();
}

// عرض المنتجات المفضلة
function showFavorites() {
  favoritesOnly = !favoritesOnly;

  const search = document.getElementById('searchBox');
  const filter = document.getElementById('categoryFilter');

  if (search) search.value = '';
  if (filter) filter.value = 'all';

  document.querySelector('#products h2').textContent =
    favoritesOnly ? 'منتجاتي المفضلة' : 'اكتشف منتجاتنا';

  render();

  document.getElementById('products')?.scrollIntoView({
    behavior: 'smooth'
  });
}

// إضافة منتج للسلة
function addCart(id) {
  const item = cart.find(x => x.id === id);

  if (item) {
    item.qty++;
  } else {
    cart.push({ id, qty: 1 });
  }

  persist();
  openDrawer();
}

// تعديل كمية المنتج
function changeQty(id, delta) {
  const item = cart.find(x => x.id === id);

  if (!item) return;

  item.qty += delta;

  if (item.qty < 1) {
    cart = cart.filter(x => x.id !== id);
  }

  persist();
  renderCart();
}

// حذف منتج من السلة
function removeCart(id) {
  cart = cart.filter(x => x.id !== id);

  persist();
  renderCart();
}

// تحديث عدد المنتجات
function updateCart() {
  const count = cart.reduce(
    (n, x) => n + x.qty,
    0
  );

  const el = document.getElementById('cartCount');

  if (el) {
    el.textContent = count;
  }
}

// عرض محتويات السلة
function renderCart() {
  const box = document.getElementById('cartItems');

  if (!box) return;

  let total = 0;

  box.innerHTML = cart.length
    ? cart.map(c => {

      const p = products.find(x => x.id === c.id);

      if (!p) return '';

      total += p.price * c.qty;

      return `
        <div class="cart-line">

          <img
            src="${p.image}"
            alt="${safe(p.name)}"
          >

          <div>

            <h4>${safe(p.name)}</h4>

            <span class="price">
              $ ${p.price * c.qty}
            </span>

            <div class="qty">

              <button onclick="changeQty(${p.id}, -1)">
                −
              </button>

              <span>${c.qty}</span>

              <button onclick="changeQty(${p.id}, 1)">
                +
              </button>

              <button
                onclick="removeCart(${p.id})"
                aria-label="حذف المنتج"
              >
                <i class="fas fa-trash"></i>
              </button>

            </div>

          </div>

        </div>
      `;

    }).join('')
    : '<div class="empty">سلتك فارغة حاليًا</div>';

  document.getElementById('totalPrice').textContent =
    '$' + total;
}

// فتح السلة
function openDrawer() {
  document.getElementById('cartDrawer')
    ?.classList.add('open');

  document.getElementById('overlay')
    ?.classList.add('show');

  renderCart();
}

// إغلاق السلة
function closeDrawer() {
  document.getElementById('cartDrawer')
    ?.classList.remove('open');

  document.getElementById('overlay')
    ?.classList.remove('show');
}

// البحث
document.getElementById('searchBox')
  ?.addEventListener('input', render);

// التصنيفات
document.getElementById('categoryFilter')
  ?.addEventListener('change', () => {
    favoritesOnly = false;

    document.querySelector('#products h2').textContent =
      'اكتشف منتجاتنا';

    render();
  });

// زر المفضلة
document.querySelector('a[href="#favorites"]')
  ?.addEventListener('click', e => {
    e.preventDefault();
    showFavorites();
  });

// زر فتح السلة
document.getElementById('openCart')
  ?.addEventListener('click', openDrawer);

// زر إغلاق السلة
document.getElementById('closeCart')
  ?.addEventListener('click', closeDrawer);

// إغلاق السلة عند الضغط خارجها
document.getElementById('overlay')
  ?.addEventListener('click', closeDrawer);

// إغلاق السلة بزر Escape
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    closeDrawer();
  }
});

// تحديث السنة
const year = document.getElementById('year');

if (year) {
  year.textContent = new Date().getFullYear();
}

// تشغيل المتجر
render();
