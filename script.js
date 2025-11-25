/* script.js
  Full client-side app: products, filters, modal, wishlist, cart, auth, checkout,
  orders, admin (CRUD), profile, dark mode, mock payment.
*/

/* ---------- DATA ---------- */
// (same product list as you provided)
const DEFAULT_PRODUCTS = [
  { id:'pizza_margherita', name:'Margherita Pizza', price:299, image:'images/pizza.jpg', category:'pizza', veg:true, desc:'Classic cheese & tomato' },

  { id:'aloo_tikki_burger', name:'Aloo Tikki Burger', price:139, image:'images/aloo_tikki_burger.jpg', category:'burger', veg:true, desc:'Crispy aloo patty' },
  { id:'paneer_burger', name:'Paneer Burger', price:159, image:'images/paneer_burger.jpg', category:'burger', veg:true, desc:'Paneer slice with sauce' },

  { id:'red_pasta', name:'Red Sauce Pasta', price:180, image:'images/pasta.png', category:'pasta', veg:true, desc:'Penne in red sauce' },

  { id:'tiramisu', name:'Tiramisu', price:220, image:'images/Tiramisu.avif', category:'desserts', veg:true, desc:'Coffee-flavored Italian dessert' },
  { id:'cheesecake', name:'Cheesecake', price:200, image:'images/Cheesecake.jpg', category:'desserts', veg:true, desc:'Creamy cheesecake' },
  { id:'chocolava', name:'Chocolava Cake', price:180, image:'images/chocolava_cake.webp', category:'desserts', veg:true, desc:'Molten chocolate cake' },
  { id:'gulab_jamun', name:'Gulab Jamun', price:90, image:'images/gulab_janum.jpg', category:'desserts', veg:true, desc:'Classic Indian sweet' },
  { id:'rasmalai', name:'Rasmalai', price:120, image:'images/rasmalai.jpg', category:'desserts', veg:true, desc:'Soft cheese dumplings in milk' },

  { id:'masala_tea', name:'Masala Tea', price:40, image:'images/Masala_Tea.webp', category:'drinks', veg:true, desc:'Spiced tea' },
  { id:'cold_coffee', name:'Cold Coffee', price:89, image:'images/Cold_Coffee.avif', category:'drinks', veg:true, desc:'Chilled coffee' },
  { id:'hot_chocolate', name:'Hot Chocolate', price:99, image:'images/Hot_Chocolate.jpg', category:'drinks', veg:true, desc:'Warm chocolate drink' },
  { id:'rose_milk', name:'Rose Milk', price:70, image:'images/rose_milk.jpg', category:'drinks', veg:true, desc:'Sweet rose-flavored milk' },

  { id:'masala_dosa', name:'Masala Dosa', price:90, image:'images/Masala_dosa.webp', category:'south_indian', veg:true, desc:'Crispy dosa with potato' },
  { id:'idli_sambhar', name:'Idli Sambar', price:60, image:'images/idli_sambhar.jpg', category:'south_indian', veg:true, desc:'Soft idlis with sambar' },
  { id:'pesarattu', name:'Pesarattu', price:70, image:'images/pesarattu.jpg', category:'south_indian', veg:true, desc:'Green gram dosa' },

  { id:'paneer_butter', name:'Paneer Butter Masala', price:220, image:'images/paneer_butter_masala.jpg', category:'north_indian', veg:true, desc:'Creamy paneer curry' },
  { id:'chole_bhature', name:'Chole Bhature', price:150, image:'images/chole_bhature.avif', category:'north_indian', veg:true, desc:'Spicy chickpea curry with bhature' },
  { id:'rajma_chawal', name:'Rajma Chawal', price:160, image:'images/Rajma_chawal.webp', category:'north_indian', veg:true, desc:'Kidney beans curry with rice' }
];

// storage keys
const PROD_KEY = 'foodie_products_v1';
const USERS_KEY = 'foodie_users_v1';
const CURRENT_USER_KEY = 'foodie_current_user_v1';
const CART_KEY = 'foodie_cart_v1';
const WISHLIST_KEY = 'foodie_wishlist_v1';
const ORDERS_KEY = 'foodie_orders_v1';

