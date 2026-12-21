// Mock Data
const categories = [
    { name: 'Top Offers', img: 'https://rukminim1.flixcart.com/fk-p-flap/128/128/image/698ba0ce2aaf602f.png?q=100' },
    { name: 'Mobiles & Tablets', img: 'https://rukminim1.flixcart.com/flap/128/128/image/22fddf3c7da42f04.png?q=100' },
    { name: 'Electronics', img: 'https://rukminim1.flixcart.com/flap/128/128/image/69c6589653afdb9a.png?q=100' },
    { name: 'TVs & Appliances', img: 'https://rukminim1.flixcart.com/flap/128/128/image/ab7e2b022a4587dd.png?q=100' },
    { name: 'Fashion', img: 'https://rukminim1.flixcart.com/flap/128/128/image/0ff199d1bd27eb98.png?q=100' },
    { name: 'Beauty', img: 'https://rukminim1.flixcart.com/flap/128/128/image/dff3f7adcf3a90c6.png?q=100' },
    { name: 'Home & Kitchen', img: 'https://rukminim1.flixcart.com/flap/128/128/image/ee16cadc08d2981z.png?q=100' },
    { name: 'Furniture', img: 'https://rukminim1.flixcart.com/flap/128/128/image/ab157424b5539d89.png?q=100' },
    { name: 'Flights', img: 'https://rukminim1.flixcart.com/flap/128/128/image/71050627a69b16df.png?q=100' }
];

