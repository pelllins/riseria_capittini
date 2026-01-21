/* ============================================
   RISERIA DI GALLIATE - Main JavaScript
   Shopping Cart & Scroll Animations
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {
    // Initialize all modules
    initNavigation();
    initScrollAnimations();
    initMuseumGallery();
    initHeaderScroll();
    initScrollProgress();
    initCart();
});

// ============================================
// Shopping Cart Module
// ============================================
const Cart = {
    items: [],

    init() {
        this.loadFromStorage();
        this.bindEvents();
        this.updateUI();
    },

    loadFromStorage() {
        const saved = localStorage.getItem('riseria_cart');
        if (saved) {
            try {
                this.items = JSON.parse(saved);
            } catch (e) {
                this.items = [];
            }
        }
    },

    saveToStorage() {
        localStorage.setItem('riseria_cart', JSON.stringify(this.items));
    },

    bindEvents() {
        // Cart open/close
        const cartBtn = document.getElementById('cartBtn');
        const cartClose = document.getElementById('cartClose');
        const cartOverlay = document.getElementById('cartOverlay');
        const cart = document.getElementById('cart');

        if (cartBtn) {
            cartBtn.addEventListener('click', () => this.open());
        }

        // Mobile Cart FAB
        const cartFab = document.getElementById('cartFab');
        if (cartFab) {
            cartFab.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                // Close mobile menu if open
                const navMenu = document.getElementById('navMenu');
                const navToggle = document.getElementById('navToggle');
                if (navMenu && navMenu.classList.contains('active')) {
                    navMenu.classList.remove('active');
                    if (navToggle) navToggle.classList.remove('active');
                    document.body.style.overflow = '';
                }
                this.open();
            });
        }

        if (cartClose) {
            cartClose.addEventListener('click', () => this.close());
        }

        if (cartOverlay) {
            cartOverlay.addEventListener('click', () => this.close());
        }

        // Close on escape
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && cart?.classList.contains('active')) {
                this.close();
            }
        });

        // Add to cart buttons
        document.querySelectorAll('.product-card__add-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const card = e.target.closest('.product-card');
                if (card) {
                    const id = card.dataset.id;
                    const name = card.dataset.name;
                    const price = parseFloat(card.dataset.price);
                    const image = card.querySelector('img')?.src || '';

                    this.addItem({ id, name, price, image });

                    // Button feedback
                    btn.classList.add('added');
                    btn.innerHTML = '✓ Aggiunto';
                    setTimeout(() => {
                        btn.classList.remove('added');
                        btn.innerHTML = `
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <line x1="12" y1="5" x2="12" y2="19"></line>
                                <line x1="5" y1="12" x2="19" y2="12"></line>
                            </svg>
                            Aggiungi
                        `;
                    }, 1500);
                }
            });
        });
    },

    addItem(item, showUndo = true) {
        const existing = this.items.find(i => i.id === item.id);
        const wasNew = !existing;
        if (existing) {
            existing.quantity += 1;
        } else {
            this.items.push({ ...item, quantity: 1 });
        }
        this.saveToStorage();
        this.updateUI();

        // Undo callback: remove the item or decrease quantity
        const undoCallback = showUndo ? () => {
            if (wasNew) {
                this.items = this.items.filter(i => i.id !== item.id);
            } else {
                const it = this.items.find(i => i.id === item.id);
                if (it) it.quantity = Math.max(0, it.quantity - 1);
                if (it && it.quantity <= 0) {
                    this.items = this.items.filter(i => i.id !== item.id);
                }
            }
            this.saveToStorage();
            this.updateUI();
        } : null;

        this.showToast(`${item.name} aggiunto al carrello`, undoCallback);
        this.triggerCartAnimation();
    },

    triggerCartAnimation() {
        const cartBtns = document.querySelectorAll('.nav__cart-btn, #cartBtn');
        cartBtns.forEach(btn => {
            const icon = btn.querySelector('svg');
            if (icon) {
                icon.classList.remove('cart-shake');
                void icon.offsetWidth; // Force reflow
                icon.classList.add('cart-shake');

                // Remove class after animation ends so it can trigger again
                setTimeout(() => {
                    icon.classList.remove('cart-shake');
                }, 500);
            }
        });
    },

    removeItem(id, showUndo = true) {
        const item = this.items.find(i => i.id === id);
        if (!item) return;

        // Store item data for undo
        const itemCopy = { ...item };
        const itemName = item.name || 'Prodotto';

        this.items = this.items.filter(i => i.id !== id);
        this.saveToStorage();
        this.updateUI();

        // Undo callback: re-add the item
        const undoCallback = showUndo ? () => {
            this.items.push(itemCopy);
            this.saveToStorage();
            this.updateUI();
        } : null;

        this.showToast(`${itemName} rimosso dal carrello`, undoCallback);
    },

    updateQuantity(id, delta) {
        const item = this.items.find(i => i.id === id);
        if (item) {
            item.quantity += delta;
            if (item.quantity <= 0) {
                this.removeItem(id);
            } else {
                this.saveToStorage();
                this.updateUI();
            }
        }
    },

    getTotal() {
        return this.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    },

    getCount() {
        return this.items.reduce((sum, item) => sum + item.quantity, 0);
    },

    open() {
        const cart = document.getElementById('cart');
        if (cart) {
            cart.classList.add('active');
            document.body.classList.add('cart-open');
        }
    },

    close() {
        const cart = document.getElementById('cart');
        if (cart) {
            cart.classList.remove('active');
            document.body.classList.remove('cart-open');
        }
    },

    updateUI() {
        // Update cart count
        const countEl = document.getElementById('cartCount');
        if (countEl) {
            const count = this.getCount();
            countEl.textContent = count;
            countEl.style.display = count > 0 ? 'flex' : 'none';
        }

        // Update FAB count (mobile)
        const fabCountEl = document.getElementById('cartFabCount');
        if (fabCountEl) {
            const count = this.getCount();
            fabCountEl.textContent = count;
            fabCountEl.style.display = count > 0 ? 'flex' : 'none';
        }

        // Update cart items
        const itemsContainer = document.getElementById('cartItems');
        const emptyEl = document.getElementById('cartEmpty');
        const footerEl = document.getElementById('cartFooter');

        if (this.items.length === 0) {
            if (emptyEl) emptyEl.style.display = 'flex';
            if (itemsContainer) itemsContainer.innerHTML = '';
            if (footerEl) footerEl.style.display = 'none';
        } else {
            if (emptyEl) emptyEl.style.display = 'none';
            if (footerEl) footerEl.style.display = 'block';

            if (itemsContainer) {
                itemsContainer.innerHTML = this.items.map(item => `
                    <div class="cart-item" data-id="${item.id}">
                        <div class="cart-item__image">
                            <img src="${item.image}" alt="${item.name}">
                        </div>
                        <div class="cart-item__details">
                            <div class="cart-item__name">${item.name}</div>
                            <div class="cart-item__price">€${item.price.toFixed(2)}</div>
                            <div class="cart-item__controls">
                                <button class="cart-item__qty-btn" data-action="decrease" data-id="${item.id}">−</button>
                                <span class="cart-item__qty">${item.quantity}</span>
                                <button class="cart-item__qty-btn" data-action="increase" data-id="${item.id}">+</button>
                                <button class="cart-item__remove" data-action="remove" data-id="${item.id}">Rimuovi</button>
                            </div>
                        </div>
                    </div>
                `).join('');

                // Bind quantity buttons
                itemsContainer.querySelectorAll('[data-action]').forEach(btn => {
                    btn.addEventListener('click', () => {
                        const id = btn.dataset.id;
                        const action = btn.dataset.action;

                        if (action === 'increase') {
                            this.updateQuantity(id, 1);
                        } else if (action === 'decrease') {
                            this.updateQuantity(id, -1);
                        } else if (action === 'remove') {
                            this.removeItem(id);
                        }
                    });
                });
            }
        }

        // Update total
        const totalEl = document.getElementById('cartTotal');
        if (totalEl) {
            totalEl.textContent = `€${this.getTotal().toFixed(2)}`;
        }
    },

    showToast(message, undoCallback = null) {
        // Remove existing toast
        const existing = document.querySelector('.toast');
        if (existing) existing.remove();

        const toast = document.createElement('div');
        toast.className = 'toast';

        const undoButton = undoCallback ? `<button class="toast__undo">Annulla</button>` : '';

        toast.innerHTML = `
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18">
                <polyline points="20 6 9 17 4 12"></polyline>
            </svg>
            <span class="toast__message">${message}</span>
            ${undoButton}
        `;
        document.body.appendChild(toast);

        // Add undo event listener
        if (undoCallback) {
            const undoBtn = toast.querySelector('.toast__undo');
            if (undoBtn) {
                undoBtn.addEventListener('click', () => {
                    undoCallback();
                    toast.classList.remove('show');
                    setTimeout(() => toast.remove(), 300);
                });
            }
        }

        // Animate in
        requestAnimationFrame(() => {
            toast.classList.add('show');
        });

        // Remove after delay (longer if there's an undo option)
        const delay = undoCallback ? 4000 : 2500;
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 300);
        }, delay);
    }
};

function initCart() {
    Cart.init();
}

// ============================================
// Navigation Module
// ============================================
function initNavigation() {
    const navToggle = document.getElementById('navToggle');
    const navMenu = document.getElementById('navMenu');
    const navLinks = document.querySelectorAll('.nav__link');

    if (!navToggle || !navMenu) return;

    // Toggle mobile menu
    navToggle.addEventListener('click', () => {
        navToggle.classList.toggle('active');
        navMenu.classList.toggle('active');
        document.body.style.overflow = navMenu.classList.contains('active') ? 'hidden' : '';
    });

    // Close menu on link click
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            navToggle.classList.remove('active');
            navMenu.classList.remove('active');
            document.body.style.overflow = '';
        });
    });

    // Close menu on escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && navMenu.classList.contains('active')) {
            navToggle.classList.remove('active');
            navMenu.classList.remove('active');
            document.body.style.overflow = '';
        }
    });
}

// ============================================
// Header Scroll Effect
// ============================================
function initHeaderScroll() {
    const header = document.getElementById('header');
    if (!header) return;

    let ticking = false;

    const updateHeader = () => {
        const scrollY = window.scrollY;

        if (scrollY > 100) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }

        ticking = false;
    };

    window.addEventListener('scroll', () => {
        if (!ticking) {
            requestAnimationFrame(updateHeader);
            ticking = true;
        }
    }, { passive: true });
}

// ============================================
// Scroll Animations with IntersectionObserver
// ============================================
function initScrollAnimations() {
    const animatedElements = document.querySelectorAll('.animate-on-scroll');

    if (!animatedElements.length) return;

    const observerOptions = {
        root: null,
        rootMargin: '0px 0px -100px 0px',
        threshold: 0.1
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, observerOptions);

    animatedElements.forEach((el, index) => {
        const siblings = el.parentElement.querySelectorAll('.animate-on-scroll');
        const siblingIndex = Array.from(siblings).indexOf(el);
        el.style.transitionDelay = `${siblingIndex * 0.1}s`;

        observer.observe(el);
    });
}

// ============================================
// Museum Gallery - Horizontal Drag Scroll
// ============================================
function initMuseumGallery() {
    const gallery = document.getElementById('museumGallery');

    if (!gallery) return;

    let isDown = false;
    let startX;
    let scrollLeft;

    gallery.addEventListener('mousedown', (e) => {
        isDown = true;
        gallery.classList.add('active');
        startX = e.pageX - gallery.offsetLeft;
        scrollLeft = gallery.scrollLeft;
    });

    gallery.addEventListener('mouseleave', () => {
        isDown = false;
        gallery.classList.remove('active');
    });

    gallery.addEventListener('mouseup', () => {
        isDown = false;
        gallery.classList.remove('active');
    });

    gallery.addEventListener('mousemove', (e) => {
        if (!isDown) return;
        e.preventDefault();
        const x = e.pageX - gallery.offsetLeft;
        const walk = (x - startX) * 2;
        gallery.scrollLeft = scrollLeft - walk;
    });

    // Touch support
    let touchStartX;
    let touchScrollLeft;

    gallery.addEventListener('touchstart', (e) => {
        touchStartX = e.touches[0].pageX - gallery.offsetLeft;
        touchScrollLeft = gallery.scrollLeft;
    }, { passive: true });

    gallery.addEventListener('touchmove', (e) => {
        const x = e.touches[0].pageX - gallery.offsetLeft;
        const walk = (x - touchStartX) * 1.5;
        gallery.scrollLeft = touchScrollLeft - walk;
    }, { passive: true });

    // Animate items on scroll into view
    const museumItems = gallery.querySelectorAll('.museum__item');

    const itemObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, {
        root: gallery,
        threshold: 0.3
    });

    museumItems.forEach((item, index) => {
        item.style.opacity = '0';
        item.style.transform = 'translateY(20px)';
        item.style.transition = `opacity 0.6s ease ${index * 0.1}s, transform 0.6s ease ${index * 0.1}s`;
        itemObserver.observe(item);
    });
}

// ============================================
// Scroll Progress Indicator
// ============================================
function initScrollProgress() {
    const progressBar = document.createElement('div');
    progressBar.className = 'scroll-progress';
    document.body.appendChild(progressBar);

    let ticking = false;

    const updateProgress = () => {
        const scrollTop = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const progress = (scrollTop / docHeight) * 100;

        progressBar.style.width = `${progress}%`;
        ticking = false;
    };

    window.addEventListener('scroll', () => {
        if (!ticking) {
            requestAnimationFrame(updateProgress);
            ticking = true;
        }
    }, { passive: true });
}

// ============================================
// Console Welcome Message
// ============================================
console.log(`
%c🌾 Riseria Capittini %c

L'arte del riso dal 1881
Galliate, Novara - Piemonte, Italia

Website crafted with passion and attention to detail.
`,
    'color: #C9A962; font-size: 20px; font-weight: bold;',
    'color: #6B4423; font-size: 12px;'
);
