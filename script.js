// Loading
window.addEventListener('load', () => {
    setTimeout(() => {
        document.getElementById('loader').classList.add('hide');
        setTimeout(() => {
            document.getElementById('loader').style.display = 'none';
        }, 500);
    }, 1000);
});

// Statistics Animation
const stats = document.querySelectorAll('.stat-number');
let animated = false;

function animateStats() {
    if (animated) return;
    const statsSection = document.querySelector('.stats');
    const rect = statsSection.getBoundingClientRect();
    
    if (rect.top < window.innerHeight - 100) {
        animated = true;
        stats.forEach(stat => {
            const target = parseInt(stat.getAttribute('data-target'));
            let current = 0;
            const increment = target / 50;
            const timer = setInterval(() => {
                current += increment;
                if (current >= target) {
                    stat.textContent = target + (target === 98 ? '%' : '+');
                    clearInterval(timer);
                } else {
                    stat.textContent = Math.floor(current) + (target === 98 ? '%' : '');
                }
            }, 30);
        });
    }
}

window.addEventListener('scroll', animateStats);
animateStats();

// Section Navigation
function showSection(sectionName) {
    const sections = ['home', 'order', 'tracking', 'prices', 'contact'];
    sections.forEach(section => {
        const element = document.getElementById(`${section}Section`);
        if (element) element.classList.remove('active');
    });
    document.getElementById(`${sectionName}Section`).classList.add('active');
    
    // Update nav active class
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('data-section') === sectionName) {
            link.classList.add('active');
        }
    });
    
    // Close mobile menu if open
    document.querySelector('.nav-menu')?.classList.remove('active');
}

// Event listeners for navigation
document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        const section = link.getAttribute('data-section');
        showSection(section);
    });
});

// Mobile menu toggle
document.getElementById('mobileMenuBtn')?.addEventListener('click', () => {
    document.querySelector('.nav-menu').classList.toggle('active');
});

// Price calculation
const prices = {
    hujjat: 10000,
    kichik: 15000,
    orta: 25000,
    katta: 40000
};

const deliveryExtras = {
    express: 5000,
    standard: 0,
    schedule: 3000
};

function calculatePrice() {
    const parcelType = document.getElementById('parcelType')?.value;
    const weight = parseFloat(document.getElementById('weight')?.value) || 0;
    const deliveryTime = document.getElementById('deliveryTime')?.value;
    
    let basePrice = prices[parcelType] || 15000;
    
    // Weight extra
    if (weight > 10) {
        basePrice += Math.floor((weight - 10) / 5) * 5000;
    }
    
    const extra = deliveryExtras[deliveryTime] || 0;
    const total = basePrice + extra;
    
    const priceElement = document.getElementById('estimatedPrice');
    if (priceElement) {
        priceElement.textContent = total.toLocaleString() + ' so\'m';
    }
    
    return total;
}

// Event listeners for price calculation
if (document.getElementById('parcelType')) {
    document.getElementById('parcelType').addEventListener('change', calculatePrice);
    document.getElementById('weight').addEventListener('input', calculatePrice);
    document.getElementById('deliveryTime').addEventListener('change', calculatePrice);
    calculatePrice();
}

// Order Form Submission
let orders = JSON.parse(localStorage.getItem('delivery_orders')) || [];

document.getElementById('orderForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const order = {
        id: 'DEL-' + Date.now(),
        customerName: document.getElementById('customerName').value,
        customerPhone: document.getElementById('customerPhone').value,
        pickupAddress: document.getElementById('pickupAddress').value,
        deliveryAddress: document.getElementById('deliveryAddress').value,
        parcelType: document.getElementById('parcelType').value,
        weight: document.getElementById('weight').value,
        notes: document.getElementById('notes').value,
        deliveryTime: document.getElementById('deliveryTime').value,
        price: calculatePrice(),
        status: 'pending',
        date: new Date().toISOString(),
        timeline: [
            { status: 'pending', title: 'Buyurtma qabul qilindi', date: new Date(), completed: true },
            { status: 'picked', title: 'Kuryer posilkani oldi', date: null, completed: false },
            { status: 'delivering', title: 'Yetkazilmoqda', date: null, completed: false },
            { status: 'delivered', title: 'Yetkazib berildi', date: null, completed: false }
        ]
    };
    
    orders.push(order);
    localStorage.setItem('delivery_orders', JSON.stringify(orders));
    
    // Show success modal
    document.getElementById('orderNumber').textContent = order.id;
    document.getElementById('successModal').classList.add('show');
    
    // Reset form
    e.target.reset();
    calculatePrice();
    
    showToast('Buyurtma qabul qilindi!', 'success');
});