// convenient getters / setters
function readJSON(key, fallback){ try { return JSON.parse(localStorage.getItem(key)) || fallback; } catch(e){ return fallback; } }
function writeJSON(key, val){ localStorage.setItem(key, JSON.stringify(val)); }

// initialize products if not present
if(!localStorage.getItem(PROD_KEY)){
  writeJSON(PROD_KEY, DEFAULT_PRODUCTS);
}
let PRODUCTS = readJSON(PROD_KEY, DEFAULT_PRODUCTS);

// ---------- AUTH ----------
function readUsers(){ return readJSON(USERS_KEY, []); }
function writeUsers(u){ writeJSON(USERS_KEY, u); }
function getCurrentUser(){ return readJSON(CURRENT_USER_KEY, null); }
function setCurrentUser(u){ writeJSON(CURRENT_USER_KEY, u); updateAuthUI(); updateCartCount(); }
function clearCurrentUser(){ localStorage.removeItem(CURRENT_USER_KEY); updateAuthUI(); updateCartCount(); }

// login/signup functions (signup/login pages use these if present)
function handleSignup(){
  const name = document.getElementById('signupName')?.value?.trim();
  const email = document.getElementById('signupEmail')?.value?.trim()?.toLowerCase();
  const pass = document.getElementById('signupPassword')?.value;
  if(!name || !email || !pass) return alert('Please fill all fields');
  if(pass.length < 6) return alert('Password must be at least 6 characters');
  const users = readUsers();
  if(users.some(u=>u.email===email)) return alert('User already exists');
  users.push({ name, email, password: pass, addresses: [] });
  writeUsers(users);
  alert('Account created. Please login.');
  location.href = 'login.html';
}
function handleLogin(){
  const email = document.getElementById('loginEmail')?.value?.trim()?.toLowerCase();
  const pass = document.getElementById('loginPassword')?.value;
  if(!email || !pass) return alert('Please enter email and password');
  const users = readUsers();
  const user = users.find(u=>u.email===email && u.password===pass);
  if(!user) return alert('Invalid email or password');
  setCurrentUser({ name: user.name, email: user.email });
  const params = new URLSearchParams(location.search);
  const returnTo = params.get('return');
  if(returnTo) location.href = returnTo;
  else location.href = 'index.html';
}
function logout(){ clearCurrentUser(); alert('Logged out'); location.href = 'index.html'; }

// update header auth UI across pages
function updateAuthUI(){
  const user = getCurrentUser();
  // list of possible auth container IDs used across pages
  const ids = ['authActions','authActionsProducts','authActionsCart','authActionsLogin','authActionsSignup','authActionsCheckout','authActionsPayment','authActionsProfile'];
  ids.forEach(id=>{
    const el = document.getElementById(id);
    if(!el) return;
    if(user){
      el.innerHTML = `Welcome, <strong style="color:white">${escapeHtml(user.name)}</strong>
        <button onclick="logout()" style="margin-left:10px;padding:6px 10px;border-radius:8px;border:none;background:rgba(255,255,255,0.12);color:#fff;cursor:pointer">Logout</button>
        <a style="color:white;margin-left:8px;text-decoration:underline" href="profile.html">Profile</a>`;
    } else {
      el.innerHTML = `<a href="login.html" style="color:white;text-decoration:none;margin-right:8px">Login</a>
        <a href="signup.html" style="color:white;text-decoration:underline;margin-left:6px">Signup</a>`;
    }
  });
}

// ---------- WISHLIST ----------
function readWishlist(){ return readJSON(WISHLIST_KEY, []); }
function writeWishlist(w){ writeJSON(WISHLIST_KEY, w); }
function toggleWishlist(productId){
  const list = readWishlist();
  const idx = list.indexOf(productId);
  if(idx >= 0) { list.splice(idx,1); alert('Removed from wishlist'); }
  else { list.push(productId); alert('Added to wishlist'); }
  writeWishlist(list);
  renderProductsPage(); // to update heart state
  renderWishlistPage(); // refresh wishlist view if open
}

