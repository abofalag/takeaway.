// بيانات القائمة - بالعربية وبالجنيه السوداني SDG
const menuItems = [
    // بيتزا
    { id: 1, name: 'بيتزا مارغريتا', price: 500, category: 'pizza', img: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400', desc: 'طماطم كلاسيكية وموزاريلا وباسيل' },
    { id: 2, name: 'بيتزا بيبروني', price: 550, category: 'pizza', img: 'https://images.unsplash.com/photo-1569318373581-bcdf3f39b695?w=400', desc: 'بيبروني حار وجبنة كثيرة' },
    { id: 3, name: 'بيتزا تشيكن BBQ', price: 600, category: 'pizza', img: 'https://images.unsplash.com/photo-1579586140626-0ff46c3a3812?w=400', desc: 'صلصة BBQ ودجاج وبصل أحمر' },
    
    // شاورما
    { id: 4, name: 'شاورما دجاج', price: 400, category: 'shawarma', img: 'https://images.unsplash.com/photo-1579586368605-0430f3e4a831?w=400', desc: 'دجاج ممتعض وصوص ثوم ومخلل' },
    { id: 5, name: 'شاورما لحم', price: 450, category: 'shawarma', img: 'https://images.unsplash.com/photo-1603048297194-8f7d9a977ba9?w=400', desc: 'لحم طري وطحينية وخضار' },
    { id: 6, name: 'شاورما مختلطة', price:2000 , category: 'shawarma', img: 'https://images.unsplash.com/photo-1621996346565-e3dbc353d2a5?w=400', desc: 'دجاج + لحم كومبو' },
    
    // عصائر
    { id: 7, name: 'عصير برتقال طازج', price: 200, category: 'juice', img: 'https://images.unsplash.com/photo-1572844530420-9f691f8cd39d?w=400', desc: '100% برتقال طازج معصور' },
    { id: 8, name: 'عصير مانجو', price: 220, category: 'juice', img: 'https://images.unsplash.com/photo-1579586140626-0ff46c3a3812?w=400', desc: 'عصير مانجو حلو ناضج' },
    { id: 9, name: 'عصير فواكه مختلط', price: 250, category: 'juice', img: 'https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=400', desc: 'برتقال + مانجو + أناناس' }
];


let cart = JSON.parse(localStorage.getItem('cart')) || [];
let user = JSON.parse(localStorage.getItem('user')) || null;
let orders = JSON.parse(localStorage.getItem('orders')) || [];

// DOM Elements
const searchInput = document.getElementById('searchInput');
const tabBtns = document.querySelectorAll('.tab-btn');
const menuItemsEl = document.getElementById('menuItems');
const cartSidebar = document.getElementById('cartSidebar');
const cartItemsEl = document.getElementById('cartItems');
const cartTotalEl = document.getElementById('cartTotal');
const cartCountEl = document.getElementById('cartCount');
const checkoutBtn = document.getElementById('checkoutBtn');
const cartIcon = document.getElementById('cartIcon');
const authModal = document.getElementById('authModal');
const orderModal = document.getElementById('orderModal');
const loginBtn = document.getElementById('loginBtn');

// Init
document.addEventListener('DOMContentLoaded', () => {
    renderMenu();
    renderCart();
    updateUI();
    setupEventListeners();
    loadTheme();
});

// Event Listeners
function setupEventListeners() {
    searchInput.addEventListener('input', filterMenu);
    tabBtns.forEach(btn => btn.addEventListener('click', e => switchTab(e)));
    cartIcon.addEventListener('click', toggleCart);
    loginBtn.addEventListener('click', toggleAuthModal);
    document.querySelector('.close').addEventListener('click', closeModal);
    document.getElementById('toggleAuth').addEventListener('click', toggleAuthType);
    document.getElementById('authForm').addEventListener('submit', handleAuth);
    document.getElementById('orderForm').addEventListener('submit', placeOrder);
    checkoutBtn.addEventListener('click', toggleOrderModal);
    document.getElementById('themeToggle').addEventListener('click', toggleTheme);
}

function renderMenu(filteredItems = menuItems) {
    menuItemsEl.innerHTML = '';
    filteredItems.forEach((item, index) => {
        const itemEl = document.createElement('div');
        itemEl.className = 'menu-item';
        itemEl.style.animationDelay = `${index * 0.1}s`;
        itemEl.innerHTML = `
            <img src="${item.img}" alt="${item.name}" loading="lazy">
            <h3>${item.name}</h3>
            <p>${item.desc}</p>
            <p class="price">${item.price.toLocaleString()} SDG</p>
            <button class="add-to-cart" onclick="addToCart(${item.id})">إضافة للعربة</button>
        `;
        menuItemsEl.appendChild(itemEl);
    });

}

function filterMenu() {
    const query = searchInput.value.toLowerCase();
    const activeTab = document.querySelector('.tab-btn.active').dataset.category;
    
    let filtered = menuItems.filter(item => 
        item.name.toLowerCase().includes(query) &&
        (activeTab === 'all' || item.category === activeTab)
    );
    
    renderMenu(filtered);
}

function switchTab(e) {
    tabBtns.forEach(btn => btn.classList.remove('active'));
    e.target.classList.add('active');
    filterMenu();
}

function addToCart(id) {
    const item = menuItems.find(i => i.id === id);
    const cartItem = cart.find(i => i.id === id);
    
    if (cartItem) {
        cartItem.qty += 1;
    } else {
        cart.push({ ...item, qty: 1 });
    }
    
    saveCart();
    renderCart();
    updateUI();
    animateCart();
}

function removeFromCart(id) {
    cart = cart.filter(i => i.id !== id);
    saveCart();
    renderCart();
    updateUI();
}

function updateQty(id, delta) {
    const cartItem = cart.find(i => i.id === id);
    if (cartItem) {
        cartItem.qty += delta;
        if (cartItem.qty <= 0) {
            removeFromCart(id);
        } else {
            saveCart();
            renderCart();
            updateUI();
        }
    }
}

function renderCart() {
    cartItemsEl.innerHTML = '';
    if (cart.length === 0) {
        cartItemsEl.innerHTML = '<p>Your cart is empty</p>';
        checkoutBtn.disabled = true;
    } else {
        cart.forEach(item => {
            const itemEl = document.createElement('div');
            itemEl.className = 'cart-item';
            itemEl.innerHTML = `
                <div>
                    <strong>${item.name}</strong> - ${item.price.toLocaleString()} SDG
                    <div>الكمية: 
                        <button onclick="updateQty(${item.id}, -1)">-</button>
                        ${item.qty}
                        <button onclick="updateQty(${item.id}, 1)">+</button>
                    </div>
                </div>
                <div>
                    ${(item.price * item.qty).toLocaleString()} SDG
                    <button onclick="removeFromCart(${item.id})" style="background:#dc3545;">حذف</button>
                </div>
            `;
            cartItemsEl.appendChild(itemEl);
        });
        
        // خصم 10% إذا المجموع > 20000 SDG
        let total = cart.reduce((sum, i) => sum + i.price * i.qty, 0);
        if (total > 20000) total *= 0.9;
        cartTotalEl.textContent = total.toLocaleString();
        checkoutBtn.disabled = false;
    }
}

function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

function updateUI() {
    const totalItems = cart.reduce((sum, i) => sum + i.qty, 0);
    cartCountEl.textContent = totalItems;
    loginBtn.textContent = user ? `Hi, ${user.name}` : 'Login';
}

function toggleCart() {
    cartSidebar.classList.toggle('open');
}

// Auth Functions
function toggleAuthModal() {
    authModal.style.display = 'block';
}

function closeModal() {
    authModal.style.display = 'none';
    orderModal.style.display = 'none';
}

function toggleAuthType() {
    const form = document.getElementById('authForm');
    const title = document.getElementById('modalTitle');
    const toggleBtn = document.getElementById('toggleAuth');
    
    if (title.textContent === 'تسجيل الدخول') {
        title.textContent = 'إنشاء حساب';
        toggleBtn.textContent = 'تسجيل الدخول بدلاً من ذلك';
        form.querySelector('button[type=submit]').textContent = 'إنشاء';
    } else {
        title.textContent = 'تسجيل الدخول';
        toggleBtn.textContent = 'إنشاء حساب';
        form.querySelector('button[type=submit]').textContent = 'دخول';
    }
}

function handleAuth(e) {
    e.preventDefault();
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const isRegister = document.getElementById('modalTitle').textContent === 'Register';
    
    if (isRegister) {
        user = { email, name: email.split('@')[0] };
        localStorage.setItem('user', JSON.stringify(user));
    } else {
        // Mock login check
        user = { email, name: email.split('@')[0] };
        localStorage.setItem('user', JSON.stringify(user));
    }
    
    updateUI();
    closeModal();
    alert('تم تسجيل الدخول بنجاح!');
}

// Order Functions
function toggleOrderModal() {
    if (!user) {
        alert('يرجى تسجيل الدخول أولاً');
        toggleAuthModal();
        return;
    }
    orderModal.style.display = 'block';
}

function placeOrder(e) {
    e.preventDefault();
    const name = document.getElementById('orderName').value;
    const address = document.getElementById('orderAddress').value;
    const phone = document.getElementById('orderPhone').value;
    const payment = document.getElementById('orderPayment').value;
    
    const total = parseFloat(cartTotalEl.textContent.replace(/,/g, '')) || 0;
    
    const order = {
        id: Date.now(),
        items: cart.map(i => `${i.name} x${i.qty} (${i.price} SDG)`).join('\\n'),
        total: total,
        customer: { name, address, phone, payment },
        timestamp: new Date().toLocaleString('ar-SD')
    };
    
    // حفظ الطلب محلياً
    orders.unshift(order);
    localStorage.setItem('orders', JSON.stringify(orders));
    
    // إرسال إشعار لصاحب المطعم عبر EmailJS
    emailjs.init('YOUR_PUBLIC_KEY'); // ضع مفتاحك هنا
    
    emailjs.send('YOUR_SERVICE_ID', 'YOUR_TEMPLATE_ID', {
        to_email: 'restaurant-owner@example.com', // بريد صاحب المطعم
        customer_name: name,
        customer_phone: phone,
        customer_address: address,
        order_items: order.items,
        order_total: total + ' SDG',
        order_time: order.timestamp
    }).then(() => {
        console.log('تم إرسال الإشعار لصاحب المطعم!');
    }).catch(err => {
        console.error('خطأ في الإرسال:', err);
    });
    
    // مسح العربة
    cart = [];
    saveCart();
    renderCart();
    updateUI();
    
    closeModal();
    alert('تم إرسال الطلب بنجاح! سيتصل بك صاحب المطعم قريباً.');
    console.log('سجل الطلبات:', orders);
}

// Theme
function toggleTheme() {
    document.body.classList.toggle('dark');
    localStorage.setItem('theme', document.body.classList.contains('dark') ? 'dark' : 'light');
}

function loadTheme() {
    if (localStorage.getItem('theme') === 'dark') {
        document.body.classList.add('dark');
        document.getElementById('themeToggle').textContent = '☀️';
    }
}

document.getElementById('themeToggle').textContent = document.body.classList.contains('dark') ? '☀️' : '🌙';

// Animations
function animateCart() {
    cartCountEl.style.transform = 'scale(1.3)';
    setTimeout(() => cartCountEl.style.transform = 'scale(1)', 200);
}

// Close modals on outside click
window.onclick = (e) => {
    if (e.target.classList.contains('modal')) {
        e.target.style.display = 'none';
    }
};
