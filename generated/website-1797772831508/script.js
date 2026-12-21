// Product Database mimicking Flipkart data structure
const products = [
    {
        id: 1,
        title: "APPLE iPhone 14 (Midnight, 128 GB)",
        category: "Mobiles",
        price: 58999,
        originalPrice: 69900,
        discount: "15% off",
        rating: 4.6,
        image: "https://rukminim2.flixcart.com/image/312/312/xif0q/mobile/a/i/v/-original-imagsxcgz8fa5hgh.jpeg?q=70",
        description: "128 GB ROM | 15.4 cm (6.1 inch) Super Retina XDR Display | 12MP + 12MP | 12MP Front Camera | A15 Bionic Chip, 6-core processor."
    },
    {
        id: 2,
        title: "SAMSUNG Galaxy F14 5G (B.A.A.C.G., 128 GB)",
        category: "Mobiles",
        price: 11990,
        originalPrice: 17490,
        discount: "31% off",
        rating: 4.2,
        image: "https://rukminim2.flixcart.com/image/312/312/xif0q/mobile/v/l/s/-original-imagzjhwaaaxubcg.jpeg?q=70",
        description: "6 GB RAM | 128 GB ROM | Expandable Upto 1 TB | 16.76 cm (6.6 inch) Full HD+ Display | 50MP + 2MP | 13MP Front Camera | 6000 mAh Battery."
    },
    {
        id: 3,
        title: "HP Pavilion Ryzen 5 Hexa Core 5600H - (8 GB/512 GB SSD/Windows 11 Home)",
        category: "Electronics",
        price: 49990,
        originalPrice: 71299,
        discount: "29% off",
        rating: 4.4,
        image: "https://rukminim2.flixcart.com/image/312/312/xif0q/computer/2/v/v/-original-imagpsy7nv92hshb.jpeg?q=70",
        description: "Stylish & Portable Thin and Light Laptop with 15.6 inch Full HD Display, B&O Audio, Backlit Keyboard."
    },
    {
        id: 4,
        title: "boAt Rockerz 450 Bluetooth Headset (Luscious Black, On the Ear)",
        category: "Electronics",
        price: 1499,
        originalPrice: 3990,
        discount: "62% off",
        rating: 4.1,
        image: "https://rukminim2.flixcart.com/image/612/612/k2jbyq80/headphone/p/k/n/boat-rockerz-450-original-imafhxgztfbdzv2x.jpeg?q=70",
        description: "Playback up to 15 hours, 40mm Drivers, Padded Ear Cushions, Lightweight Design, Dual Connectivity."
    },
    {
        id: 5,
        title: "Men Regular Fit Solid Casual Shirt",
        category: "Fashion",
        price: 499,
        originalPrice: 1499,
        discount: "66% off",
        rating: 3.9,
        image: "https://rukminim2.flixcart.com/image/612/612/xif0q/shirt/j/z/n/s-st1-vebnor-original-imags3288zz4f9zx.jpeg?q=70",
        description: "Enhance your look with this Casual Solid shirt. Comfortable cotton fabric, full sleeves, perfect for daily wear."
    },
    {
        id: 6,
        title: "Wrangler Men Regular Fit Dark Blue Jeans",
        category: "Fashion",
        price: 1299,
        originalPrice: 3199,
        discount: "59% off",
        rating: 4.0,
        image: "https://rukminim2.flixcart.com/image/612/612/xif0q/jean/m/t/h/32-11354381-wrangler-original-imagp4hyqfhgfhg.jpeg?q=70",
        description: "Classic dark blue denim, regular fit, comfortable stretchable fabric designed for all-day wear."
    },
    {
        id: 7,
        title: "Whirlpool 190 L Direct Cool Single Door 3 Star Refrigerator",
        category: "Appliances",
        price: 13990,
        originalPrice: 18250,
        discount: "23% off",
        rating: 4.3,
        image: "https://rukminim2.flixcart.com/image/612/612/xif0q/refrigerator-new/y/k/u/-original-imags4g7h3hgh3hg.jpeg?q=70",
        description: "Insulated Cooler Technology, 9 Hours Milk Retention during power cuts, Honeycomb Crisper with Moisture Lock."
    },
    {
        id: 8,
        title: "IFB 6 kg 5 Star Front Load Washing Machine",
        category: "Appliances",
        price: 22490,
        originalPrice: 27290,
        discount: "17% off",
        rating: 4.5,
        image: "https://rukminim2.flixcart.com/image/612/612/xif0q/washing-machine-new/m/f/c/-original-imagsfhgfhgfhg.jpeg?q=70",
        description: "Aqua Energie water softener, Crescent Moon drum protects clothes, 2X Power Dual Steam cycle for germ-free wash."
    }
];

