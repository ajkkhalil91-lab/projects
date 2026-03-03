// E-commerce Store - JavaScript

// Product data
const products = [
    {
        id: 1,
        name: 'Wireless Bluetooth Headphones',
        description: 'High-quality wireless headphones with noise cancellation and 20-hour battery life',
        price: 79.99,
        originalPrice: 129.99,
        category: 'electronics',
        icon: 'fa-headphones',
        badge: 'Best Seller'
    },
    {
        id: 2,
        name: 'Smart Fitness Watch',
        description: 'Track your health and fitness with this advanced smartwatch with heart rate monitor',
        price: 149.99,
        originalPrice: 199.99,
        category: 'electronics',
        icon: 'fa-clock',
        badge: 'Sale'
    },
    {
        id: 3,
        name: 'Portable Bluetooth Speaker',
        description: 'Waterproof speaker with 360-degree sound and 12-hour playtime',
        price: 49.99,
        originalPrice: 79.99,
        category: 'electronics',
        icon: 'fa-volume-up',
        badge: 'New'
    },
    {
        id: 4,
        name: 'Premium Cotton T-Shirt',
        description: 'Soft and comfortable 100% organic cotton t-shirt in multiple colors',
        price: 24.99,
        originalPrice: 34.99,
        category: 'clothing',
        icon: 'fa-tshirt',
        badge: null
    },
    {
        id: 5,
        name: 'Denim Jacket',
        description: 'Classic denim jacket with modern fit, perfect for any occasion',
        price: 89.99,
        originalPrice: 119.99,
        category: 'clothing',
        icon: 'fa-user-tie',
        badge: null
    },
    {
        id: 6,
        name: 'Running Sneakers',
        description: 'Lightweight and breathable running shoes with superior cushioning',
        price: 119.99,
        originalPrice: 159.99,
        category: 'clothing',
        icon: 'fa-shoe-prints',
        badge: 'Popular'
    },
    {
        id: 7,
        name: 'Modern Table Lamp',
        description: 'Elegant table lamp with adjustable brightness and wireless charging',
        price: 59.99,
        originalPrice: 89.99,
        category: 'home',
        icon: 'fa-lightbulb',
        badge: 'Sale'
    },
    {
        id: 8,
        name: 'Cozy Throw Blanket',
        description: 'Super soft fleece blanket, perfect for cold evenings',
        price: 34.99,
        originalPrice: 49.99,
        category: 'home',
        icon: 'fa-bed',
        badge: null
    },
    {
        id: 9,
        name: 'Coffee Maker',
        description: 'Programmable coffee maker with thermal carafe and brew strength control',
        price: 79.99,
        originalPrice: 109.99,
        category: 'home',
        icon: 'fa-mug-hot',
        badge: 'New'
    },
    {
        id: 10,
        name: 'Yoga Mat Pro',
        description: 'Extra thick non-slip yoga mat with carrying strap',
        price: 39.99,
        originalPrice: 59.99,
        category: 'sports',
        icon: 'fa-dumbbell',
        badge: null
    },
    {
        id: 11,
        name: 'Basketball',
        description: 'Official size indoor/outdoor basketball with superior grip',
        price: 29.99,
        originalPrice: 39.99,
        category: 'sports',
        icon: 'fa-basketball-ball',
        badge: null
    },
    {
        id: 12,
        name: 'Tennis Racket',
        description: 'Professional grade tennis racket with carbon fiber frame',
        price: 129.99,
        originalPrice: 179.99,
        category: 'sports',
        icon: 'fa-table-tennis',
        badge: 'Premium'
    }
];

// Cart state
let cart = JSON.parse(localStorage.getItem('cart')) || [];
let currentCategory = 'all';
let currentView = 'grid';
let searchTerm = '';

// DOM Elements
const productsGrid = document.getElementById('productsGrid');
const cartBtn = document.getElementById('cartBtn');
const cartSidebar = document.getElementById('cartSidebar');
const cartOverlay = document.getElementById('cartOverlay');
const closeCart = document.getElementById('closeCart');
const cartItems = document.getElementById('cartItems');
const cartCount = document.getElementById('cartCount');
const cartTotal = document.getElementById('cartTotal');
const checkoutBtn = document.getElementById('checkoutBtn');
const clearCartBtn = document.getElementById('clearCartBtn');
const checkoutModal = document.getElementById('checkoutModal');
const closeCheckout = document.getElementById('closeCheckout');
const checkoutForm = document.getElementById('checkoutForm');
const successModal = document.getElementById('successModal');
const continueShopping = document.getElementById('continueShopping');
const productSearch = document.getElementById('productSearch');
const navLinks = document.querySelectorAll('.nav-link');
const viewBtns = document.querySelectorAll('.view-btn');
const noProducts = document.getElementById('noProducts');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    renderProducts();
    updateCart();
    setupEventListeners();
});

