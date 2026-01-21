/* ============================================
   SHOP PAGE - Product Filters & Add to Cart
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {
    initShopFilters();
    initShopCards();
    initProductSearch();
});

// ============================================
// Category Filters
// ============================================
function initShopFilters() {
    const filterBtns = document.querySelectorAll('.shop__filter');
    const subfilterContainer = document.getElementById('riceSubfilters');
    const subfilterBtns = document.querySelectorAll('.shop__subfilter');

    if (!filterBtns.length) return;

    // Main category filter
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Update active state
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const category = btn.dataset.category;

            // Show/hide rice subfilters
            if (subfilterContainer) {
                if (category === 'riso') {
                    subfilterContainer.style.display = 'flex';
                } else {
                    subfilterContainer.style.display = 'none';
                    // Reset subfilter
                    subfilterBtns.forEach(b => b.classList.remove('active'));
                    if (subfilterBtns[0]) subfilterBtns[0].classList.add('active');
                }
            }

            // Filter products using global search filter
            if (window.refreshProductFilters) {
                window.refreshProductFilters();
            }
        });
    });

    // Rice subcategory filter
    subfilterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            subfilterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            // Filter products using global search filter
            if (window.refreshProductFilters) {
                window.refreshProductFilters();
            }
        });
    });
}

// ============================================
// Shop Cards - Format, Quantity, Add to Cart
// ============================================
function initShopCards() {
    const cards = document.querySelectorAll('.shop-card');

    cards.forEach(card => {
        const formatBtns = card.querySelectorAll('.shop-card__format');
        const priceDisplay = card.querySelector('.price-value');
        const qtyInput = card.querySelector('.shop-card__qty-input');
        const minusBtn = card.querySelector('.shop-card__qty-btn.minus');
        const plusBtn = card.querySelector('.shop-card__qty-btn.plus');
        const addBtn = card.querySelector('.shop-card__add');

        let selectedFormat = formatBtns[0]?.dataset.format || '';
        let selectedPrice = parseFloat(formatBtns[0]?.dataset.price || 0);

        // Format selection
        formatBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                formatBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');

                selectedFormat = btn.dataset.format;
                selectedPrice = parseFloat(btn.dataset.price);

                if (priceDisplay) {
                    priceDisplay.textContent = selectedPrice.toFixed(2);
                }
            });
        });

        // Quantity controls
        if (minusBtn && qtyInput) {
            minusBtn.addEventListener('click', () => {
                let qty = parseInt(qtyInput.value) || 1;
                if (qty > 1) {
                    qtyInput.value = qty - 1;
                }
            });
        }

        if (plusBtn && qtyInput) {
            plusBtn.addEventListener('click', () => {
                let qty = parseInt(qtyInput.value) || 1;
                if (qty < 99) {
                    qtyInput.value = qty + 1;
                }
            });
        }

        // Add to cart
        if (addBtn) {
            addBtn.addEventListener('click', () => {
                const id = addBtn.dataset.id;
                const baseName = addBtn.dataset.name;
                const quantity = parseInt(qtyInput?.value) || 1;
                const image = card.querySelector('img')?.src || '';

                // Create unique ID with format
                const uniqueId = `${id}-${selectedFormat}`;
                const fullName = `${baseName} ${selectedFormat}`;

                // Add to cart
                if (typeof Cart !== 'undefined') {
                    for (let i = 0; i < quantity; i++) {
                        Cart.addItem({
                            id: uniqueId,
                            name: fullName,
                            price: selectedPrice,
                            image: image
                        });
                    }

                    // Visual feedback
                    addBtn.classList.add('added');
                    addBtn.innerHTML = '✓ Aggiunto';

                    setTimeout(() => {
                        addBtn.classList.remove('added');
                        addBtn.innerHTML = `
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <line x1="12" y1="5" x2="12" y2="19"></line>
                                <line x1="5" y1="12" x2="19" y2="12"></line>
                            </svg>
                            Aggiungi
                        `;
                    }, 1500);

                    // Reset quantity
                    if (qtyInput) qtyInput.value = 1;
                }
            });
        }
    });
}

// ============================================
// Product Search
// ============================================
function initProductSearch() {
    const searchInput = document.getElementById('productSearch');
    const searchClear = document.getElementById('searchClear');
    const products = document.querySelectorAll('.shop-card');
    const productsGrid = document.getElementById('productsGrid');

    if (!searchInput) return;

    // Create no results message if it doesn't exist
    let noResultsMsg = document.querySelector('.shop__no-results');
    if (!noResultsMsg) {
        noResultsMsg = document.createElement('div');
        noResultsMsg.className = 'shop__no-results';
        noResultsMsg.style.display = 'none';
        noResultsMsg.innerHTML = `
            <svg class="shop__no-results-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1">
                <circle cx="11" cy="11" r="8"></circle>
                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                <line x1="8" y1="11" x2="14" y2="11"></line>
            </svg>
            <p class="shop__no-results-text">Nessun prodotto trovato</p>
            <p class="shop__no-results-hint">Prova con termini più generici o controlla l'ortografia.</p>
        `;
        productsGrid.appendChild(noResultsMsg);
    }

    searchInput.addEventListener('input', () => {
        const query = searchInput.value.toLowerCase().trim();

        // Show/hide clear button
        searchClear.style.display = query.length > 0 ? 'flex' : 'none';

        filterAll();
    });

    searchClear.addEventListener('click', () => {
        searchInput.value = '';
        searchClear.style.display = 'none';
        searchInput.focus();
        filterAll();
    });

    function filterAll() {
        const query = searchInput.value.toLowerCase().trim();
        const activeCategoryBtn = document.querySelector('.shop__filter.active');
        const activeSubcategoryBtn = document.querySelector('.shop__subfilter.active');

        const category = activeCategoryBtn ? activeCategoryBtn.dataset.category : 'all';
        const subcategory = activeSubcategoryBtn ? activeSubcategoryBtn.dataset.subcategory : 'all';

        let visibleCount = 0;

        products.forEach(product => {
            const name = product.querySelector('.shop-card__title').textContent.toLowerCase();
            const desc = product.querySelector('.shop-card__description').textContent.toLowerCase();
            const prodCategory = product.dataset.category;
            const prodSubcategory = product.dataset.subcategory || '';

            // Check category
            let categoryMatch = (category === 'all' || prodCategory === category);
            if (category === 'riso' && subcategory !== 'all' && subcategory) {
                categoryMatch = (prodCategory === 'riso' && prodSubcategory === subcategory);
            }

            // Check search query
            const searchMatch = query === '' || name.includes(query) || desc.includes(query);

            if (categoryMatch && searchMatch) {
                product.style.display = 'block';
                visibleCount++;
            } else {
                product.style.display = 'none';
            }
        });

        // Show/hide no results
        noResultsMsg.style.display = (visibleCount === 0) ? 'block' : 'none';
    }

    // Export filterAll to be used by other filters
    window.refreshProductFilters = filterAll;
}

// Run search init
document.addEventListener('DOMContentLoaded', () => {
    // Search is initialized via main entry point in line 6
});

// Fade in animation
const style = document.createElement('style');
style.textContent = `
    @keyframes fadeIn {
        from { opacity: 0; transform: translateY(10px); }
        to { opacity: 1; transform: translateY(0); }
    }
`;
document.head.appendChild(style);