const categories = [
    { name: "Top Offers", image: "https://rukminim2.flixcart.com/flap/80/80/image/29327f40e9c4d26b.png?q=100" },
    { name: "Mobiles", image: "https://rukminim2.flixcart.com/flap/80/80/image/22fddf3c7da4c4f4.png?q=100" },
    { name: "Electronics", image: "https://rukminim2.flixcart.com/flap/80/80/image/69c6589653afdb9a.png?q=100" },
    { name: "Fashion", image: "https://rukminim2.flixcart.com/flap/80/80/image/c12afc017e6f24cb.png?q=100" },
    { name: "Appliances", image: "https://rukminim2.flixcart.com/flap/80/80/image/0ff199d1bd27eb98.png?q=100" },
    { name: "Grocery", image: "https://rukminim2.flixcart.com/flap/80/80/image/29327f40e9c4d26b.png?q=100" }
];

let cart = [];
let currentSlide = 0;

// DOM Elements
const productGrid = document.getElementById('product-grid');
const categoriesContainer = document.getElementById('categories-container');
const cartDrawer = document.getElementById('cart-drawer');
const cartIcon = document.getElementById('cart-icon');
const closeCart = document.getElementById('close-cart');
const closeCartBtn = document.getElementById('close-cart-btn');
const overlay = document.getElementById('overlay');
const cartItemsContainer = document.getElementById('cart-items');
const cartFooter = document.getElementById('cart-footer');
const cartTotalPrice = document.getElementById('cart-total-price');
const cartItemCount = document.getElementById('cart-item-count');
const cartCountBadge = document.querySelector('.cart-count');
const productModal = document.getElementById('product-modal');
const closeModal = document.getElementById('close-modal');
const modalContent = document.getElementById('modal-content');
const searchInput = document.getElementById('search-input');
const sectionTitle = document.getElementById('section-title');

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
    renderCategories();
    renderProducts(products);
    setupEventListeners();
    startBannerCarousel();
});

// Render Categories
function renderCategories() {
    categoriesContainer.innerHTML = categories.map(cat => `
        <div class="category-item" onclick="filterCategory('${cat.name === 'Top Offers' ? 'All' : cat.name}')">
            <img src="${cat.image}" alt="${cat.name}">
            <span>${cat.name}</span>
        </div>
    `).join('');
}

// Render Products
function renderProducts(items) {
    if (items.length === 0) {
        productGrid.innerHTML = `<p style="grid-column: 1/-1; text-align:center; padding: 40px; color: var(--text-light);">No products found.</p>`;
        return;
    }

    productGrid.innerHTML = items.map(product => `
        <div class="product-card" onclick="openProductModal(${product.id})">
            <div class="product-rating">${product.rating} <i class="fa-solid fa-star"></i></div>
            <div class="product-img-container">
                <img src="${product.image}" alt="${product.title}">
            </div>
            <h3 class="product-title">${product.title}</h3>
            <div class="product-pricing">
                <span class="current-price">₹${product.price.toLocaleString()}</span>
                <span class="original-price">₹${product.originalPrice.toLocaleString()}</span>
                <span class="discount">${product.discount}</span>
            </div>
            <button class="add-to-cart-btn" onclick="event.stopPropagation(); addToCart(${product.id})">ADD TO CART</button>
        </div>
    `).join('');
}

// Filter Products
function filterCategory(category) {
    const tags = document.querySelectorAll('.filter-tag');
    tags.forEach(tag => {
        if (tag.innerText.toLowerCase() === category.toLowerCase() || (category === 'All' && tag.innerText === 'All')) {
            tag.classList.add('active');
        } else {
            tag.classList.remove('active');
        }
    });

    if (category === 'All') {
        sectionTitle.innerText = 'Featured Products';
        renderProducts(products);
    } else {
        sectionTitle.innerText = `${category} Deals`;
        const filtered = products.filter(p => p.category.toLowerCase() === category.toLowerCase());
        renderProducts(filtered);
    }
}

// Search Functionality
searchInput.addEventListener('input', (e) => {
    const term = e.target.value.toLowerCase();
    const filtered = products.filter(p => p.title.toLowerCase().includes(term) || p.category.toLowerCase().includes(term));
    sectionTitle.innerText = `Search Results for "${e.target.value}"`;
    renderProducts(filtered);
});

// Cart Logic
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    const existingItem = cart.find(item => item.id === productId);

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({ ...product, quantity: 1 });
    }

    updateCart();
    openCartDrawer();
}