const dealsOfTheDay = [
    { id: 1, title: 'Wireless Earbuds', price: 29.99, img: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=300&q=80' },
    { id: 2, title: 'Fitness Smartwatch', price: 49.99, img: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=300&q=80' },
    { id: 3, title: 'DSLR Camera', price: 450.00, img: 'https://images.unsplash.com/photo-1526738549149-8e07eca6c147?auto=format&fit=crop&w=300&q=80' },
    { id: 4, title: 'Running Shoes', price: 39.99, img: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=300&q=80' },
    { id: 5, title: 'Gaming Mouse', price: 19.99, img: 'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?auto=format&fit=crop&w=300&q=80' }
];

const electronics = [
    { id: 6, title: 'Bluetooth Speaker', price: 25.00, img: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=300&q=80' },
    { id: 7, title: 'Professional Headset', price: 59.99, img: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=300&q=80' },
    { id: 8, title: 'Smartphone Gimbal', price: 89.99, img: 'https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=300&q=80' },
    { id: 9, title: 'Mechanical Keyboard', price: 75.00, img: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=300&q=80' },
    { id: 10, title: 'LED Monitor', price: 149.99, img: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=300&q=80' }
];

let cart = [];

// DOM Elements
const categoriesContainer = document.getElementById('categories-container');
const dealsGrid = document.getElementById('deals-grid');
const electronicsGrid = document.getElementById('electronics-grid');
const loginModalBtn = document.getElementById('login-modal-btn');
const loginModal = document.getElementById('login-modal');
const closeLoginBtn = document.getElementById('close-login');
const cartIcon = document.getElementById('cart-icon');
const cartModal = document.getElementById('cart-modal');
const closeCartBtn = document.getElementById('close-cart');
const cartItemsContainer = document.getElementById('cart-items-container');
const cartFooter = document.getElementById('cart-footer');
const cartTotalPrice = document.getElementById('cart-total-price');
const cartItemCount = document.getElementById('cart-item-count');
const cartCountBadge = document.querySelector('.cart-count');
const loginForm = document.getElementById('login-form');
const searchInput = document.getElementById('search-input');

// Initialize App
function init() {
    renderCategories();
    renderProducts(dealsOfTheDay, dealsGrid);
    renderProducts(electronics, electronicsGrid);
    setupCarousel();
    setupEventListeners();
}

// Render Categories
function renderCategories() {
    categoriesContainer.innerHTML = categories.map(cat => `
        <a href="#" class="category-item">
            <img src="${cat.img}" alt="${cat.name}">
            <span>${cat.name}</span>
        </a>
    `).join('');
}

// Render Products
function renderProducts(products, container) {
    container.innerHTML = products.map(product => `
        <div class="product-card">
            <div class="product-img-container">
                <img src="${product.img}" alt="${product.title}">
            </div>
            <div class="product-title">${product.title}</div>
            <div class="product-price">$${product.price.toFixed(2)}</div>
            <button class="add-to-cart-btn" onclick="addToCart(${product.id})">Add to Cart</button>
        </div>
    `).join('');
}

// Carousel Logic
function setupCarousel() {
    const slides = document.querySelectorAll('.slide');
    const nextBtn = document.getElementById('next-slide');
    const prevBtn = document.getElementById('prev-slide');
    let currentSlide = 0;

    function showSlide(index) {
        slides.forEach(slide => slide.classList.remove('active'));
        slides[index].classList.add('active');
    }

    nextBtn.addEventListener('click', () => {
        currentSlide = (currentSlide + 1) % slides.length;
        showSlide(currentSlide);
    });

    prevBtn.addEventListener('click', () => {
        currentSlide = (currentSlide - 1 + slides.length) % slides.length;
        showSlide(currentSlide);
    });

    setInterval(() => {
        currentSlide = (currentSlide + 1) % slides.length;
        showSlide(currentSlide);
    }, 4000);
}

// Event Listeners
function setupEventListeners() {
    // Login Modal
    loginModalBtn.addEventListener('click', () => loginModal.classList.add('active'));
    closeLoginBtn.addEventListener('click', () => loginModal.classList.remove('active'));
    loginModal.addEventListener('click', (e) => {
        if (e.target === loginModal) loginModal.classList.remove('active');
    });

    // Cart Drawer
    cartIcon.addEventListener('click', (e) => {
        e.preventDefault();
        cartModal.classList.add('active');
    });
    closeCartBtn.addEventListener('click', () => cartModal.classList.remove('active'));
    cartModal.addEventListener('click', (e) => {
        if (e.target === cartModal) cartModal.classList.remove('active');
    });

    // Login Form Submit
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        alert('OTP sent successfully to your mobile number!');
        loginModal.classList.remove('active');
    });

    // Search Filter Simulation
    searchInput.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase();
        const allProducts = [...dealsOfTheDay, ...electronics];
        const filtered = allProducts.filter(p => p.title.toLowerCase().includes(query));
        renderProducts(filtered, dealsGrid);
        if (query.trim() === '') {
            renderProducts(dealsOfTheDay, dealsGrid);
            renderProducts(electronics, electronicsGrid);
        } else {
            electronicsGrid.innerHTML = '';
        }
    });
}

// Cart Logic
window.addToCart = function(productId) {
    const allProducts = [...dealsOfTheDay, ...electronics];
    const product = allProducts.find(p => p.id === productId);
    
    const existingItem = cart.find(item => item.id === productId);
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({ ...product, quantity: 1 });
    }
    updateCartUI();
    cartModal.classList.add('active');
};

window.removeFromCart = function(productId) {
    cart = cart.filter(item => item.id !== productId);
    updateCartUI();
};

function updateCartUI() {
    cartItemCount.innerText = cart.reduce((acc, item) => acc + item.quantity, 0);
    cartCountBadge.innerText = cartItemCount.innerText;

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = `
            <div class="empty-cart">
                <i class="fa-solid fa-cart-shopping"></i>
                <p>Your cart is empty!</p>
                <span>Add items to it now.</span>
            </div>
        `;
        cartFooter.style.display = 'none';
    } else {
        cartItemsContainer.innerHTML = cart.map(item => `
            <div class="cart-item">
                <img src="${item.img}" alt="${item.title}">
                <div class="cart-item-details">
                    <div class="cart-item-title">${item.title}</div>
                    <div class="cart-item-price">$${(item.price * item.quantity).toFixed(2)}</div>
                    <div>Qty: ${item.quantity}</div>
                </div>
                <button class="remove-btn" onclick="removeFromCart(${item.id})"><i class="fa-solid fa-trash"></i></button>
            </div>
        `).join('');
        
        const total = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
        cartTotalPrice.innerText = `$${total.toFixed(2)}`;
        cartFooter.style.display = 'block';
    }
}

// Run initialization
init();