// Setup event listeners
function setupEventListeners() {
    // Cart toggle
    cartBtn.addEventListener('click', openCart);
    closeCart.addEventListener('click', closeCartFunc);
    cartOverlay.addEventListener('click', closeCartFunc);
    
    // Checkout
    checkoutBtn.addEventListener('click', openCheckout);
    closeCheckout.addEventListener('click', closeCheckoutFunc);
    clearCartBtn.addEventListener('click', clearCart);
    
    // Checkout form
    checkoutForm.addEventListener('submit', handleCheckout);
    
    // Continue shopping
    continueShopping.addEventListener('click', () => {
        successModal.classList.remove('active');
    });
    
    // Search
    productSearch.addEventListener('input', (e) => {
        searchTerm = e.target.value.toLowerCase();
        renderProducts();
    });
    
    // Category navigation
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            navLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');
            currentCategory = link.dataset.category;
            renderProducts();
        });
    });
    
    // View toggle
    viewBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            viewBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentView = btn.dataset.view;
            productsGrid.classList.toggle('list-view', currentView === 'list');
        });
    });
    
    // Keyboard accessibility
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            if (checkoutModal.classList.contains('active')) {
                closeCheckoutFunc();
            } else if (cartSidebar.classList.contains('active')) {
                closeCartFunc();
            }
        }
    });
}

// Render products
function renderProducts() {
    const filteredProducts = products.filter(product => {
        const matchesCategory = currentCategory === 'all' || product.category === currentCategory;
        const matchesSearch = product.name.toLowerCase().includes(searchTerm) || 
                             product.description.toLowerCase().includes(searchTerm);
        return matchesCategory && matchesSearch;
    });
    
    if (filteredProducts.length === 0) {
        productsGrid.innerHTML = '';
        noProducts.style.display = 'block';
        return;
    }
    
    noProducts.style.display = 'none';
    
    productsGrid.innerHTML = filteredProducts.map(product => `
        <article class="product-card" data-id="${product.id}">
            <div class="product-image">
                ${product.badge ? `<span class="product-badge">${product.badge}</span>` : ''}
                <i class="fas ${product.icon}"></i>
            </div>
            <div class="product-info">
                <div class="product-category">${product.category}</div>
                <h3 class="product-title">${product.name}</h3>
                <p class="product-description">${product.description}</p>
                <div class="product-footer">
                    <div class="product-price">
                        $${product.price.toFixed(2)}
                        ${product.originalPrice ? `<span class="original-price">$${product.originalPrice.toFixed(2)}</span>` : ''}
                    </div>
                    <button class="add-to-cart-btn" onclick="addToCart(${product.id})">
                        <i class="fas fa-cart-plus"></i> Add
                    </button>
                </div>
            </div>
        </article>
    `).join('');
}

// Add to cart
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    
    const existingItem = cart.find(item => item.id === productId);
    
    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            icon: product.icon,
            quantity: 1
        });
    }
    
    saveCart();
    updateCart();
    openCart();
}

// Remove from cart
function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    saveCart();
    updateCart();
}

// Update quantity
function updateQuantity(productId, change) {
    const item = cart.find(item => item.id === productId);
    if (!item) return;
    
    item.quantity += change;
    
    if (item.quantity <= 0) {
        removeFromCart(productId);
    } else {
        saveCart();
        updateCart();
    }
}

// Clear cart
function clearCart() {
    if (confirm('Are you sure you want to clear your cart?')) {
        cart = [];
        saveCart();
        updateCart();
        closeCartFunc();
    }
}

// Save cart to localStorage
function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

// Update cart UI
function updateCart() {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    const totalPrice = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    cartCount.textContent = totalItems;
    cartTotal.textContent = `$${totalPrice.toFixed(2)}`;
    checkoutBtn.disabled = totalItems === 0;
    
    if (cart.length === 0) {
        cartItems.innerHTML = `
            <div class="cart-empty">
                <i class="fas fa-shopping-basket"></i>
                <p>Your cart is empty</p>
            </div>
        `;
        return;
    }
    
    cartItems.innerHTML = cart.map(item => `
        <div class="cart-item">
            <div class="cart-item-image">
                <i class="fas ${item.icon}"></i>
            </div>
            <div class="cart-item-info">
                <div class="cart-item-title">${item.name}</div>
                <div class="cart-item-price">$${item.price.toFixed(2)}</div>
                <div class="cart-item-quantity">
                    <button class="qty-btn" onclick="updateQuantity(${item.id}, -1)">-</button>
                    <span class="cart-item-qty">${item.quantity}</span>
                    <button class="qty-btn" onclick="updateQuantity(${item.id}, 1)">+</button>
                    <button class="remove-item-btn" onclick="removeFromCart(${item.id})" aria-label="Remove item">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

// Open cart
function openCart() {
    cartSidebar.classList.add('active');
    cartOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
}

// Close cart
function closeCartFunc() {
    cartSidebar.classList.remove('active');
    cartOverlay.classList.remove('active');
    document.body.style.overflow = 'auto';
}

// Open checkout
function openCheckout() {
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const tax = total * 0.1;
    const finalTotal = total + tax;
    
    document.getElementById('summarySubtotal').textContent = `$${total.toFixed(2)}`;
    document.getElementById('summaryTax').textContent = `$${tax.toFixed(2)}`;
    document.getElementById('summaryTotal').textContent = `$${finalTotal.toFixed(2)}`;
    
    closeCartFunc();
    checkoutModal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

// Close checkout
function closeCheckoutFunc() {
    checkoutModal.classList.remove('active');
    document.body.style.overflow = 'auto';
    checkoutForm.reset();
}

// Handle checkout
function handleCheckout(e) {
    e.preventDefault();
    
    // Generate order number
    const orderNumber = 'SZ' + Date.now().toString().slice(-8);
    document.getElementById('orderNumber').textContent = orderNumber;
    
    // Clear cart
    cart = [];
    saveCart();
    updateCart();
    
    // Show success
    closeCheckoutFunc();
    successModal.classList.add('active');
}
