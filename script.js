// Smooth Scrolling Navigation
document.querySelectorAll('.nav-link, a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');

        if (href.startsWith('#')) {
            e.preventDefault();
            const targetElement = document.getElementById(href.substring(1));
            if (targetElement) {
                const navbarHeight = document.querySelector('.navbar').offsetHeight;
                window.scrollTo({
                    top: targetElement.offsetTop - navbarHeight,
                    behavior: 'smooth'
                });
            }
        }
    });
});

// Navbar shadow on scroll
window.addEventListener('scroll', () => {
    const navbar = document.querySelector('.navbar');
    navbar.style.boxShadow =
        window.scrollY > 100
            ? '0 5px 20px rgba(0,0,0,0.15)'
            : '0 2px 10px rgba(0,0,0,0.1)';
});

// FORM VALIDATION LOGIC

const contactForm = document.getElementById('contactForm');
const emailInput = document.getElementById('email');
const phoneInput = document.getElementById('phone');
const emailError = document.getElementById('emailError');
const phoneError = document.getElementById('phoneError');
const successMessage = document.getElementById('successMessage');

// Email validation with detailed feedback
function getEmailError(email) {
    if (email === '') {
        return 'Email address is required.';
    }
    if (!email.includes('@')) {
        return 'Email address must contain an "@" symbol.';
    }
    if (!email.includes('.')) {
        return 'Email address must contain a domain (e.g., .com).';
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        return 'Please enter a valid email format (example: name@example.com).';
    }
    return '';
}

// mobile number validation
function validateIndianMobile(phone) {
    const cleaned = phone.replace(/\D/g, '');
    return /^[6-9]\d{9}$/.test(cleaned);
}


// FORM SUBMISSION

contactForm.addEventListener('submit', function (e) {
    e.preventDefault();

    const name = document.getElementById('name').value.trim();
    const email = emailInput.value.trim();
    const phone = phoneInput.value.trim();
    const eventType = document.getElementById('eventType').value;
    const message = document.getElementById('message').value.trim();

    let isValid = true;

    // Clear previous errors
    emailError.textContent = '';
    phoneError.textContent = '';
    emailError.classList.remove('show');
    phoneError.classList.remove('show');
    emailInput.classList.remove('error');
    phoneInput.classList.remove('error');

    // Email validation with specific error message
    const emailValidationError = getEmailError(email);
    if (emailValidationError !== '') {
        emailError.textContent = emailValidationError;
        emailError.classList.add('show');
        emailInput.classList.add('error');
        isValid = false;
    }

    // Phone validation
    if (!validateIndianMobile(phone)) {
        phoneError.textContent =
            'Mobile number must be 10 digits and start with 6, 7, 8, or 9.';
        phoneError.classList.add('show');
        phoneInput.classList.add('error');
        isValid = false;
    }

    // Other required fields
    if (name === '' || eventType === '' || message === '') {
        isValid = false;
    }

    // If all validations pass
    if (isValid) {
        successMessage.classList.add('show');

        // Reset form
        contactForm.reset();

        // Hide success message after 5 seconds
        setTimeout(() => {
            successMessage.classList.remove('show');
        }, 5000);

        console.log('Form Data:', {
            name,
            email,
            phone,
            eventType,
            message
        });
    }
});
