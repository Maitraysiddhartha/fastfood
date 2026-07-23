/* ============================================
   FASTFOODHUB - Main JavaScript
   Author: FastFoodHub Team
   Features: Cart System, Scroll Animations,
             Back to Top, Animated Counters,
             Toast Notifications, Form Validation
   ============================================ */

// =============================================
// GLOBALS & STATE
// =============================================
let cart = JSON.parse(localStorage.getItem('ffh_cart')) || [];
let cartOpen = false;

// =============================================
// DOM READY
// =============================================
document.addEventListener('DOMContentLoaded', () => {
    initMobileMenu();
    initScrollHeader();
    initSmoothScroll();
    initCart();
    initScrollAnimations();
    initBackToTop();
    initAnimatedCounters();
    initToast();
    initFormValidation();

    // Page-specific inits
    if (document.querySelector('.full-menu-grid')) {
        initMenuFilters();
    }
});

// =============================================
// 1. MOBILE MENU TOGGLE
// =============================================
function initMobileMenu() {
    const menuToggle = document.getElementById('menuToggle');
    const nav = document.getElementById('nav');

    if (!menuToggle || !nav) return;

    menuToggle.addEventListener('click', () => {
        nav.classList.toggle('open');
        menuToggle.classList.toggle('active');
    });

    document.querySelectorAll('nav a').forEach(link => {
        link.addEventListener('click', () => {
            nav.classList.remove('open');
            menuToggle.classList.remove('active');
        });
    });
}

// =============================================
// 2. SCROLL HEADER EFFECT
// =============================================
function initScrollHeader() {
    const header = document.getElementById('header');
    if (!header) return;

    window.addEventListener('scroll', () => {
        header.classList.toggle('scrolled', window.scrollY > 50);
    });
}

// =============================================
// 3. SMOOTH SCROLL FOR ANCHOR LINKS
// =============================================
function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            if (href === '#') return;
            e.preventDefault();
            const target = document.querySelector(href);
            if (target) {
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });
}

// =============================================
// 4. SHOPPING CART SYSTEM
// =============================================
function initCart() {
    // Cart DOM elements
    renderCartCount();
    createCartSidebar();

    // Add to cart buttons
    document.querySelectorAll('.btn-add-to-cart').forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.stopPropagation();
            const menuItem = this.closest('.menu-item');
            if (!menuItem) return;

            const name = menuItem.querySelector('h3')?.textContent.trim() || 'Item';
            const priceEl = menuItem.querySelector('.menu-item-price');
            let price = 0;
            if (priceEl) {
                const raw = priceEl.textContent.trim();
                const match = raw.match(/₹(\d+)/);
                price = match ? parseInt(match[1]) : 0;
            }

            addToCart({ name, price, quantity: 1 });
            showToast(`🍔 "${name}" added to cart!`, 'success');
        });
    });
}

function createCartSidebar() {
    // Remove existing if any
    const existing = document.getElementById('cartSidebar');
    if (existing) existing.remove();

    const sidebar = document.createElement('div');
    sidebar.id = 'cartSidebar';
    sidebar.className = 'cart-sidebar';
    sidebar.innerHTML = `
        <div class="cart-sidebar-header">
            <h3>🛒 Your Cart</h3>
            <button class="cart-close-btn" id="cartCloseBtn" aria-label="Close cart">&times;</button>
        </div>
        <div class="cart-sidebar-items" id="cartItems">
            ${cart.length === 0 ? '<p class="cart-empty-msg">Your cart is empty. Start adding some delicious items! 🍔</p>' : ''}
        </div>
        <div class="cart-sidebar-footer">
            <div class="cart-total">
                <span>Total:</span>
                <span id="cartTotal">₹0</span>
            </div>
            <button class="btn-checkout" id="checkoutBtn">Checkout 🚀</button>
            <button class="btn-clear-cart" id="clearCartBtn">Clear Cart 🗑️</button>
        </div>
    `;
    document.body.appendChild(sidebar);

    // Overlay
    const overlay = document.createElement('div');
    overlay.id = 'cartOverlay';
    overlay.className = 'cart-overlay';
    document.body.appendChild(overlay);

    // Events
    document.getElementById('cartCloseBtn')?.addEventListener('click', toggleCart);
    overlay.addEventListener('click', toggleCart);
    document.getElementById('clearCartBtn')?.addEventListener('click', clearCart);
    document.getElementById('checkoutBtn')?.addEventListener('click', () => {
        if (cart.length === 0) {
            showToast('🛒 Your cart is empty! Add some items first.', 'error');
            return;
        }
        showToast('🎉 Order placed! We\'ll deliver soon. Stay hungry! 🍔', 'success');
        clearCart();
    });

    // Cart toggle icon - add to header
    addCartIcon();

    renderCartItems();

    // Listen for Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && cartOpen) toggleCart();
    });
}