// ---------- CART ----------
function readCart(){ return readJSON(CART_KEY, []); }
function writeCart(c){ writeJSON(CART_KEY, c); updateCartCount(); }
function updateCartCount(){
  const total = readCart().reduce((s,i) => s + (i.qty||0), 0);
  document.querySelectorAll('.cart-count').forEach(e => e.innerText = total);
}
function addToCartById(id, qty=1){
  if(!getCurrentUser()){
    if(confirm('You must be logged in to add items to cart. Login now?')) location.href = 'login.html?return=' + encodeURIComponent(location.pathname + location.search);
    return;
  }
  const product = PRODUCTS.find(p=>p.id===id);
  if(!product) return alert('Product not found');
  const cart = readCart();
  const idx = cart.findIndex(i=>i.id === id);
  if(idx>=0) cart[idx].qty = (cart[idx].qty||1) + qty;
  else cart.push({ id: product.id, name: product.name, price: product.price, image: product.image, qty });
  writeCart(cart);
  alert(product.name + ' added to cart');
  renderCartPage();
}
function addToCart(id){ addToCartById(id,1); }

// ---------- RENDER PRODUCTS (with filters, search, wishlist) ----------
function renderProductsPage(){
  const grid = document.getElementById('productsGrid');
  if(!grid) return;
  // read UI filters & url params (search or category)
  const url = new URL(location.href);
  const q = new URLSearchParams(url.search);
  const initialCat = (q.get('category') || '').toLowerCase();
  const searchQuery = (q.get('search') || '').toLowerCase();

  const searchInput = document.getElementById('productSearch')?.value?.trim()?.toLowerCase() || searchQuery || '';
  const catFilter = document.getElementById('filterCategory')?.value || initialCat || '';
  const vegFilter = document.getElementById('filterVeg')?.value || 'all';
  const sortBy = document.getElementById('sortBy')?.value || 'default';

  let items = PRODUCTS.slice();

  // category from URL
  if(initialCat) items = items.filter(p => p.category === initialCat);
  // filters / search
  if(catFilter) items = items.filter(p => p.category === catFilter);
  if(searchInput) items = items.filter(p => p.name.toLowerCase().includes(searchInput) || (p.desc||'').toLowerCase().includes(searchInput));
  if(vegFilter === 'veg') items = items.filter(p => p.veg);
  if(vegFilter === 'nonveg') items = items.filter(p => !p.veg);

  // sorting
  if(sortBy === 'price_asc') items.sort((a,b)=>a.price-b.price);
  else if(sortBy === 'price_desc') items.sort((a,b)=>b.price-a.price);
  else if(sortBy === 'name_asc') items.sort((a,b)=>a.name.localeCompare(b.name));

  grid.innerHTML = '';
  const wishlist = readWishlist();
  items.forEach(p => {
    const el = document.createElement('article');
    el.className = 'card';
    el.innerHTML = `
      <img src="${p.image}" alt="${escapeHtml(p.name)}">
      <div class="card-body">
        <h3>${escapeHtml(p.name)}</h3>
        <p class="muted">${escapeHtml(p.desc||'')}</p>
        <div class="card-actions">
          <div>
            <div class="price">₹${p.price}</div>
            <div style="font-size:12px;color:#888">${p.veg ? 'Veg' : 'Non-Veg'}</div>
          </div>
          <div style="display:flex;flex-direction:column;gap:8px;align-items:flex-end">
            <button class="btn" onclick="openProductModal('${p.id}')">Details</button>
            <div style="display:flex;gap:8px">
              <button class="btn outline" onclick="addToCartById('${p.id}')">Add</button>
              <button class="btn outline" onclick="toggleWishlist('${p.id}')">${wishlist.includes(p.id) ? '♥' : '♡'}</button>
            </div>
          </div>
        </div>
      </div>
    `;
    grid.appendChild(el);
  });

  // update header title/sub
  const title = document.getElementById('products-title');
  const sub = document.getElementById('products-sub');
  if(title && sub){
    if(catFilter || initialCat) title.innerText = (catFilter || initialCat).replace(/_/g,' ');
    else title.innerText = 'All Items';
    sub.innerText = `${items.length} items`;
  }
}

