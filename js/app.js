// Initialize default menu items - All images from open source websites (Unsplash, Pexels, Pixabay)
const defaultMenuItems = [
    { id: 1, name: 'Idly', price: 30, image: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400&h=300&fit=crop&auto=format' },
    { id: 2, name: 'Puttu', price: 40, image: 'https://images.unsplash.com/photo-1551782450-17144efb9c50?w=400&h=300&fit=crop&auto=format' },
    { id: 3, name: 'Poori', price: 35, image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400&h=300&fit=crop&auto=format' },
    { id: 4, name: 'Coffee', price: 25, image: 'https://images.pexels.com/photos/302899/pexels-photo-302899.jpeg?auto=compress&cs=tinysrgb&w=400&h=300&fit=crop' },
    { id: 5, name: 'Dosai', price: 50, image: 'https://images.unsplash.com/photo-1551782450-a2132b4ba21d?w=400&h=300&fit=crop&auto=format' },
    { id: 6, name: 'Vada Pazhampori', price: 45, image: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=400&h=300&fit=crop&auto=format' }
];

// Initialize menu items in localStorage if not exists
function initializeMenu() {
    if (!localStorage.getItem('menuItems')) {
        localStorage.setItem('menuItems', JSON.stringify(defaultMenuItems));
    }
}

// Get menu items from localStorage
function getMenuItems() {
    const items = localStorage.getItem('menuItems');
    return items ? JSON.parse(items) : [];
}

// Get cart from localStorage
function getCart() {
    const cart = localStorage.getItem('cart');
    return cart ? JSON.parse(cart) : [];
}

// Save cart to localStorage
function saveCart(cart) {
    localStorage.setItem('cart', JSON.stringify(cart));
}

// Add item to cart
function addToCart(itemId) {
    const menuItems = getMenuItems();
    const item = menuItems.find(i => i.id === itemId);
    if (!item) return;

    let cart = getCart();
    const existingItem = cart.find(i => i.id === itemId);

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            id: item.id,
            name: item.name,
            price: item.price,
            image: item.image,
            quantity: 1
        });
    }

    saveCart(cart);
    renderCart();
}

// Remove item from cart
function removeFromCart(itemId) {
    let cart = getCart();
    cart = cart.filter(item => item.id !== itemId);
    saveCart(cart);
    renderCart();
}

// Update item quantity in cart
function updateQuantity(itemId, change) {
    let cart = getCart();
    const item = cart.find(i => i.id === itemId);
    if (!item) return;

    item.quantity += change;
    if (item.quantity <= 0) {
        removeFromCart(itemId);
    } else {
        saveCart(cart);
        renderCart();
    }
}

// Clear cart
function clearCart(showConfirm = true) {
    if (showConfirm && !confirm('Are you sure you want to clear the cart?')) {
        return;
    }
    localStorage.removeItem('cart');
    renderCart();
}

// Calculate cart total
function calculateTotal() {
    const cart = getCart();
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
}

// Render menu items
function renderMenu() {
    const menuGrid = document.getElementById('menuGrid');
    const menuItems = getMenuItems();

    menuGrid.innerHTML = '';

    menuItems.forEach(item => {
        const menuItemDiv = document.createElement('div');
        menuItemDiv.className = 'menu-item';
        menuItemDiv.onclick = () => addToCart(item.id);

        menuItemDiv.innerHTML = `
            <img src="${item.image}" alt="${item.name}" onerror="this.src='https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop'">
            <h3>${item.name}</h3>
            <div class="price">₹${item.price}</div>
        `;

        menuGrid.appendChild(menuItemDiv);
    });
}

// Render cart
function renderCart() {
    const cartItems = document.getElementById('cartItems');
    const cart = getCart();

    if (cart.length === 0) {
        cartItems.innerHTML = '<p class="empty-cart">Your cart is empty</p>';
    } else {
        cartItems.innerHTML = '';
        cart.forEach(item => {
            const cartItemDiv = document.createElement('div');
            cartItemDiv.className = 'cart-item';

            cartItemDiv.innerHTML = `
                <div class="cart-item-info">
                    <h4>${item.name}</h4>
                    <div class="item-price">₹${item.price} each</div>
                </div>
                <div class="cart-item-controls">
                    <button class="quantity-btn" onclick="updateQuantity(${item.id}, -1)">-</button>
                    <span class="quantity">${item.quantity}</span>
                    <button class="quantity-btn" onclick="updateQuantity(${item.id}, 1)">+</button>
                    <button class="remove-btn" onclick="removeFromCart(${item.id})">Remove</button>
                </div>
            `;

            cartItems.appendChild(cartItemDiv);
        });
    }

    document.getElementById('cartTotal').textContent = calculateTotal().toFixed(2);
}