// Tracking Function
function trackOrder() {
    const trackingNumber = document.getElementById('trackingNumber').value;
    const order = orders.find(o => o.id === trackingNumber);
    const resultDiv = document.getElementById('trackingResult');
    const timelineDiv = document.getElementById('trackingTimeline');
    
    if (!order) {
        resultDiv.innerHTML = `
            <div style="background: #fee; padding: 20px; border-radius: 12px; color: #e74c3c;">
                <i class="fas fa-exclamation-circle"></i> Buyurtma topilmadi!
            </div>
        `;
        timelineDiv.innerHTML = '';
        return;
    }
    
    // Status mapping
    const statusMap = {
        pending: '⏳ Kutilmoqda',
        picked: '📦 Kuryer oldi',
        delivering: '🚚 Yetkazilmoqda',
        delivered: '✅ Yetkazib berildi'
    };
    
    resultDiv.innerHTML = `
        <div style="background: #e8f5e9; padding: 20px; border-radius: 12px;">
            <h3><i class="fas fa-box"></i> ${order.id}</h3>
            <p><strong>Holati:</strong> ${statusMap[order.status] || order.status}</p>
            <p><strong>Qabul qiluvchi:</strong> ${order.customerName}</p>
            <p><strong>Yetkazib berish manzili:</strong> ${order.deliveryAddress}</p>
            <p><strong>Narx:</strong> ${order.price.toLocaleString()} so'm</p>
        </div>
    `;
    
    // Timeline
    timelineDiv.innerHTML = `
        <h3 style="margin-bottom: 20px;">Yetkazib berish jarayoni</h3>
        ${order.timeline.map(item => `
            <div class="timeline-item">
                <div class="timeline-icon ${item.completed ? 'completed' : ''}">
                    <i class="fas ${item.completed ? 'fa-check' : 'fa-clock'}"></i>
                </div>
                <div class="timeline-content">
                    <div class="timeline-title">${item.title}</div>
                    <div class="timeline-date">${item.date ? new Date(item.date).toLocaleString() : 'Kutilmoqda'}</div>
                </div>
            </div>
        `).join('')}
    `;
}

// Cart System
let cart = [];
let cartSidebar = document.getElementById('cartSidebar');
let cartBtn = document.getElementById('cartBtn');
let closeCart = document.getElementById('closeCart');

function addToCart(item) {
    cart.push(item);
    updateCart();
    showToast('Savatchaga qo\'shildi', 'success');
}

function updateCart() {
    const cartCount = document.getElementById('cartCount');
    const cartItems = document.getElementById('cartItems');
    const cartTotalPrice = document.getElementById('cartTotalPrice');
    
    if (cartCount) cartCount.textContent = cart.length;
    
    if (cart.length === 0) {
        if (cartItems) {
            cartItems.innerHTML = `
                <div class="empty-cart">
                    <i class="fas fa-shopping-cart"></i>
                    <p>Savatcha bo'sh</p>
                </div>
            `;
        }
        if (cartTotalPrice) cartTotalPrice.textContent = '0 so\'m';
        return;
    }
    
    const total = cart.reduce((sum, item) => sum + item.price, 0);
    if (cartTotalPrice) cartTotalPrice.textContent = total.toLocaleString() + ' so\'m';
    
    if (cartItems) {
        cartItems.innerHTML = cart.map((item, index) => `
            <div style="display: flex; justify-content: space-between; margin-bottom: 15px; padding-bottom: 15px; border-bottom: 1px solid #eee;">
                <div>
                    <strong>${item.name}</strong>
                    <div style="font-size: 12px; color: #666;">${item.desc}</div>
                </div>
                <div>
                    ${item.price.toLocaleString()} so'm
                    <button onclick="removeFromCart(${index})" style="background: none; border: none; color: #e74c3c; cursor: pointer; margin-left: 10px;">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `).join('');
    }
}

function removeFromCart(index) {
    cart.splice(index, 1);
    updateCart();
}

function checkout() {
    if (cart.length === 0) {
        showToast('Savatcha bo\'sh', 'error');
        return;
    }
    
    const total = cart.reduce((sum, item) => sum + item.price, 0);
    showToast(`Jami: ${total.toLocaleString()} so'm. Buyurtma qabul qilindi!`, 'success');
    cart = [];
    updateCart();
    if (cartSidebar) cartSidebar.classList.remove('open');
}

// Cart event listeners
cartBtn?.addEventListener('click', () => {
    cartSidebar?.classList.add('open');
});

closeCart?.addEventListener('click', () => {
    cartSidebar?.classList.remove('open');
});

// Close modal
function closeModal() {
    document.getElementById('successModal').classList.remove('show');
}

// Contact Form
document.getElementById('contactForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    showToast('Xabaringiz yuborildi! Tez orada javob beramiz.', 'success');
    e.target.reset();
});

// Toast notification
function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
        <i class="fas ${type === 'success' ? 'fa-check-circle' : type === 'error' ? 'fa-exclamation-circle' : 'fa-info-circle'}"></i>
        <span>${message}</span>
    `;
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// Phone number formatting
document.getElementById('customerPhone')?.addEventListener('input', (e) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.startsWith('998')) {
        value = value.slice(3);
    }
    if (value.length > 9) value = value.slice(0, 9);
    if (value.length >= 2) {
        value = value.slice(0, 2) + ' ' + value.slice(2, 5) + ' ' + value.slice(5, 7) + ' ' + value.slice(7);
    }
    e.target.value = value ? '+998 ' + value : '';
});

// Sample items for cart demo
setTimeout(() => {
    // Demo items (you can add more)
}, 1000);