// ---------- PRODUCT DETAILS MODAL ----------
let modalQty = 1;
let modalCurrentId = null;
function openProductModal(id){
  const p = PRODUCTS.find(x=>x.id===id);
  if(!p) return alert('Item not found');
  modalCurrentId = id;
  modalQty = 1;
  document.getElementById('modalImg').src = p.image;
  document.getElementById('modalTitle').innerText = p.name;
  document.getElementById('modalDesc').innerText = p.desc || '';
  document.getElementById('modalPrice').innerText = '₹' + p.price;
  document.getElementById('modalQty').innerText = modalQty;
  document.getElementById('productModal').style.display = 'flex';
}
function closeModal(){ const m = document.getElementById('productModal'); if(m) m.style.display = 'none'; }
function modalPlus(){ modalQty++; document.getElementById('modalQty').innerText = modalQty; }
function modalMinus(){ if(modalQty>1) modalQty--; document.getElementById('modalQty').innerText = modalQty; }
function modalAddToCart(){ if(!modalCurrentId) return; addToCartById(modalCurrentId, modalQty); closeModal(); }
function modalWishlist(){ if(!modalCurrentId) return; toggleWishlist(modalCurrentId); renderProductsPage(); }

// ---------- CHECKOUT FLOW ----------
function goToCheckout(){
  if(!getCurrentUser()){
    if(confirm('Login required to checkout. Go to login?')) location.href = 'login.html?return=checkout.html';
    return;
  }
  location.href = 'checkout.html';
}

function renderCheckout(){
  const items = readCart();
  const listNode = document.getElementById('checkoutItems');
  if(!listNode) return;
  listNode.innerHTML = '';
  let subtotal = 0;
  items.forEach(it=>{
    const row = document.createElement('div');
    row.style.display='flex';row.style.justifyContent='space-between';row.style.padding='6px 0';
    row.innerHTML = `<div>${escapeHtml(it.name)} × ${it.qty}</div><div>₹${it.price * it.qty}</div>`;
    listNode.appendChild(row);
    subtotal += it.price * it.qty;
  });
  document.getElementById('checkoutSubtotal').innerText = subtotal;
  document.getElementById('checkoutDiscount').innerText = 0;
  document.getElementById('checkoutDelivery').innerText = 30;
  document.getElementById('checkoutTotal').innerText = subtotal + 30;
}

let ACTIVE_PROMO = null;
const PROMOS = { 'WELCOME50': 50, 'FREEDESSERT': 100 }; // rupee discounts (demo)
function applyPromo(){
  const code = document.getElementById('promoCode').value.trim().toUpperCase();
  if(!code) return alert('Enter promo');
  if(PROMOS[code]){
    ACTIVE_PROMO = { code, amount: PROMOS[code] };
    alert('Applied ' + code);
    updateCheckoutTotal();
  } else alert('Invalid promo');
}
function updateCheckoutTotal(){
  const subtotal = Number(document.getElementById('checkoutSubtotal').innerText || 0);
  const discount = ACTIVE_PROMO ? ACTIVE_PROMO.amount : 0;
  document.getElementById('checkoutDiscount').innerText = discount;
  const delivery = Number(document.getElementById('checkoutDelivery').innerText || 30);
  document.getElementById('checkoutTotal').innerText = Math.max(0, subtotal - discount + delivery);
}
function proceedToPayment(){
  if(!getCurrentUser()){ location.href = 'login.html?return=checkout.html'; return; }
  // validate address fields
  const name = document.getElementById('addrName').value.trim();
  const phone = document.getElementById('addrPhone').value.trim();
  const addr = document.getElementById('addrLine').value.trim();
  if(!name || !phone || !addr) return alert('Please enter address details');
  // save address to user (local)
  const users = readUsers();
  const user = users.find(u => u.email === getCurrentUser().email);
  if(user){
    user.addresses = user.addresses || [];
    user.addresses.push({ name, phone, addr });
    writeUsers(users);
  }
  // store checkout meta (amount) for payment page
  const amount = Number(document.getElementById('checkoutTotal').innerText || 0);
  localStorage.setItem('foodie_checkout_amount', JSON.stringify({ amount, promo: ACTIVE_PROMO }));
  // go to payment
  location.href = 'payment.html';
}

