/* ============================================
   CHECKOUT PAGE - Order Form & Summary
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {
    initCheckoutSummary();
    initPaymentToggle();
    initCheckoutForm();
    initSummaryToggle();
});

// ============================================
// Populate Order Summary from Cart
// ============================================
function initCheckoutSummary() {
    const itemsContainer = document.getElementById('checkoutItems');
    const emptyEl = document.getElementById('checkoutEmpty');
    const totalsEl = document.getElementById('checkoutTotals');
    const subtotalEl = document.getElementById('subtotal');
    const shippingEl = document.getElementById('shipping');
    const totalEl = document.getElementById('total');

    // Get cart from localStorage
    const cartData = localStorage.getItem('riseria_cart');
    let items = [];

    try {
        items = cartData ? JSON.parse(cartData) : [];
    } catch (e) {
        items = [];
    }

    if (items.length === 0) {
        if (emptyEl) emptyEl.style.display = 'block';
        if (itemsContainer) itemsContainer.style.display = 'none';
        if (totalsEl) totalsEl.style.display = 'none';
        return;
    }

    if (emptyEl) emptyEl.style.display = 'none';
    if (itemsContainer) itemsContainer.style.display = 'block';
    if (totalsEl) totalsEl.style.display = 'block';

    // Render items
    if (itemsContainer) {
        itemsContainer.innerHTML = items.map(item => `
            <div class="checkout-summary__item">
                <div class="checkout-summary__item-image">
                    <img src="${item.image}" alt="${item.name}">
                </div>
                <div class="checkout-summary__item-details">
                    <span class="checkout-summary__item-name">${item.name}</span>
                    <span class="checkout-summary__item-qty">Qtà: ${item.quantity}</span>
                </div>
                <span class="checkout-summary__item-price">€${(item.price * item.quantity).toFixed(2)}</span>
            </div>
        `).join('');
    }

    // Calculate totals
    const subtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const shipping = subtotal >= 50 ? 0 : 6.90;

    updateTotals(subtotal, shipping);
}

function updateTotals(subtotal, shipping, codFee = 0) {
    const subtotalEl = document.getElementById('subtotal');
    const shippingEl = document.getElementById('shipping');
    const totalEl = document.getElementById('total');
    const codFeeRow = document.getElementById('codFeeRow');

    if (subtotalEl) subtotalEl.textContent = `€${subtotal.toFixed(2)}`;
    if (shippingEl) {
        shippingEl.textContent = shipping === 0 ? 'Gratuita' : `€${shipping.toFixed(2)}`;
    }
    if (totalEl) {
        const total = subtotal + shipping + codFee;
        totalEl.textContent = `€${total.toFixed(2)}`;
    }
    if (codFeeRow) {
        codFeeRow.style.display = codFee > 0 ? 'flex' : 'none';
    }
}

// ============================================
// Payment Method Toggle
// ============================================
function initPaymentToggle() {
    const paymentRadios = document.querySelectorAll('input[name="payment"]');

    paymentRadios.forEach(radio => {
        radio.addEventListener('change', () => {
            const cartData = localStorage.getItem('riseria_cart');
            let items = [];
            try {
                items = cartData ? JSON.parse(cartData) : [];
            } catch (e) {
                items = [];
            }

            const subtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
            const shipping = subtotal >= 50 ? 0 : 6.90;
            const codFee = radio.value === 'contrassegno' ? 3.00 : 0;

            updateTotals(subtotal, shipping, codFee);
        });
    });
}

// ============================================
// Checkout Form Submission
// ============================================
function initCheckoutForm() {
    const form = document.getElementById('checkoutForm');
    const modal = document.getElementById('confirmationModal');
    const orderNumberEl = document.getElementById('orderNumber');

    if (!form) return;

    form.addEventListener('submit', (e) => {
        e.preventDefault();

        // Get form data
        const formData = new FormData(form);
        const orderData = {
            customer: {
                firstName: formData.get('firstName'),
                lastName: formData.get('lastName'),
                email: formData.get('email'),
                phone: formData.get('phone')
            },
            shipping: {
                address: formData.get('address'),
                city: formData.get('city'),
                province: formData.get('province'),
                zip: formData.get('zip'),
                country: formData.get('country'),
                notes: formData.get('notes')
            },
            payment: formData.get('payment'),
            newsletter: formData.get('newsletter') === 'on',
            items: JSON.parse(localStorage.getItem('riseria_cart') || '[]'),
            orderNumber: generateOrderNumber(),
            timestamp: new Date().toISOString()
        };

        // In production, this would send to a backend
        console.log('Order submitted:', orderData);

        // For now, we'll create a mailto link or just show confirmation
        // Create order summary for email
        const orderSummary = createOrderSummary(orderData);

        // Option 1: Open email client
        const subject = encodeURIComponent(`Nuovo Ordine #${orderData.orderNumber} - Riseria Capittini`);
        const body = encodeURIComponent(orderSummary);

        // You can uncomment this to open email client:
        // window.location.href = `mailto:ordini@riseriacapittini.it?subject=${subject}&body=${body}`;

        // Show confirmation modal
        if (orderNumberEl) {
            orderNumberEl.textContent = orderData.orderNumber;
        }

        if (modal) {
            modal.classList.add('active');
        }

        // Clear cart
        localStorage.removeItem('riseria_cart');

        // Update cart count in header
        const cartCount = document.getElementById('cartCount');
        if (cartCount) {
            cartCount.textContent = '0';
            cartCount.style.display = 'none';
        }
    });
}

function generateOrderNumber() {
    const date = new Date();
    const year = date.getFullYear().toString().slice(-2);
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    return `RG${year}${month}${day}-${random}`;
}

function createOrderSummary(orderData) {
    const items = orderData.items.map(item =>
        `- ${item.name} x${item.quantity}: €${(item.price * item.quantity).toFixed(2)}`
    ).join('\n');

    const subtotal = orderData.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const shipping = subtotal >= 50 ? 0 : 6.90;
    const codFee = orderData.payment === 'contrassegno' ? 3.00 : 0;
    const total = subtotal + shipping + codFee;

    return `
NUOVO ORDINE #${orderData.orderNumber}
========================================

CLIENTE:
${orderData.customer.firstName} ${orderData.customer.lastName}
Email: ${orderData.customer.email}
Tel: ${orderData.customer.phone}

INDIRIZZO DI SPEDIZIONE:
${orderData.shipping.address}
${orderData.shipping.zip} ${orderData.shipping.city} (${orderData.shipping.province})
${orderData.shipping.notes ? `Note: ${orderData.shipping.notes}` : ''}

PRODOTTI:
${items}

PAGAMENTO: ${orderData.payment === 'bonifico' ? 'Bonifico Bancario' : 'Contrassegno'}

TOTALE:
Subtotale: €${subtotal.toFixed(2)}
Spedizione: ${shipping === 0 ? 'Gratuita' : `€${shipping.toFixed(2)}`}
${codFee > 0 ? `Contrassegno: €${codFee.toFixed(2)}` : ''}
TOTALE: €${total.toFixed(2)}

----------------------------------------
Ordine effettuato il ${new Date().toLocaleString('it-IT')}
    `.trim();
}

// ============================================
// Mobile Summary Toggle
// ============================================
function initSummaryToggle() {
    const summaryToggle = document.getElementById('summaryToggle');
    const checkoutSummary = document.querySelector('.checkout-summary');

    if (!summaryToggle || !checkoutSummary) return;

    // Use click event - works on both desktop and mobile
    summaryToggle.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        checkoutSummary.classList.toggle('expanded');
    });
}
