// ============================================================
//  JHSPRACELY 购物车与页面渲染逻辑
//  你通常不需要改这个文件，除非想调整页面逻辑
// ============================================================

const CART_KEY = "jhspracely_cart";
const FREE_SHIPPING = 99;   // 满 99 包邮
const SHIPPING_FEE = 8;     // 运费

// ---------- 工具函数 ----------
function fmtPrice(n) {
  return "¥" + parseFloat(n.toFixed(2));
}

function getProduct(id) {
  return PRODUCTS.find((p) => p.id == id);
}

function catName(id) {
  const c = CATEGORIES.find((c) => c.id === id);
  return c ? c.name : "";
}

function stars(rating) {
  return `<span class="star">★</span> ${rating.toFixed(1)}`;
}

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// ---------- 购物车（localStorage） ----------
function getCart() {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY)) || [];
  } catch (e) {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

function cartCount() {
  return getCart().reduce((s, i) => s + i.qty, 0);
}

function cartSubtotal() {
  return getCart().reduce((s, i) => {
    const p = getProduct(i.id);
    return p ? s + p.price * i.qty : s;
  }, 0);
}

function shippingFee() {
  const sub = cartSubtotal();
  if (sub === 0) return 0;
  return sub >= FREE_SHIPPING ? 0 : SHIPPING_FEE;
}

function addToCart(id, qty = 1) {
  const cart = getCart();
  const item = cart.find((i) => i.id == id);
  if (item) item.qty += qty;
  else cart.push({ id: Number(id), qty });
  saveCart(cart);
  updateCartBadge();
  toast("已加入购物车 ✓");
}

function setQty(id, qty) {
  let cart = getCart();
  const item = cart.find((i) => i.id == id);
  if (!item) return;
  item.qty = qty;
  if (item.qty <= 0) cart = cart.filter((i) => i.id != id);
  saveCart(cart);
}

function removeFromCart(id) {
  saveCart(getCart().filter((i) => i.id != id));
}

function clearCart() {
  saveCart([]);
}

// ---------- 通用 UI ----------
function updateCartBadge() {
  document.querySelectorAll("#cartCount").forEach((el) => {
    el.textContent = cartCount();
  });
}

let toastTimer = null;
function toast(msg) {
  let el = document.getElementById("toast");
  if (!el) {
    el = document.createElement("div");
    el.id = "toast";
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 1800);
}

// ---------- 商品卡片 ----------
function productCard(p) {
  const pct = p.originalPrice
    ? Math.round((1 - p.price / p.originalPrice) * 100)
    : 0;
  const img = p.image
    ? `<img class="card-photo" src="${p.image}" alt="${escapeHtml(p.name)}">`
    : `<span class="card-emoji">${p.emoji}</span>`;

  return `
    <a class="card" href="product.html?id=${p.id}">
      <div class="card-img" style="background:linear-gradient(135deg, ${p.colors[0]}, ${p.colors[1]})">
        ${img}
        ${p.tag ? `<span class="card-tag">${p.tag}</span>` : ""}
        ${pct ? `<span class="card-discount">-${pct}%</span>` : ""}
      </div>
      <div class="card-body">
        <div class="card-cat">${catName(p.category)}</div>
        <h3 class="card-name">${escapeHtml(p.name)}</h3>
        <div class="card-meta">
          <span>${stars(p.rating)}</span>
          <span class="sales">已售 ${p.sales}</span>
        </div>
        <div class="card-price">
          <span class="price-now">${fmtPrice(p.price)}</span>
          ${p.originalPrice ? `<span class="price-old">${fmtPrice(p.originalPrice)}</span>` : ""}
        </div>
      </div>
    </a>`;
}

function renderCategoryChips(active) {
  return CATEGORIES.map((c) => {
    const on = c.id === active ? "active" : "";
    const href = c.id === "all" ? "products.html" : `products.html?cat=${c.id}`;
    return `<a class="chip ${on}" href="${href}">${c.name}</a>`;
  }).join("");
}

// ---------- 首页 ----------
function initHome() {
  const featuredGrid = document.getElementById("featuredGrid");
  if (featuredGrid) {
    const featured = [...PRODUCTS].sort((a, b) => b.sales - a.sales).slice(0, 8);
    featuredGrid.innerHTML = featured.map(productCard).join("");
  }
  const catChips = document.getElementById("catChips");
  if (catChips) catChips.innerHTML = renderCategoryChips("all");
}

// ---------- 商品列表页 ----------
function initProducts() {
  const params = new URLSearchParams(location.search);
  let activeCat = params.get("cat") || "all";
  if (!CATEGORIES.some((c) => c.id === activeCat)) activeCat = "all";

  const chipBox = document.getElementById("catChips");
  if (chipBox) chipBox.innerHTML = renderCategoryChips(activeCat);

  const grid = document.getElementById("productsGrid");
  const sortSel = document.getElementById("sortSel");
  const resultCount = document.getElementById("resultCount");

  function renderList() {
    let list = PRODUCTS.filter((p) => activeCat === "all" || p.category === activeCat);

    const sort = sortSel ? sortSel.value : "default";
    if (sort === "price-asc") list.sort((a, b) => a.price - b.price);
    if (sort === "price-desc") list.sort((a, b) => b.price - a.price);
    if (sort === "sales") list.sort((a, b) => b.sales - a.sales);
    if (sort === "rating") list.sort((a, b) => b.rating - a.rating);

    grid.innerHTML = list.length
      ? list.map(productCard).join("")
      : `<p class="empty">该分类暂无商品，敬请期待～</p>`;
    if (resultCount) resultCount.textContent = `共 ${list.length} 件商品`;
  }

  if (sortSel) sortSel.addEventListener("change", renderList);
  renderList();
}

// ---------- 商品详情页 ----------
function initProductDetail() {
  const id = new URLSearchParams(location.search).get("id");
  const p = getProduct(id);
  if (!p) {
    document.getElementById("detail").innerHTML =
      `<p class="empty">商品不存在或已下架，<a href="products.html">返回选购</a></p>`;
    return;
  }

  document.title = `${p.name} - JHSPRACELY`;
  document.getElementById("crumbCat").textContent = catName(p.category);
  document.getElementById("crumbName").textContent = p.name;

  const imgHtml = p.image
    ? `<img class="detail-photo" src="${p.image}" alt="${escapeHtml(p.name)}">`
    : `<span class="detail-emoji">${p.emoji}</span>`;

  document.getElementById("detailImg").innerHTML =
    `<div class="detail-img" style="background:linear-gradient(135deg, ${p.colors[0]}, ${p.colors[1]})">${imgHtml}</div>`;

  document.getElementById("detailInfo").innerHTML = `
    <div class="detail-tags">${p.tag ? `<span class="pill">${p.tag}</span>` : ""}<span class="pill pill-cat">${catName(p.category)}</span></div>
    <h1 class="detail-name">${escapeHtml(p.name)}</h1>
    <div class="detail-meta">${stars(p.rating)} <span class="sales">· 已售 ${p.sales}</span></div>
    <div class="detail-price">
      <span class="price-now big">${fmtPrice(p.price)}</span>
      ${p.originalPrice ? `<span class="price-old">${fmtPrice(p.originalPrice)}</span>` : ""}
      ${p.originalPrice ? `<span class="pill-save">省 ${fmtPrice(p.originalPrice - p.price)}</span>` : ""}
    </div>
    <p class="detail-desc">${escapeHtml(p.description)}</p>
    <ul class="detail-features">
      ${p.features.map((f) => `<li>✓ ${escapeHtml(f)}</li>`).join("")}
    </ul>
    <div class="detail-actions">
      <div class="qty">
        <button type="button" class="qty-btn" onclick="qtyStep(-1)">−</button>
        <span id="qtyVal">1</span>
        <button type="button" class="qty-btn" onclick="qtyStep(1)">+</button>
      </div>
      <button class="btn btn-primary" onclick="addDetailToCart()">加入购物车</button>
      <button class="btn btn-dark" onclick="buyNow()">立即购买</button>
    </div>
    <div class="detail-note">🚚 满 ${fmtPrice(FREE_SHIPPING)} 包邮 · 7 天无理由退换</div>
  `;

  const related = PRODUCTS.filter((x) => x.id != p.id && x.category === p.category)
    .concat(PRODUCTS.filter((x) => x.id != p.id && x.category !== p.category))
    .slice(0, 4);
  document.getElementById("relatedGrid").innerHTML = related.map(productCard).join("");
}

let detailQty = 1;
function qtyStep(d) {
  detailQty = Math.max(1, Math.min(99, detailQty + d));
  document.getElementById("qtyVal").textContent = detailQty;
}
function addDetailToCart() {
  const id = new URLSearchParams(location.search).get("id");
  addToCart(id, detailQty);
}
function buyNow() {
  const id = new URLSearchParams(location.search).get("id");
  addToCart(id, detailQty);
  location.href = "cart.html";
}

// ---------- 购物车页 ----------
function initCart() {
  const box = document.getElementById("cartBox");
  const summary = document.getElementById("cartSummary");

  function render() {
    const cart = getCart();
    if (cart.length === 0) {
      box.innerHTML = `
        <div class="empty-state">
          <div class="empty-emoji">🛒</div>
          <p>购物车还是空的</p>
          <a href="products.html" class="btn btn-primary">去逛逛</a>
        </div>`;
      summary.innerHTML = "";
      updateCartBadge();
      return;
    }

    box.innerHTML = cart.map((i) => {
      const p = getProduct(i.id);
      if (!p) return "";
      const img = p.image
        ? `<img class="cart-photo" src="${p.image}" alt="">`
        : `<span class="cart-emoji" style="background:linear-gradient(135deg, ${p.colors[0]}, ${p.colors[1]})">${p.emoji}</span>`;
      return `
        <div class="cart-item" data-id="${p.id}">
          <a href="product.html?id=${p.id}" class="cart-img">${img}</a>
          <div class="cart-info">
            <a class="cart-name" href="product.html?id=${p.id}">${escapeHtml(p.name)}</a>
            <div class="cart-cat">${catName(p.category)}</div>
            <div class="cart-price">${fmtPrice(p.price)}</div>
          </div>
          <div class="qty">
            <button class="qty-btn" onclick="cartQty(${p.id}, -1)">−</button>
            <span>${i.qty}</span>
            <button class="qty-btn" onclick="cartQty(${p.id}, 1)">+</button>
          </div>
          <div class="cart-line-total">${fmtPrice(p.price * i.qty)}</div>
          <button class="cart-remove" onclick="cartRemove(${p.id})" title="删除">✕</button>
        </div>`;
    }).join("");

    const sub = cartSubtotal();
    const ship = shippingFee();
    summary.innerHTML = `
      <div class="sum-row"><span>商品小计</span><span>${fmtPrice(sub)}</span></div>
      <div class="sum-row"><span>运费</span><span>${ship === 0 ? "免运费" : fmtPrice(ship)}</span></div>
      ${ship > 0 ? `<div class="ship-hint">再买 ${fmtPrice(FREE_SHIPPING - sub)} 即可包邮</div>` : ""}
      <div class="sum-row total"><span>合计</span><span>${fmtPrice(sub + ship)}</span></div>
      <a href="checkout.html" class="btn btn-primary btn-block">去结算</a>`;
    updateCartBadge();
  }

  render();
}

function cartQty(id, d) {
  const item = getCart().find((i) => i.id == id);
  if (!item) return;
  setQty(id, item.qty + d);
  initCart();
}
function cartRemove(id) {
  removeFromCart(id);
  initCart();
}

// ---------- 结算页 ----------
function initCheckout() {
  const box = document.getElementById("checkoutItems");
  const summary = document.getElementById("checkoutSummary");
  const cart = getCart();

  if (cart.length === 0) {
    document.getElementById("checkoutForm").innerHTML = `
      <div class="empty-state">
        <div class="empty-emoji">📦</div>
        <p>还没有可结算的商品</p>
        <a href="products.html" class="btn btn-primary">去逛逛</a>
      </div>`;
    summary.innerHTML = "";
    return;
  }

  box.innerHTML = cart.map((i) => {
    const p = getProduct(i.id);
    return `<div class="mini-item">
      <span>${p.emoji} ${escapeHtml(p.name)} × ${i.qty}</span>
      <span>${fmtPrice(p.price * i.qty)}</span>
    </div>`;
  }).join("");

  const sub = cartSubtotal();
  const ship = shippingFee();
  summary.innerHTML = `
    <div class="sum-row"><span>商品小计</span><span>${fmtPrice(sub)}</span></div>
    <div class="sum-row"><span>运费</span><span>${ship === 0 ? "免运费" : fmtPrice(ship)}</span></div>
    <div class="sum-row total"><span>应付总额</span><span>${fmtPrice(sub + ship)}</span></div>`;
}

function submitOrder() {
  const name = document.getElementById("name").value.trim();
  const phone = document.getElementById("phone").value.trim();
  const addr = document.getElementById("addr").value.trim();
  if (!name || !phone || !addr) {
    toast("请填写完整的收货信息");
    return;
  }
  clearCart();
  updateCartBadge();
  document.getElementById("checkoutForm").innerHTML = `
    <div class="empty-state success">
      <div class="empty-emoji">🎉</div>
      <h3>下单成功！</h3>
      <p>感谢你在 JHSPRACELY 购物～</p>
      <p class="demo-note">（这是演示订单，未接入真实支付。接入微信/支付宝收款后即可真实下单）</p>
      <a href="index.html" class="btn btn-primary">返回首页</a>
    </div>`;
  document.getElementById("checkoutSummary").innerHTML = "";
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// ---------- 启动 ----------
document.addEventListener("DOMContentLoaded", () => {
  updateCartBadge();
  const page = document.body.dataset.page;
  if (page === "home") initHome();
  if (page === "products") initProducts();
  if (page === "product") initProductDetail();
  if (page === "cart") initCart();
  if (page === "checkout") initCheckout();
});
