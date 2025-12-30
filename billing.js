// Package pricing data
const packages = {
    essential: {
        name: 'Essential Package',
        price: 350000,
        description: 'Perfect for intimate celebrations'
    },
    premium: {
        name: 'Premium Package',
        price: 750000,
        description: 'Complete planning for your special day'
    },
    royal: {
        name: 'Royal Package',
        price: 1500000,
        description: 'Luxury experience with no limits'
    }
};

// Coupon codes and their discounts
const coupons = {
    'WELCOME10': { type: 'percentage', value: 10, description: '10% off for first-time customers' }
};

// State variables
let currentPackage = 'premium';
let basePrice = packages.premium.price;
let gstRate = 0.18;
let advancePercentage = 0.30;
let appliedCoupon = null;

// Initialize page
document.addEventListener('DOMContentLoaded', function() {
    // Get package from URL parameter
    const urlParams = new URLSearchParams(window.location.search);
    const packageParam = urlParams.get('package');
    
    if (packageParam && packages[packageParam]) {
        currentPackage = packageParam;
        basePrice = packages[packageParam].price;
        updatePackageDisplay();
    }
    
    updatePricingSummary();
    setupEventListeners();
    setupFormValidation();
    setMinEventDate();
});

// Update package display
function updatePackageDisplay() {
    const pkg = packages[currentPackage];
    document.getElementById('packageName').textContent = pkg.name;
    document.getElementById('packageDescription').textContent = pkg.description;
}

// Setup event listeners
function setupEventListeners() {
    // Coupon apply button
    document.getElementById('applyCouponBtn').addEventListener('click', applyCoupon);
    
    // Coupon input - apply on Enter key
    document.getElementById('couponCode').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            e.preventDefault();
            applyCoupon();
        }
    });
    
    // Remove coupon button
    document.getElementById('removeCouponBtn').addEventListener('click', removeCoupon);
    
    // Form submission
    document.getElementById('billingForm').addEventListener('submit', handleFormSubmit);
}

// Calculate prices
function calculatePrices() {
    let subtotal = basePrice;
    let gstAmount = basePrice * gstRate;
    let discount = 0;
    
    // Apply coupon discount if any
    if (appliedCoupon) {
        const coupon = coupons[appliedCoupon];
        if (coupon.type === 'percentage') {
            discount = basePrice * (coupon.value / 100);
        } else if (coupon.type === 'fixed') {
            discount = coupon.value;
        }
    }
    
    subtotal = basePrice - discount;
    gstAmount = subtotal * gstRate;
    const total = subtotal + gstAmount;
    const advance = total * advancePercentage;
    
    return {
        basePrice,
        discount,
        subtotal,
        gstAmount,
        total,
        advance
    };
}

// Update pricing summary display
function updatePricingSummary() {
    const prices = calculatePrices();
    
    document.getElementById('packagePrice').textContent = formatCurrency(prices.basePrice);
    document.getElementById('gstAmount').textContent = formatCurrency(prices.gstAmount);
    document.getElementById('subtotal').textContent = formatCurrency(prices.subtotal + prices.gstAmount);
    document.getElementById('totalAmount').textContent = formatCurrency(prices.total);
    document.getElementById('advanceAmount').textContent = formatCurrency(prices.advance);
    
    // Update discount display if coupon applied
    if (appliedCoupon) {
        document.getElementById('couponDiscount').textContent = '-' + formatCurrency(prices.discount);
    }
}

// Apply coupon
function applyCoupon() {
    const couponInput = document.getElementById('couponCode');
    const couponCode = couponInput.value.trim().toUpperCase();
    const couponMessage = document.getElementById('couponMessage');
    
    // Clear previous messages
    couponMessage.className = 'coupon-message';
    couponMessage.textContent = '';
    
    if (!couponCode) {
        showCouponMessage('Please enter a coupon code', 'error');
        return;
    }
    
    // Check if coupon exists
    if (!coupons[couponCode]) {
        showCouponMessage('Invalid coupon code. Please try again.', 'error');
        return;
    }
    
    // Apply the coupon
    appliedCoupon = couponCode;
    
    // Show applied coupon
    document.getElementById('appliedCoupon').style.display = 'flex';
    document.getElementById('appliedCouponCode').textContent = couponCode;
    
    // Update pricing
    updatePricingSummary();
    
    // Show success message
    const coupon = coupons[couponCode];
    const discountText = coupon.type === 'percentage' 
        ? `${coupon.value}% discount` 
        : `₹${formatNumber(coupon.value)} discount`;
    showCouponMessage(`Coupon applied! You saved with ${discountText}`, 'success');
    
    // Clear input
    couponInput.value = '';
}

