// Mock Product Data
const products = [
    {
        id: 1,
        name: "APPLE iPhone 14 (Midnight, 128 GB)",
        category: "mobiles",
        price: 57999,
        originalPrice: 69900,
        discount: "17% off",
        image: "https://rukminim1.flixcart.com/image/312/312/xif0q/mobile/l/2/c/-original-imagtc34hcbffhca.jpeg?q=70"
    },
    {
        id: 2,
        name: "SAMSUNG Galaxy F14 5G (B.G. 128 GB)",
        category: "mobiles",
        price: 11490,
        originalPrice: 17490,
        discount: "34% off",
        image: "https://rukminim1.flixcart.com/image/312/312/xif0q/mobile/3/5/l/-original-imags37gyh5vfyhs.jpeg?q=70"
    },
    {
        id: 3,
        name: "ASUS Vivobook 15 Core i3 11th Gen",
        category: "electronics",
        price: 32990,
        originalPrice: 49990,
        discount: "34% off",
        image: "https://rukminim1.flixcart.com/image/312/312/xif0q/computer/2/v/q/-original-imagp72ge8hp8wf4.jpeg?q=70"
    },
    {
        id: 4,
        name: "SONY WH-1000XM4 Bluetooth Headset",
        category: "electronics",
        price: 22990,
        originalPrice: 29990,
        discount: "23% off",
        image: "https://rukminim1.flixcart.com/image/612/612/ksp8gsw0/headphone/s/w/q/wh-1000xm4-sony-original-imag5eadzfcg8tgg.jpeg?q=70"
    },
    {
        id: 5,
        name: "NOVEL FAB Cotton Printed Kurta",
        category: "fashion",
        price: 499,
        originalPrice: 1999,
        discount: "75% off",
        image: "https://rukminim1.flixcart.com/image/612/612/xif0q/kurta/c/i/b/xl-pk-set-om-tex-original-imagkjvz3h6uh5zh.jpeg?q=70"
    },
    {
        id: 6,
        name: "PUMA Shuffle Sneakers For Men",
        category: "fashion",
        price: 2399,
        originalPrice: 4999,
        discount: "52% off",
        image: "https://rukminim1.flixcart.com/image/612/612/xif0q/shoe/g/j/k/-original-imagz7g8z8vfx8zx.jpeg?q=70"
    },
    {
        id: 7,
        name: "Butterfly Jet Elite Mixer Grinder",
        category: "appliances",
        price: 2699,
        originalPrice: 5399,
        discount: "50% off",
        image: "https://rukminim1.flixcart.com/image/612/612/xif0q/mixer-grinder-juicer/v/m/e/jet-elite-butterfly-original-imagg2z2g4h59g3v.jpeg?q=70"
    },
    {
        id: 8,
        name: "NESTLE KitKat Chocolates Treat Bag",
        category: "all",
        price: 250,
        originalPrice: 300,
        discount: "16% off",
        image: "https://rukminim1.flixcart.com/image/612/612/k6fd47k0/chocolate-sweet/r/f/n/3-smarties-kitkat-perk-nestle-original-imafzstyzyz8g2zz.jpeg?q=70"
    }
];

// Cart Array
let cart = [];

// DOM Elements
const productGrid = document.getElementById('product-grid');
const productGrid2 = document.getElementById('product-grid-2');
const cartToggle = document.getElementById('cart-toggle');
const cartSidebar = document.getElementById('cart-sidebar');
const closeCart = document.getElementById('close-cart');
const overlay = document.getElementById('overlay');
const cartCount = document.getElementById('cart-count');
const sidebarCartCount = document.getElementById('sidebar-cart-count');
const cartItemsContainer = document.getElementById('cart-items-container');
const cartTotalPrice = document.getElementById('cart-total-price');
const loginBtn = document.getElementById('login-btn');
const loginModal = document.getElementById('login-modal');
const closeModal = document.getElementById('close-modal');
const searchInput = document.getElementById('search-input');
const carouselInner = document.querySelector('.carousel-inner');
const prevBtn = document.querySelector('.prev-btn');
const nextBtn = document.querySelector('.next-btn');
const categoryItems = document.querySelectorAll('.category-item');

// Initialize Page
function init() {
    renderProducts(products, productGrid);
    renderProducts(products.slice().reverse(), productGrid2);
    setupCarousel();
    setupEventListeners();
}