// ---------- PAYMENT (mock) ----------
function renderPaymentPage(){
  const meta = JSON.parse(localStorage.getItem('foodie_checkout_amount') || 'null');
  if(meta){
    const el = document.getElementById('payAmount');
    if(el) el.innerText = meta.amount;
  }
}
function completePayment(method){
  // create order
  const cart = readCart();
  if(!cart.length) return alert('No items in cart');
  const orders = readJSON(ORDERS_KEY, []);
  const orderId = 'ORD' + Date.now();
  const user = getCurrentUser();
  const amount = JSON.parse(localStorage.getItem('foodie_checkout_amount') || 'null')?.amount || cart.reduce((s,i)=>s+i.price*i.qty,0);
  const newOrder = {
    id: orderId,
    user: user ? user.email : 'guest',
    items: cart,
    amount,
    status: 'Received',
    createdAt: new Date().toISOString()
  };
  orders.push(newOrder);
  writeJSON(ORDERS_KEY, orders);
  // clear cart
  writeCart([]);
  localStorage.removeItem('foodie_checkout_amount');
  ACTIVE_PROMO = null;
  alert('Payment successful (mock). Order Id: ' + orderId);
  location.href = 'orders.html';
}

// ---------- ORDERS & TRACKING ----------
function renderOrdersPage(){
  const list = document.getElementById('ordersList');
  if(!list) return;
  const orders = readJSON(ORDERS_KEY, []);
  list.innerHTML = '';
  // if user logged in => only show their orders; otherwise show all (admin)
  const user = getCurrentUser();
  const show = user ? orders.filter(o=>o.user === user.email) : orders;
  show.reverse().forEach(o=>{
    const div = document.createElement('div');
    div.className = 'order-card';
    div.innerHTML = `
      <div style="display:flex;justify-content:space-between;width:100%">
        <div><strong>Order ${o.id}</strong><div class="muted">Placed: ${new Date(o.createdAt).toLocaleString()}</div></div>
        <div>₹${o.amount}</div>
      </div>
      <div style="margin-top:10px">${o.items.map(it=> `<div>${escapeHtml(it.name)} × ${it.qty}</div>`).join('')}</div>
      <div class="status-row" style="margin-top:12px">${renderStatusSteps(o.status)}</div>
      ${!user ? `<div style="margin-top:8px"><button class="btn" onclick="advanceOrder('${o.id}')">Advance Status</button></div>` : ''}
    `;
    list.appendChild(div);
  });
}
function renderStatusSteps(status){
  const steps = ['Received','Preparing','Out for delivery','Delivered'];
  return steps.map(s => `<div class="status-step ${steps.indexOf(s) <= steps.indexOf(status) ? 'active' : ''}"><div class="dot"></div><div>${s}</div></div>`).join('');
}
// admin-only: advance order
function advanceOrder(orderId){
  const orders = readJSON(ORDERS_KEY, []);
  const idx = orders.findIndex(o => o.id === orderId);
  if(idx < 0) return;
  const order = orders[idx];
  const flow = ['Received','Preparing','Out for delivery','Delivered'];
  const curr = flow.indexOf(order.status);
  if(curr < flow.length - 1) orders[idx].status = flow[curr + 1];
  writeJSON(ORDERS_KEY, orders);
  renderOrdersPage();
}