// Remove coupon
function removeCoupon() {
    appliedCoupon = null;
    document.getElementById('appliedCoupon').style.display = 'none';
    document.getElementById('couponMessage').className = 'coupon-message';
    document.getElementById('couponMessage').textContent = '';
    updatePricingSummary();
}

// Show coupon message
function showCouponMessage(message, type) {
    const couponMessage = document.getElementById('couponMessage');
    couponMessage.textContent = message;
    couponMessage.className = `coupon-message ${type}`;
}

// Format currency
function formatCurrency(amount) {
    return '₹' + formatNumber(Math.round(amount));
}

// Format number with commas
function formatNumber(num) {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

// Set minimum event date to tomorrow
function setMinEventDate() {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const minDate = tomorrow.toISOString().split('T')[0];
    document.getElementById('eventDate').setAttribute('min', minDate);
}

// Form validation
function setupFormValidation() {
    const emailInput = document.getElementById('billingEmail');
    const phoneInput = document.getElementById('billingPhone');
    
    // Email validation
    emailInput.addEventListener('blur', function() {
        validateEmail(this.value);
    });
    
    // Phone validation
    phoneInput.addEventListener('blur', function() {
        validatePhone(this.value);
    });
}

// Email validation
function validateEmail(email) {
    const emailError = document.getElementById('billingEmailError');
    const emailInput = document.getElementById('billingEmail');
    
    if (email === '') {
        emailError.textContent = '';
        emailInput.classList.remove('error');
        return true;
    }
    
    if (!email.includes('@')) {
        emailError.textContent = 'Email address must contain an "@" symbol.';
        emailError.classList.add('show');
        emailInput.classList.add('error');
        return false;
    }
    
    if (!email.includes('.')) {
        emailError.textContent = 'Email address must contain a domain (e.g., .com).';
        emailError.classList.add('show');
        emailInput.classList.add('error');
        return false;
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        emailError.textContent = 'Please enter a valid email format (example: name@example.com).';
        emailError.classList.add('show');
        emailInput.classList.add('error');
        return false;
    }
    
    emailError.textContent = '';
    emailError.classList.remove('show');
    emailInput.classList.remove('error');
    return true;
}

// Phone validation
function validatePhone(phone) {
    const phoneError = document.getElementById('billingPhoneError');
    const phoneInput = document.getElementById('billingPhone');
    
    if (phone === '') {
        phoneError.textContent = '';
        phoneInput.classList.remove('error');
        return true;
    }
    
    const cleaned = phone.replace(/\D/g, '');
    const isValid = /^[6-9]\d{9}$/.test(cleaned);
    
    if (!isValid) {
        phoneError.textContent = 'Mobile number must be 10 digits and start with 6, 7, 8, or 9.';
        phoneError.classList.add('show');
        phoneInput.classList.add('error');
        return false;
    }
    
    phoneError.textContent = '';
    phoneError.classList.remove('show');
    phoneInput.classList.remove('error');
    return true;
}

// Handle form submission
function handleFormSubmit(e) {
    e.preventDefault();
    
    // Validate all fields
    const email = document.getElementById('billingEmail').value.trim();
    const phone = document.getElementById('billingPhone').value.trim();
    
    const isEmailValid = validateEmail(email);
    const isPhoneValid = validatePhone(phone);
    
    if (!isEmailValid || !isPhoneValid) {
        // Scroll to first error
        const firstError = document.querySelector('.error');
        if (firstError) {
            firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        return;
    }
    
    // Get all form data
    const formData = {
        firstName: document.getElementById('firstName').value.trim(),
        lastName: document.getElementById('lastName').value.trim(),
        email: email,
        phone: phone,
        eventDate: document.getElementById('eventDate').value,
        guestCount: document.getElementById('guestCount').value,
        eventNotes: document.getElementById('eventNotes').value.trim(),
        paymentMethod: document.querySelector('input[name="paymentMethod"]:checked').value,
        package: currentPackage,
        packageName: packages[currentPackage].name,
        pricing: calculatePrices(),
        coupon: appliedCoupon
    };
    
    // Log form data (in production, this would be sent to a server)
    console.log('Booking Details:', formData);
    
    // Show success message and redirect
    alert(`Thank you for your booking! 
    
Package: ${formData.packageName}
Total Amount: ${formatCurrency(formData.pricing.total)}
Advance Payment: ${formatCurrency(formData.pricing.advance)}

You will be redirected to the payment gateway.`);
    
    // In production, redirect to payment gateway
    // window.location.href = '/payment-gateway?booking=' + encodeURIComponent(JSON.stringify(formData));
    
    // For demo, redirect to home page
    setTimeout(() => {
        window.location.href = 'index.html';
    }, 2000);
}