// Render Products
function renderProducts(items, container) {
    container.innerHTML = '';
    if(items.length === 0) {
        container.innerHTML = '<p style="padding: 20px;">No products found.</p>';
        return;
    }
    items.forEach(product => {
        const card = document.createElement('div');
        card.className = 'product-card';
        card.innerHTML = `
            <div class="product-img">
                <img src="${product.image}" alt="${product.name}">
            </div>
            <div class="product-name" title="${product.name}">${product.name}</div>
            <div class="product-price">
                <span class="current-price">₹${product.price.toLocaleString()}</span>
                <span class="original-price">₹${product.originalPrice.toLocaleString()}</span>
                <span class="discount">${product.discount}</span>
            </div>
            <button class="add-to-cart-btn" onclick="addToCart(${product.id})">Add to Cart</button>
        `;
        container.appendChild(card);
    });
}

// Add to Cart
window.addToCart = function(productId) {
    const product = products.find(p => p.id === productId);
    const existingItem = cart.find(item => item.id === productId);

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({ ...product, quantity: 1 });
    }

    updateCartUI();
    openCartDrawer();
};

// Remove from Cart
window.removeFromCart = function(productId) {
    cart = cart.filter(item => item.id !== productId);
    updateCartUI();
};

// Update Cart UI
function updateCartUI() {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = totalItems;
    sidebarCartCount.textContent = totalItems;

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = `
            <div class="empty-cart">
                <img src="https://rukminim1.flixcart.com/www/800/800/promos/05/08/2019/78f8448f-0a06-4df1-8739-e4d0263f3503.png?q=90" alt="Empty Cart">
                <p>Your cart is empty!</p>
                <span>Explore items now.</span>
            </div>
        `;
        cartTotalPrice.textContent = '₹0';
        return;
    }

    cartItemsContainer.innerHTML = '';
    let totalPrice = 0;

    cart.forEach(item => {
        totalPrice += item.price * item.quantity;
        const cartItemEl = document.createElement('div');
        cartItemEl.className = 'cart-item-card';
        cartItemEl.innerHTML = `
            <img src="${item.image}" alt="${item.name}" class="cart-item-img">
            <div class="cart-item-details">
                <div class="cart-item-title">${item.name}</div>
                <div class="cart-item-price">₹${item.price.toLocaleString()} x ${item.quantity}</div>
                <button class="cart-item-remove" onclick="removeFromCart(${item.id})">Remove</button>
            </div>
        `;
        cartItemsContainer.appendChild(cartItemEl);
    });

    cartTotalPrice.textContent = `₹${totalPrice.toLocaleString()}`;
}

// Open/Close Cart
function openCartDrawer() {
    cartSidebar.classList.add('open');
    overlay.classList.add('show');
}

function closeCartDrawer() {
    cartSidebar.classList.remove('open');
    overlay.classList.remove('show');
}

// Carousel Functionality
function setupCarousel() {
    let currentIndex = 0;
    const totalSlides = document.querySelectorAll('.carousel-item').length;

    function showSlide(index) {
        if (index >= totalSlides) currentIndex = 0;
        else if (index < 0) currentIndex = totalSlides - 1;
        else currentIndex = index;
        carouselInner.style.transform = `translateX(-${currentIndex * 100}%)`;
    }

    nextBtn.addEventListener('click', () => showSlide(currentIndex + 1));
    prevBtn.addEventListener('click', () => showSlide(currentIndex - 1));

    setInterval(() => {
        showSlide(currentIndex + 1);
    }, 4000);
}

// Event Listeners setup
function setupEventListeners() {
    cartToggle.addEventListener('click', (e) => {
        e.preventDefault();
        openCartDrawer();
    });

    closeCart.addEventListener('click', closeCartDrawer);
    overlay.addEventListener('click', () => {
        closeCartDrawer();
        loginModal.classList.remove('show');
    });

    loginBtn.addEventListener('click', () => {
        loginModal.classList.add('show');
        overlay.classList.add('show');
    });

    closeModal.addEventListener('click', () => {
        loginModal.classList.remove('show');
        overlay.classList.remove('show');
    });

    // Search functionality
    searchInput.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase();
        const filtered = products.filter(p => p.name.toLowerCase().includes(query) || p.category.toLowerCase().includes(query));
        renderProducts(filtered, productGrid);
    });

    // Category filtering
    categoryItems.forEach(item => {
        item.addEventListener('click', () => {
            const cat = item.getAttribute('data-category');
            if(cat === 'all') {
                renderProducts(products, productGrid);
            } else {
                const filtered = products.filter(p => p.category === cat);
                renderProducts(filtered, productGrid);
            }
        });
    });

    // Checkout simulator
    document.getElementById('checkout-btn').addEventListener('click', () => {
        if(cart.length === 0) {
            alert('Your cart is empty!');
            return;
        }
        alert('Order placed successfully! Thank you for shopping with Flipkart.');
        cart = [];
        updateCartUI();
        closeCartDrawer();
    });
}

// Run initialization
document.addEventListener('DOMContentLoaded', init);