// Generate QR code with order details
function generateQRCode(orderData) {
    const qrCodeContainer = document.getElementById('qrCodeContainer');
    qrCodeContainer.innerHTML = '';

    const orderString = JSON.stringify(orderData);
    const canvas = document.createElement('canvas');
    qrCodeContainer.appendChild(canvas);
    
    QRCode.toCanvas(canvas, orderString, {
        width: 256,
        margin: 2,
        color: {
            dark: '#000000',
            light: '#FFFFFF'
        }
    }, function (error) {
        if (error) {
            console.error('QR Code generation error:', error);
            qrCodeContainer.innerHTML = '<p>Error generating QR code</p>';
        }
    });
}

// Show payment modal
function showPaymentModal() {
    const cart = getCart();
    if (cart.length === 0) {
        alert('Your cart is empty!');
        return;
    }

    const orderId = 'ORD-' + Date.now();
    const timestamp = new Date().toISOString();
    const total = calculateTotal();

    const orderData = {
        orderId: orderId,
        timestamp: timestamp,
        items: cart.map(item => ({
            name: item.name,
            quantity: item.quantity,
            price: item.price
        })),
        total: total
    };

    generateQRCode(orderData);

    const orderDetails = document.getElementById('orderDetails');
    orderDetails.innerHTML = `
        <p><strong>Order ID:</strong> ${orderId}</p>
        <p><strong>Date:</strong> ${new Date(timestamp).toLocaleString()}</p>
        <p><strong>Total:</strong> ₹${total.toFixed(2)}</p>
    `;

    document.getElementById('paymentModal').style.display = 'block';
}

// Confirm payment
function confirmPayment() {
    const cart = getCart();
    if (cart.length === 0) return;

    const orderId = 'ORD-' + Date.now();
    const timestamp = new Date().toISOString();
    const total = calculateTotal();

    const order = {
        orderId: orderId,
        timestamp: timestamp,
        items: cart.map(item => ({
            name: item.name,
            quantity: item.quantity,
            price: item.price
        })),
        total: total
    };

    // Save order to localStorage
    let orders = JSON.parse(localStorage.getItem('orders') || '[]');
    orders.push(order);
    localStorage.setItem('orders', JSON.stringify(orders));

    // Clear cart (no confirmation needed as payment is already confirmed)
    clearCart(false);

    // Close modal
    document.getElementById('paymentModal').style.display = 'none';

    alert('Payment confirmed! Order ID: ' + orderId);
    renderCart();
}

// Print bill
function printBill() {
    const cart = getCart();
    if (cart.length === 0) {
        alert('Your cart is empty!');
        return;
    }

    const receiptItems = document.getElementById('receiptItems');
    receiptItems.innerHTML = '';

    cart.forEach(item => {
        const receiptItem = document.createElement('div');
        receiptItem.className = 'receipt-item';
        receiptItem.innerHTML = `
            <span>${item.name} x ${item.quantity}</span>
            <span>₹${(item.price * item.quantity).toFixed(2)}</span>
        `;
        receiptItems.appendChild(receiptItem);
    });

    const total = calculateTotal();
    document.getElementById('receiptTotal').textContent = total.toFixed(2);
    document.getElementById('receiptDate').textContent = 'Date: ' + new Date().toLocaleString();
    document.getElementById('receiptOrderId').textContent = 'Order ID: ORD-' + Date.now();

    // Trigger print
    window.print();
}

// Initialize app
document.addEventListener('DOMContentLoaded', function() {
    initializeMenu();
    renderMenu();
    renderCart();

    // Event listeners
    document.getElementById('clearCart').addEventListener('click', clearCart);
    document.getElementById('payNow').addEventListener('click', showPaymentModal);
    document.getElementById('printBill').addEventListener('click', printBill);
    document.getElementById('confirmPayment').addEventListener('click', confirmPayment);

    // Close modal
    document.querySelector('.close').addEventListener('click', function() {
        document.getElementById('paymentModal').style.display = 'none';
    });

    window.addEventListener('click', function(event) {
        const modal = document.getElementById('paymentModal');
        if (event.target === modal) {
            modal.style.display = 'none';
        }
    });
});

// Make functions available globally for onclick handlers
window.addToCart = addToCart;
window.removeFromCart = removeFromCart;
window.updateQuantity = updateQuantity;