function addCartIcon() {
    // Remove existing cart icon if any
    const existingIcon = document.querySelector('.cart-icon-btn');
    if (existingIcon) return;

    const headerContainer = document.querySelector('.header-container');
    if (!headerContainer) return;

    const cartIcon = document.createElement('button');
    cartIcon.className = 'cart-icon-btn';
    cartIcon.id = 'cartIconBtn';
    cartIcon.setAttribute('aria-label', 'Open cart');
    cartIcon.innerHTML = `
        🛒
        <span class="cart-count-badge" id="cartCountBadge">${cart.length}</span>
    `;
    cartIcon.addEventListener('click', toggleCart);
    headerContainer.appendChild(cartIcon);
}

function renderCartCount() {
    const badge = document.getElementById('cartCountBadge');
    if (badge) {
        badge.textContent = cart.length;
        badge.style.display = cart.length > 0 ? 'flex' : 'none';
    }
}

function addToCart(item) {
    const existing = cart.find(i => i.name === item.name);
    if (existing) {
        existing.quantity += 1;
    } else {
        cart.push({ ...item });
    }
    saveCart();
    renderCartItems();
    renderCartCount();
}

function removeFromCart(index) {
    cart.splice(index, 1);
    saveCart();
    renderCartItems();
    renderCartCount();
}

function updateQuantity(index, delta) {
    if (cart[index]) {
        cart[index].quantity += delta;
        if (cart[index].quantity <= 0) {
            cart.splice(index, 1);
        }
        saveCart();
        renderCartItems();
        renderCartCount();
    }
}

function clearCart() {
    cart = [];
    saveCart();
    renderCartItems();
    renderCartCount();
    if (cartOpen) toggleCart();
}

function saveCart() {
    localStorage.setItem('ffh_cart', JSON.stringify(cart));
}

function renderCartItems() {
    const container = document.getElementById('cartItems');
    if (!container) return;

    if (cart.length === 0) {
        container.innerHTML = '<p class="cart-empty-msg">Your cart is empty. Start adding some delicious items! 🍔</p>';
        updateCartTotal();
        return;
    }

    container.innerHTML = cart.map((item, index) => `
        <div class="cart-item">
            <div class="cart-item-info">
                <span class="cart-item-name">${item.name}</span>
                <span class="cart-item-price">₹${item.price * item.quantity}</span>
            </div>
            <div class="cart-item-controls">
                <button class="cart-qty-btn" data-index="${index}" data-delta="-1">−</button>
                <span class="cart-item-qty">${item.quantity}</span>
                <button class="cart-qty-btn" data-index="${index}" data-delta="1">+</button>
                <button class="cart-remove-btn" data-index="${index}" title="Remove item">&times;</button>
            </div>
        </div>
    `).join('');

    // Attach events
    container.querySelectorAll('.cart-qty-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const index = parseInt(btn.dataset.index);
            const delta = parseInt(btn.dataset.delta);
            updateQuantity(index, delta);
        });
    });

    container.querySelectorAll('.cart-remove-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const index = parseInt(btn.dataset.index);
            removeFromCart(index);
            showToast('🗑️ Item removed from cart.', 'info');
        });
    });

    updateCartTotal();
}

function updateCartTotal() {
    const totalEl = document.getElementById('cartTotal');
    if (!totalEl) return;
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    totalEl.textContent = `₹${total}`;
}

function toggleCart() {
    cartOpen = !cartOpen;
    const sidebar = document.getElementById('cartSidebar');
    const overlay = document.getElementById('cartOverlay');
    if (sidebar) sidebar.classList.toggle('open', cartOpen);
    if (overlay) overlay.classList.toggle('open', cartOpen);
    document.body.style.overflow = cartOpen ? 'hidden' : '';
}

// =============================================
// 5. SCROLL ANIMATIONS (Intersection Observer)
// =============================================
function initScrollAnimations() {
    const animateElements = document.querySelectorAll(
        '.hero-content, .hero-image, .category-card, .menu-item, ' +
        '.about-content, .about-image, .about-text, .testimonial-card, ' +
        '.contact-card, .contact-form-container, .section-title, .section-subtitle'
    );

    if (animateElements.length === 0) return;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate-visible');
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });

    animateElements.forEach(el => {
        el.classList.add('animate-hidden');
        observer.observe(el);
    });
}

// =============================================
// 6. BACK TO TOP BUTTON
// =============================================
function initBackToTop() {
    const btn = document.createElement('button');
    btn.id = 'backToTop';
    btn.className = 'back-to-top';
    btn.setAttribute('aria-label', 'Back to top');
    btn.innerHTML = '⬆';
    document.body.appendChild(btn);

    window.addEventListener('scroll', () => {
        btn.classList.toggle('visible', window.scrollY > 400);
    });

    btn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

// =============================================
// 7. ANIMATED COUNTERS
// =============================================
function initAnimatedCounters() {
    const statNumbers = document.querySelectorAll('.stat-number');
    if (statNumbers.length === 0) return;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const el = entry.target;
                const targetText = el.textContent.trim();
                const match = targetText.match(/^([\d.]+)([kK+]?)/);
                if (!match) {
                    observer.unobserve(el);
                    return;
                }

                const targetNum = parseFloat(match[1]);
                const suffix = match[2] || '';
                const duration = 2000;
                const startTime = performance.now();

                function animateCounter(currentTime) {
                    const elapsed = currentTime - startTime;
                    const progress = Math.min(elapsed / duration, 1);
                    // Ease out cubic
                    const eased = 1 - Math.pow(1 - progress, 3);
                    const currentVal = Math.round(eased * targetNum);

                    // Format with decimal for 4.9
                    const formatted = targetText.includes('.')
                        ? (eased * targetNum).toFixed(1)
                        : currentVal;

                    el.textContent = formatted + suffix;

                    if (progress < 1) {
                        requestAnimationFrame(animateCounter);
                    } else {
                        el.textContent = targetText; // Ensure final value matches original
                    }
                }

                requestAnimationFrame(animateCounter);
                observer.unobserve(el);
            }
        });
    }, { threshold: 0.5 });

    statNumbers.forEach(el => observer.observe(el));
}