// ---------- PROFILE ----------
function renderProfile(){
  const user = getCurrentUser();
  if(!user) return location.href = 'login.html?return=profile.html';
  const nameEl = document.getElementById('profileName');
  const emailEl = document.getElementById('profileEmail');
  if(nameEl) nameEl.value = user.name;
  if(emailEl) emailEl.value = user.email;
  // show orders
  const orders = readJSON(ORDERS_KEY, []);
  const mine = orders.filter(o => o.user === user.email);
  const node = document.getElementById('userOrders');
  if(!node) return;
  node.innerHTML = '';
  mine.reverse().forEach(o=>{
    const div = document.createElement('div');
    div.className = 'order-card';
    div.innerHTML = `<div><strong>${o.id}</strong> — ₹${o.amount} <div class="muted">Status: ${o.status}</div></div>
      <div style="margin-top:8px">${o.items.map(it=>`<div>${escapeHtml(it.name)} × ${it.qty}</div>`).join('')}</div>
      <div style="margin-top:10px"><a href="orders.html">Track Order</a></div>`;
    node.appendChild(div);
  });
}
function saveProfile(){
  const name = document.getElementById('profileName').value.trim();
  const email = document.getElementById('profileEmail').value.trim();
  if(!name || !email) return alert('Name required');
  const users = readUsers();
  const user = users.find(u=>u.email === email);
  if(user){ user.name = name; writeUsers(users); setCurrentUser({ name: user.name, email: user.email }); alert('Profile saved'); }
}

// ---------- ADMIN PANEL ----------
function adminSave(){
  const id = document.getElementById('admId').value.trim();
  const name = document.getElementById('admName').value.trim();
  const price = Number(document.getElementById('admPrice').value);
  const image = document.getElementById('admImage').value.trim();
  const category = document.getElementById('admCategory').value;
  if(!name || !price || !image) return alert('Fill name, price, image');
  let prods = readJSON(PROD_KEY, DEFAULT_PRODUCTS);
  if(id){
    const idx = prods.findIndex(p => p.id === id);
    if(idx>=0){ prods[idx].name = name; prods[idx].price = price; prods[idx].image = image; prods[idx].category = category; }
    else { prods.push({ id, name, price, image, category, veg:true }); }
  } else {
    const newId = name.toLowerCase().replace(/\s+/g,'_') + '_' + Date.now();
    prods.push({ id:newId, name, price, image, category, veg:true });
  }
  writeJSON(PROD_KEY, prods);
  PRODUCTS = prods;
  renderAdminProducts();
  alert('Saved');
}
function renderAdminProducts(){
  const node = document.getElementById('adminProducts');
  if(!node) return;
  const prods = readJSON(PROD_KEY, DEFAULT_PRODUCTS);
  node.innerHTML = '';
  prods.forEach(p=>{
    const div = document.createElement('div');
    div.className = 'order-card';
    div.innerHTML = `<div style="flex:1"><strong>${p.name}</strong><div class="muted">${p.category} • ₹${p.price}</div></div>
      <div style="display:flex;flex-direction:column;gap:6px">
        <button class="btn" onclick="editProduct('${p.id}')">Edit</button>
        <button class="btn outline" onclick="deleteProduct('${p.id}')">Delete</button>
      </div>`;
    node.appendChild(div);
  });
}
function editProduct(id){
  const prods = readJSON(PROD_KEY, DEFAULT_PRODUCTS);
  const p = prods.find(x=>x.id===id);
  if(!p) return alert('Not found');
  document.getElementById('admId').value = p.id;
  document.getElementById('admName').value = p.name;
  document.getElementById('admPrice').value = p.price;
  document.getElementById('admImage').value = p.image;
  document.getElementById('admCategory').value = p.category || 'pizza';
}
function deleteProduct(id){
  if(!confirm('Delete product?')) return;
  let prods = readJSON(PROD_KEY, DEFAULT_PRODUCTS);
  prods = prods.filter(p=>p.id !== id);
  writeJSON(PROD_KEY, prods);
  PRODUCTS = prods;
  renderAdminProducts();
  renderProductsPage();
}

