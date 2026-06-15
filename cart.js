// ==========================================
// AURA CART SYSTEM — cart.js
// Shared across all pages (index, shop, about, contact)
// ==========================================

(function() {
    'use strict';

    // ---------- CART STATE ----------
    let cart = [];

    // ---------- PRODUCT CATALOG (shared reference) ----------
    const products = [
        { id: 1, name: "Golden Hour", brand: "Aura", price: 89.00, category: "women", section: "best-sellers", imageColor: "#FDE2D4" },
        { id: 2, name: "Cedar Smoke", brand: "Aura", price: 95.00, category: "men", section: "best-sellers", imageColor: "#C5CFC0" },
        { id: 3, name: "Velvet Oud", brand: "Aura", price: 120.00, category: "unisex", section: "luxury", imageColor: "#D4B87A" },
        { id: 4, name: "Petal Drops", brand: "Aura", price: 78.00, category: "women", section: "new-arrivals", imageColor: "#FAD4C0" },
        { id: 5, name: "Ocean Breeze", brand: "Aura", price: 72.00, category: "men", section: "new-arrivals", imageColor: "#DCE5D8" },
        { id: 6, name: "Amber Noir", brand: "Aura", price: 110.00, category: "unisex", section: "luxury", imageColor: "#E8D5A3" },
        { id: 7, name: "Discovery Set", brand: "Aura", price: 55.00, category: "unisex", section: "gift-sets", imageColor: "#F5ECD7" },
        { id: 8, name: "Miniature Trio", brand: "Aura", price: 65.00, category: "women", section: "gift-sets", imageColor: "#FDE2D4" }
    ];

    // ---------- DOM REFERENCES (lazy, found on each page) ----------
    function getCartOverlay() { return document.getElementById('cartOverlay'); }
    function getCartSidebar() { return document.getElementById('cartSidebar'); }
    function getCartItemsContainer() { return document.getElementById('cartItemsContainer'); }
    function getCartTotal() { return document.getElementById('cartTotal'); }
    function getCartBadge() { return document.getElementById('cartBadge'); }
    function getCartIconBtn() { return document.getElementById('cartIconBtn'); }
    function getCloseCartBtn() { return document.getElementById('closeCartBtn'); }
    function getClearCartBtn() { return document.getElementById('clearCartBtn'); }

    // ---------- LOCAL STORAGE ----------
    function loadCart() {
        const saved = localStorage.getItem('aura_cart');
        cart = saved ? JSON.parse(saved) : [];
    }

    function saveCart() {
        localStorage.setItem('aura_cart', JSON.stringify(cart));
    }

    // ---------- UI UPDATE ----------
    function updateCartUI() {
        const badge = getCartBadge();
        const itemsContainer = getCartItemsContainer();
        const totalEl = getCartTotal();

        if (!badge || !itemsContainer || !totalEl) return; // page might not have cart sidebar yet

        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

        // Update badge
        if (totalItems > 0) {
            badge.textContent = totalItems;
            badge.classList.remove('scale-0');
            badge.classList.add('scale-100');
        } else {
            badge.classList.add('scale-0');
            badge.classList.remove('scale-100');
        }

        // Update sidebar content
        if (cart.length === 0) {
            itemsContainer.innerHTML = `
                <div class="text-center py-12 text-warmbrown-light/60">
                    <p class="text-lg mb-2">Your cart is empty</p>
                    <p class="text-sm">Add some fragrance magic ✨</p>
                </div>`;
            totalEl.textContent = '$0.00';
        } else {
            let html = '';
            let total = 0;
            cart.forEach(item => {
                const product = products.find(p => p.id === item.id);
                if (!product) return;
                total += product.price * item.quantity;
                html += `
                    <div class="flex items-center gap-4 bg-white/40 rounded-xl p-3 shadow-sm">
                        <div class="w-12 h-16 rounded-lg flex-shrink-0" style="background: ${product.imageColor}; opacity: 0.8;"></div>
                        <div class="flex-1 min-w-0">
                            <h4 class="font-medium text-warmbrown truncate">${product.name}</h4>
                            <p class="text-xs text-warmbrown-light/70">$${product.price.toFixed(2)}</p>
                            <div class="flex items-center gap-2 mt-1">
                                <button class="qty-dec text-xs bg-beige rounded-full w-6 h-6 flex items-center justify-center hover:bg-peach transition-colors cursor-pointer" data-id="${product.id}" style="cursor: none;">−</button>
                                <span class="text-sm font-medium">${item.quantity}</span>
                                <button class="qty-inc text-xs bg-beige rounded-full w-6 h-6 flex items-center justify-center hover:bg-peach transition-colors cursor-pointer" data-id="${product.id}" style="cursor: none;">+</button>
                            </div>
                        </div>
                        <button class="remove-item text-warmbrown-light/50 hover:text-red-400 transition-colors cursor-pointer" data-id="${product.id}" style="cursor: none;">
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                <path fill-rule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clip-rule="evenodd" />
                            </svg>
                        </button>
                    </div>`;
            });
            itemsContainer.innerHTML = html;
            totalEl.textContent = `$${total.toFixed(2)}`;

            // Attach event listeners for quantity and remove
            itemsContainer.querySelectorAll('.qty-dec').forEach(btn => {
                btn.addEventListener('click', () => updateQuantity(parseInt(btn.dataset.id), -1));
            });
            itemsContainer.querySelectorAll('.qty-inc').forEach(btn => {
                btn.addEventListener('click', () => updateQuantity(parseInt(btn.dataset.id), 1));
            });
            itemsContainer.querySelectorAll('.remove-item').forEach(btn => {
                btn.addEventListener('click', () => removeFromCart(parseInt(btn.dataset.id)));
            });
        }
        saveCart();
    }

    // ---------- CART OPERATIONS ----------
    function addToCart(productId) {
        const existing = cart.find(item => item.id === productId);
        if (existing) {
            existing.quantity++;
        } else {
            cart.push({ id: productId, quantity: 1 });
        }
        updateCartUI();
        openCart();
    }

    function updateQuantity(productId, delta) {
        const item = cart.find(i => i.id === productId);
        if (!item) return;
        item.quantity += delta;
        if (item.quantity <= 0) {
            cart = cart.filter(i => i.id !== productId);
        }
        updateCartUI();
    }

    function removeFromCart(productId) {
        cart = cart.filter(i => i.id !== productId);
        updateCartUI();
    }

    function clearCart() {
        cart = [];
        updateCartUI();
        closeCart();
    }

    function openCart() {
        const sidebar = getCartSidebar();
        const overlay = getCartOverlay();
        if (sidebar) sidebar.classList.add('open');
        if (overlay) overlay.classList.add('active');
    }

    function closeCart() {
        const sidebar = getCartSidebar();
        const overlay = getCartOverlay();
        if (sidebar) sidebar.classList.remove('open');
        if (overlay) overlay.classList.remove('active');
    }

    // ---------- EVENT LISTENERS (attached after DOM ready) ----------
    function attachCartEvents() {
        const cartIconBtn = getCartIconBtn();
        const closeCartBtn = getCloseCartBtn();
        const cartOverlay = getCartOverlay();
        const clearCartBtn = getClearCartBtn();

        if (cartIconBtn) cartIconBtn.addEventListener('click', openCart);
        if (closeCartBtn) closeCartBtn.addEventListener('click', closeCart);
        if (cartOverlay) cartOverlay.addEventListener('click', closeCart);
        if (clearCartBtn) clearCartBtn.addEventListener('click', clearCart);

        // Add-to-cart buttons on shop page
        document.querySelectorAll('.add-to-cart').forEach(btn => {
            btn.addEventListener('click', function() {
                const productId = parseInt(this.dataset.id);
                addToCart(productId);
            });
        });
    }

    // ---------- INITIALIZATION ----------
    function initCart() {
        loadCart();
        updateCartUI();
        attachCartEvents();

        // Expose addToCart globally so other scripts can call it
        window.AuraCart = {
            addToCart: addToCart,
            updateCartUI: updateCartUI,
            openCart: openCart,
            closeCart: closeCart,
            getCart: () => cart
        };

        console.log('🛒 Aura Cart System ready');
    }

    // Run on DOM ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initCart);
    } else {
        initCart();
    }

})();