function updateCart() {
    const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCountBadge.innerText = totalCount;
    cartItemCount.innerText = totalCount;

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = `
            <div class="empty-cart">
                <i class="fa-solid fa-cart-arrow-down"></i>
                <p>Your cart is empty!</p>
                <button class="shop-now-btn" onclick="closeCartDrawer()">Shop Now</button>
            </div>
        `;
        cartFooter.style.display = 'none';
    } else {
        cartItemsContainer.innerHTML = cart.map(item => `
            <div class="cart-item-card">
                <img src="${item.image}" alt="${item.title}" class="cart-item-img">
                <div class="cart-item-details">
                    <div class="cart-item-title" title="${item.title}">${item.title}</div>
                    <div class="cart-item-price">₹${(item.price * item.quantity).toLocaleString()}</div>
                    <div class="cart-item-actions">
                        <button class="qty-btn" onclick="changeQty(${item.id}, -1)">-</button>
                        <span>${item.quantity}</span>
                        <button class="qty-btn" onclick="changeQty(${item.id}, 1)">+</button>
                        <button class="remove-item" onclick="removeFromCart(${item.id})">Remove</button>
                    </div>
                </div>
            </div>
        `).join('');

        const totalPrice = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        cartTotalPrice.innerText = `₹${totalPrice.toLocaleString()}`;
        cartFooter.style.display = 'block';
    }
}

function changeQty(productId, delta) {
    const item = cart.find(i => i.id === productId);
    if (item) {
        item.quantity += delta;
        if (item.quantity <= 0) {
            removeFromCart(productId);
        } else {
            updateCart();
        }
    }
}

function removeFromCart(productId) {
    cart = cart.filter(i => i.id !== productId);
    updateCart();
}

function openCartDrawer() {
    cartDrawer.classList.add('active');
    overlay.classList.add('active');
}

function closeCartDrawer() {
    cartDrawer.classList.remove('active');
    overlay.classList.remove('active');
}

function checkout() {
    alert('Order placed successfully! Thank you for shopping with Flipkart.');
    cart = [];
    updateCart();
    closeCartDrawer();
}

// Product Details Modal
function openProductModal(productId) {
    const product = products.find(p => p.id === productId);
    modalContent.innerHTML = `
        <div class="modal-left">
            <img src="${product.image}" alt="${product.title}" class="modal-img">
            <div class="modal-buttons">
                <button class="add-to-cart-btn" style="background:#ff9f00;" onclick="addToCart(${product.id}); closeModalHandler();">ADD TO CART</button>
                <button class="add-to-cart-btn" style="background:#fb641b; color:white;" onclick="addToCart(${product.id}); openCartDrawer(); closeModalHandler();">BUY NOW</button>
            </div>
        </div>
        <div class="modal-right">
            <span style="color:var(--text-light); font-size:12px;">${product.category}</span>
            <h2 class="modal-title">${product.title}</h2>
            <div class="product-rating" style="position:static; width: fit-content;">${product.rating} <i class="fa-solid fa-star"></i></div>
            <div class="modal-pricing">
                <span class="modal-current">₹${product.price.toLocaleString()}</span>
                <span class="modal-original">₹${product.originalPrice.toLocaleString()}</span>
                <span class="modal-discount">${product.discount}</span>
            </div>
            <hr style="border:0; border-top:1px solid var(--border-color); margin: 10px 0;">
            <h4>Available offers</h4>
            <p style="font-size:13px; margin-bottom:5px;"><i class="fa-solid fa-tag" style="color:var(--accent-color)"></i> Bank Offer 10% off on SBI Credit Cards, up to ₹1500. On orders of ₹5000 and above</p>
            <p style="font-size:13px; margin-bottom:5px;"><i class="fa-solid fa-tag" style="color:var(--accent-color)"></i> Special Price Get extra 10% off (price inclusive of cashback)</p>
            <h4 style="margin-top:10px;">Description</h4>
            <p style="font-size:14px; color:var(--text-dark); line-height: 1.4;">${product.description}</p>
        </div>
    `;
    productModal.classList.add('active');
    overlay.classList.add('active');
}

function closeModalHandler() {
    productModal.classList.remove('active');
    overlay.classList.remove('active');
}

// Carousel Control
function moveSlide(direction) {
    const slides = document.querySelectorAll('.banner-slide');
    currentSlide = (currentSlide + direction + slides.length) % slides.length;
    document.querySelector('.banner-carousel').style.transform = `translateX(-${currentSlide * 100}%)`;
}

function startBannerCarousel() {
    setInterval(() => {
        moveSlide(1);
    }, 4000);
}

// Event Listeners Setup
function setupEventListeners() {
    cartIcon.addEventListener('click', (e) => {
        e.preventDefault();
        openCartDrawer();
    });

    closeCart.addEventListener('click', closeCartDrawer);
    closeCartBtn.addEventListener('click', closeCartDrawer);
    closeModal.addEventListener('click', closeModalHandler);
    overlay.addEventListener('click', () => {
        closeCartDrawer();
        closeModalHandler();
    });
}