// ---------- UTILITIES ----------
function escapeHtml(str){ return String(str).replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":"&#39;"}[m])); }

// ---------- CART / WISHLIST RENDERERS ----------
function renderCartPage(){
  const list = document.getElementById('cartList');
  if(!list) return;
  const cart = readCart();
  list.innerHTML = '';
  if(!cart.length){ list.innerHTML = '<div class="muted">Your cart is empty</div>'; updateCartSummary(); return; }
  cart.forEach(item=>{
    const node = document.createElement('div');
    node.className = 'cart-item';
    node.innerHTML = `
      <img src="${item.image}" alt="${escapeHtml(item.name)}">
      <div class="cart-details">
        <div><strong>${escapeHtml(item.name)}</strong></div>
        <div class="muted">₹${item.price} each</div>
        <div class="qty-controls" style="margin-top:8px">
          <button onclick="changeQty('${item.id}', -1)">-</button>
          <div style="padding:0 8px">${item.qty}</div>
          <button onclick="changeQty('${item.id}', 1)">+</button>
          <button onclick="removeFromCart('${item.id}')" style="margin-left:12px;" class="btn outline remove-btn">Remove</button>
        </div>
      </div>
    `;
    list.appendChild(node);
  });
  updateCartSummary();
}
function changeQty(id, delta){
  const cart = readCart();
  const idx = cart.findIndex(c => c.id === id);
  if(idx < 0) return;
  cart[idx].qty = Math.max(1, (cart[idx].qty||1) + delta);
  writeCart(cart);
  renderCartPage();
}
function removeFromCart(id){
  let cart = readCart();
  cart = cart.filter(c => c.id !== id);
  writeCart(cart);
  renderCartPage();
}
function updateCartSummary(){
  const cart = readCart();
  const subtotal = cart.reduce((s,i) => s + (i.price * i.qty), 0);
  const delivery = cart.length ? 30 : 0;
  const total = subtotal + delivery;
  const elSubtotal = document.getElementById('cartSubtotal');
  const elDelivery = document.getElementById('cartDelivery');
  const elTotal = document.getElementById('cartTotal');
  if(elSubtotal) elSubtotal.innerText = subtotal;
  if(elDelivery) elDelivery.innerText = delivery;
  if(elTotal) elTotal.innerText = total;
  updateCartCount();
}

// wishlist renderer
function renderWishlistPage(){
  const node = document.getElementById('wishlistItems');
  if(!node) return;
  const ids = readWishlist();
  if(!ids.length){ node.innerHTML = '<div class="muted">No items in wishlist</div>'; return; }
  const items = ids.map(id => PRODUCTS.find(p => p.id === id)).filter(Boolean);
  node.innerHTML = '';
  items.forEach(item=>{
    const div = document.createElement('div');
    div.className = 'cart-item';
    div.innerHTML = `
      <img src="${item.image}" alt="${escapeHtml(item.name)}">
      <div class="cart-details">
        <div><strong>${escapeHtml(item.name)}</strong></div>
        <div class="muted">₹${item.price}</div>
        <div style="margin-top:8px">
          <button class="btn" onclick="addToCartById('${item.id}')">Add to cart</button>
          <button class="btn outline" onclick="toggleWishlist('${item.id}')">Remove</button>
        </div>
      </div>
    `;
    node.appendChild(div);
  });
}

// ---------- SEARCH HANDLING ----------
function setupSearchBindings(){
  const homeSearch = document.getElementById('homeSearch');
  if(homeSearch){
    homeSearch.addEventListener('keydown', (e)=>{
      if(e.key === 'Enter'){
        const q = homeSearch.value.trim();
        if(q) location.href = 'products.html?search=' + encodeURIComponent(q.toLowerCase().replace(/\s+/g,'_'));
      }
    });
  }
  // product page inline search triggers render
  const productSearch = document.getElementById('productSearch');
  if(productSearch){
    // type to filter locally
    productSearch.addEventListener('input', ()=> renderProductsPage());
    productSearch.addEventListener('keydown', (e)=>{
      if(e.key === 'Enter'){
        const first = document.querySelector('.products-grid .card');
        if(first){
          const name = first.querySelector('h3').innerText;
          const product = PRODUCTS.find(p=>p.name === name);
          if(product) openProductModal(product.id);
        }
      }
    });
  }
}

// ---------- INIT / BIND EVENTS ----------
document.addEventListener('DOMContentLoaded', ()=>{
  // refresh PRODUCTS from storage
  PRODUCTS = readJSON(PROD_KEY, DEFAULT_PRODUCTS);

  // modal events
  const modal = document.getElementById('productModal');
  if(modal){
    const mc = document.getElementById('modalClose');
    if(mc) mc.addEventListener('click', closeModal);
    const plus = document.getElementById('modalQtyPlus');
    const minus = document.getElementById('modalQtyMinus');
    const addBtn = document.getElementById('modalAddToCart');
    const wishBtn = document.getElementById('modalWishlist');
    if(plus) plus.addEventListener('click', modalPlus);
    if(minus) minus.addEventListener('click', modalMinus);
    if(addBtn) addBtn.addEventListener('click', modalAddToCart);
    if(wishBtn) wishBtn.addEventListener('click', ()=>{ modalWishlist(); renderProductsPage(); });
    modal.addEventListener('click', (e)=>{ if(e.target===modal) closeModal(); });
  }

  setupSearchBindings();

  ['filterCategory','filterVeg','sortBy'].forEach(id=>{
    const el = document.getElementById(id);
    if(el) el.addEventListener('change', ()=> renderProductsPage());
  });

  // update UI and render only the sections present on the page
  updateAuthUI();
  updateCartCount();

  if (document.getElementById('productsGrid')) renderProductsPage();
  if (document.getElementById('adminProducts')) renderAdminProducts();
  if (document.getElementById('checkoutItems')) renderCheckout();
  if (document.getElementById('payAmount')) renderPaymentPage();
  if (document.getElementById('profileName')) renderProfile();
  if (document.getElementById('ordersList')) renderOrdersPage();
  if (document.getElementById('cartList')) renderCartPage();
  if (document.getElementById('wishlistItems')) renderWishlistPage();

  // dark-mode toggle (if present)
  const darkToggle = document.getElementById('darkToggle') || document.getElementById('darkToggle2');
  if(darkToggle){
    darkToggle.addEventListener('click', ()=> {
      document.body.classList.toggle('dark');
      localStorage.setItem('foodie_dark', document.body.classList.contains('dark'));
    });
    if(localStorage.getItem('foodie_dark') === 'true') document.body.classList.add('dark');
  }

  // checkout page binding
  const checkoutBtn = document.querySelector('.checkout');
  if(checkoutBtn) checkoutBtn.addEventListener('click', proceedToPayment);
});

// expose some functions to window for HTML inline onclick usage
window.addToCart = addToCart;
window.openProductModal = openProductModal;
window.toggleWishlist = toggleWishlist;
window.handleSignup = handleSignup;
window.handleLogin = handleLogin;
window.logout = logout;
window.goToCheckout = goToCheckout;
window.renderProductsPage = renderProductsPage;
window.renderAdminProducts = renderAdminProducts;
window.adminSave = adminSave;
window.deleteProduct = deleteProduct;
window.editProduct = editProduct;
window.applyPromo = applyPromo;
window.proceedToPayment = proceedToPayment;
window.completePayment = completePayment;
window.renderCheckout = renderCheckout;
window.renderPaymentPage = renderPaymentPage;
window.renderProfile = renderProfile;
window.saveProfile = saveProfile;
window.renderOrdersPage = renderOrdersPage;
window.advanceOrder = advanceOrder;
window.renderCartPage = renderCartPage;
window.renderWishlistPage = renderWishlistPage;
window.changeQty = changeQty;
window.removeFromCart = removeFromCart;