// =============================================
// 8. TOAST NOTIFICATIONS
// =============================================
function initToast() {
    // Create toast container if not exists
    if (!document.getElementById('toastContainer')) {
        const container = document.createElement('div');
        container.id = 'toastContainer';
        container.className = 'toast-container';
        document.body.appendChild(container);
    }
}

function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
        <span class="toast-message">${message}</span>
        <button class="toast-close">&times;</button>
    `;

    container.appendChild(toast);

    // Trigger animation
    requestAnimationFrame(() => {
        toast.classList.add('toast-show');
    });

    // Close button
    toast.querySelector('.toast-close')?.addEventListener('click', () => {
        dismissToast(toast);
    });

    // Auto dismiss
    setTimeout(() => {
        dismissToast(toast);
    }, 3000);
}

function dismissToast(toast) {
    toast.classList.remove('toast-show');
    toast.classList.add('toast-hide');
    setTimeout(() => {
        toast.remove();
    }, 400);
}

// =============================================
// 9. FORM VALIDATION (Contact Form)
// =============================================
function initFormValidation() {
    const form = document.querySelector('.contact-form-container form');
    if (!form) return;

    const inputs = form.querySelectorAll('input, textarea, select');

    // Real-time validation on blur
    inputs.forEach(input => {
        input.addEventListener('blur', () => {
            validateField(input);
        });

        input.addEventListener('input', () => {
            if (input.classList.contains('field-error')) {
                validateField(input);
            }
        });
    });

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        let isValid = true;

        inputs.forEach(input => {
            if (!validateField(input)) {
                isValid = false;
            }
        });

        if (isValid) {
            const formData = new FormData(form);
            const data = Object.fromEntries(formData);
            console.log('Form submitted:', data);

            showToast('🎉 Thank you! We\'ll get back to you within 24 hours. Stay hungry! 🍔', 'success');
            form.reset();
            inputs.forEach(input => {
                input.classList.remove('field-success', 'field-error');
                const feedback = input.parentElement.querySelector('.field-feedback');
                if (feedback) feedback.remove();
            });
        } else {
            showToast('⚠️ Please fix the errors in the form.', 'error');
        }
    });
}

function validateField(input) {
    const value = input.value.trim();
    const name = input.getAttribute('name') || input.id;
    let isValid = true;
    let errorMsg = '';

    // Remove existing feedback
    const existingFeedback = input.parentElement.querySelector('.field-feedback');
    if (existingFeedback) existingFeedback.remove();

    if (input.hasAttribute('required') && !value) {
        isValid = false;
        errorMsg = 'This field is required.';
    } else if (input.type === 'email' && value) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(value)) {
            isValid = false;
            errorMsg = 'Please enter a valid email address.';
        }
    } else if (input.type === 'tel' && value) {
        const phoneRegex = /^[\d\s\-\+\(\)]{7,20}$/;
        if (!phoneRegex.test(value)) {
            isValid = false;
            errorMsg = 'Please enter a valid phone number.';
        }
    } else if (input.tagName === 'SELECT' && !value) {
        isValid = false;
        errorMsg = 'Please select an option.';
    }

    input.classList.remove('field-error', 'field-success');

    if (!isValid) {
        input.classList.add('field-error');
        const feedback = document.createElement('span');
        feedback.className = 'field-feedback field-feedback-error';
        feedback.textContent = errorMsg;
        input.parentElement.appendChild(feedback);
    } else if (value) {
        input.classList.add('field-success');
    }

    return isValid;
}

// =============================================
// 10. MENU FILTERING (Menu Page)
// =============================================
function initMenuFilters() {
    const filterBtns = document.querySelectorAll('.filter-btn');
    const menuItems = document.querySelectorAll('.menu-item');
    const menuCategories = document.querySelectorAll('.menu-category');

    if (filterBtns.length === 0) return;

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const filter = btn.dataset.filter;

            menuItems.forEach(item => {
                if (filter === 'all' || item.dataset.category === filter) {
                    item.style.display = 'block';
                    item.style.animation = 'fadeInUp 0.5s ease';
                } else {
                    item.style.display = 'none';
                }
            });

            menuCategories.forEach(cat => {
                cat.style.display = (filter === 'all' || cat.dataset.category === filter) ? 'block' : 'none';
            });
        });
    });
}

