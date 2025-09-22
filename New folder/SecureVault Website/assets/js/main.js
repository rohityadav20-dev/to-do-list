// Main JavaScript for SecureVault Homepage

document.addEventListener('DOMContentLoaded', function() {
    // Initialize all components
    initNavigation();
    initScrollEffects();
    initAnimations();
    initCounters();
});

// Navigation functionality
function initNavigation() {
    const navToggle = document.getElementById('navToggle');
    const navMenu = document.getElementById('navMenu');
    const navLinks = document.querySelectorAll('.nav-link');

    // Mobile menu toggle
    navToggle.addEventListener('click', function() {
        navMenu.classList.toggle('active');
        navToggle.classList.toggle('active');
    });

    // Close mobile menu when clicking on links
    navLinks.forEach(link => {
        link.addEventListener('click', function() {
            navMenu.classList.remove('active');
            navToggle.classList.remove('active');
        });
    });

    // Navbar scroll effect
    window.addEventListener('scroll', function() {
        const navbar = document.querySelector('.navbar');
        if (window.scrollY > 100) {
            navbar.style.background = 'rgba(255, 255, 255, 0.98)';
            navbar.style.boxShadow = '0 2px 20px rgba(0, 0, 0, 0.1)';
        } else {
            navbar.style.background = 'rgba(255, 255, 255, 0.95)';
            navbar.style.boxShadow = 'none';
        }
    });
}

// Scroll effects and animations
function initScrollEffects() {
    // Intersection Observer for fade-in animations
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('fade-in-up');
            }
        });
    }, observerOptions);

    // Observe elements for animation
    const animateElements = document.querySelectorAll('.feature-card, .pricing-card, .security-text, .security-visual');
    animateElements.forEach(el => {
        observer.observe(el);
    });

    // Parallax effect for hero background
    window.addEventListener('scroll', function() {
        const scrolled = window.pageYOffset;
        const parallaxElements = document.querySelectorAll('.floating-shapes .shape');
        
        parallaxElements.forEach((element, index) => {
            const speed = 0.5 + (index * 0.1);
            element.style.transform = `translateY(${scrolled * speed}px)`;
        });
    });
}

// Initialize animations
function initAnimations() {
    // Hero animation sequence
    const heroTitle = document.querySelector('.hero-title');
    const heroSubtitle = document.querySelector('.hero-subtitle');
    const heroActions = document.querySelector('.hero-actions');
    const heroStats = document.querySelector('.hero-stats');

    // Staggered animation on load
    setTimeout(() => heroTitle.classList.add('fade-in-up'), 200);
    setTimeout(() => heroSubtitle.classList.add('fade-in-up'), 400);
    setTimeout(() => heroActions.classList.add('fade-in-up'), 600);
    setTimeout(() => heroStats.classList.add('fade-in-up'), 800);

    // Security animation
    initSecurityAnimation();
    
    // Encryption animation
    initEncryptionAnimation();
}

// Security vault animation
function initSecurityAnimation() {
    const vaultDoor = document.querySelector('.vault-door');
    const lockIndicator = document.querySelector('.lock-indicator');
    
    // Add click interaction to vault door
    vaultDoor.addEventListener('click', function() {
        this.style.transform = 'scale(0.95)';
        lockIndicator.style.background = 'linear-gradient(135deg, #48bb78 0%, #38a169 100%)';
        
        setTimeout(() => {
            this.style.transform = 'scale(1)';
            lockIndicator.style.background = 'linear-gradient(135deg, #f093fb 0%, #667eea 100%)';
        }, 200);
    });
}

// Encryption data flow animation
function initEncryptionAnimation() {
    const dataPoints = document.querySelectorAll('.data-point');
    const encryptionLayer = document.querySelector('.encryption-layer');
    
    // Enhanced data flow animation
    dataPoints.forEach((point, index) => {
        point.addEventListener('animationiteration', function() {
            // Add glow effect
            this.style.boxShadow = '0 0 20px rgba(102, 126, 234, 0.5)';
            setTimeout(() => {
                this.style.boxShadow = 'none';
            }, 500);
        });
    });
}

// Counter animation for stats
function initCounters() {
    const counters = document.querySelectorAll('.stat-number');
    
    const counterObserver = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                animateCounter(entry.target);
                counterObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });

    counters.forEach(counter => {
        counterObserver.observe(counter);
    });
}

function animateCounter(element) {
    const target = element.textContent;
    const isPercentage = target.includes('%');
    const isNumber = target.includes('M') || target.includes('K');
    const numericValue = parseFloat(target.replace(/[^\d.]/g, ''));
    
    let current = 0;
    const increment = numericValue / 50;
    const timer = setInterval(() => {
        current += increment;
        if (current >= numericValue) {
            current = numericValue;
            clearInterval(timer);
        }
        
        if (isPercentage) {
            element.textContent = Math.floor(current) + '%';
        } else if (isNumber) {
            if (target.includes('M')) {
                element.textContent = (current / 1000000).toFixed(1) + 'M+';
            } else if (target.includes('K')) {
                element.textContent = Math.floor(current) + 'K+';
            }
        } else {
            element.textContent = Math.floor(current) + '-bit';
        }
    }, 30);
}

// Smooth scrolling for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Pricing card hover effects
function initPricingEffects() {
    const pricingCards = document.querySelectorAll('.pricing-card');
    
    pricingCards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-15px) scale(1.02)';
        });
        
        card.addEventListener('mouseleave', function() {
            if (!this.classList.contains('featured')) {
                this.style.transform = 'translateY(0) scale(1)';
            } else {
                this.style.transform = 'translateY(-10px) scale(1.05)';
            }
        });
    });
}

// Feature card interactions
function initFeatureInteractions() {
    const featureCards = document.querySelectorAll('.feature-card');
    
    featureCards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            const icon = this.querySelector('.feature-icon');
            icon.style.transform = 'scale(1.1) rotate(5deg)';
        });
        
        card.addEventListener('mouseleave', function() {
            const icon = this.querySelector('.feature-icon');
            icon.style.transform = 'scale(1) rotate(0deg)';
        });
    });
}

// Initialize all interactions
document.addEventListener('DOMContentLoaded', function() {
    initPricingEffects();
    initFeatureInteractions();
});

// Demo video modal (placeholder)
function showDemo() {
    // This would open a modal with a demo video
    alert('Demo video would play here. This is a placeholder for the actual video modal.');
}

// Add demo button functionality
document.addEventListener('DOMContentLoaded', function() {
    const demoButtons = document.querySelectorAll('a[href="#features"]');
    demoButtons.forEach(button => {
        if (button.textContent.includes('Watch Demo')) {
            button.addEventListener('click', function(e) {
                e.preventDefault();
                showDemo();
            });
        }
    });
});

// Form validation for contact forms (if any)
function validateForm(form) {
    const inputs = form.querySelectorAll('input[required], textarea[required]');
    let isValid = true;
    
    inputs.forEach(input => {
        if (!input.value.trim()) {
            input.style.borderColor = '#e53e3e';
            isValid = false;
        } else {
            input.style.borderColor = '#e2e8f0';
        }
    });
    
    return isValid;
}

// Add loading states to buttons
function addLoadingState(button) {
    const originalText = button.innerHTML;
    button.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Loading...';
    button.disabled = true;
    
    return function removeLoadingState() {
        button.innerHTML = originalText;
        button.disabled = false;
    };
}

// Performance optimization: Lazy load images
function initLazyLoading() {
    const images = document.querySelectorAll('img[data-src]');
    
    const imageObserver = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src;
                img.classList.remove('lazy');
                imageObserver.unobserve(img);
            }
        });
    });
    
    images.forEach(img => imageObserver.observe(img));
}

// Initialize lazy loading
document.addEventListener('DOMContentLoaded', initLazyLoading);

// Add keyboard navigation support
document.addEventListener('keydown', function(e) {
    // ESC key closes mobile menu
    if (e.key === 'Escape') {
        const navMenu = document.getElementById('navMenu');
        const navToggle = document.getElementById('navToggle');
        navMenu.classList.remove('active');
        navToggle.classList.remove('active');
    }
});

// Add touch support for mobile
let touchStartY = 0;
let touchEndY = 0;

document.addEventListener('touchstart', function(e) {
    touchStartY = e.changedTouches[0].screenY;
});

document.addEventListener('touchend', function(e) {
    touchEndY = e.changedTouches[0].screenY;
    handleSwipe();
});

function handleSwipe() {
    const swipeThreshold = 50;
    const diff = touchStartY - touchEndY;
    
    if (Math.abs(diff) > swipeThreshold) {
        if (diff > 0) {
            // Swipe up - could trigger some action
            console.log('Swipe up detected');
        } else {
            // Swipe down - could trigger some action
            console.log('Swipe down detected');
        }
    }
}

// Add error handling for failed animations
window.addEventListener('error', function(e) {
    console.warn('Animation error:', e.message);
    // Fallback: ensure elements are visible
    const hiddenElements = document.querySelectorAll('.fade-in-up');
    hiddenElements.forEach(el => {
        if (el.style.opacity === '0') {
            el.style.opacity = '1';
            el.style.transform = 'translateY(0)';
        }
    });
});

// Floating Action Button functionality
function toggleFAB() {
    const fabMain = document.querySelector('.fab-main');
    const fabMenu = document.getElementById('fabMenu');
    
    fabMain.classList.toggle('active');
    fabMenu.classList.toggle('active');
}

// Scroll to section function
function scrollToSection(sectionId) {
    const section = document.getElementById(sectionId);
    if (section) {
        section.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });
    }
}

// Scroll to top function
function scrollToTop() {
    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
}

// Feature details modal (placeholder)
function showFeatureDetails(featureType) {
    const featureDetails = {
        'encryption': 'AES-256 encryption with PBKDF2 key derivation ensures your data is protected with military-grade security standards.',
        'cross-platform': 'Access your vault from any device - desktop, mobile, tablet. Seamless synchronization across all platforms.',
        'password-generator': 'AI-powered password generation creates unique, strong passwords tailored to each platform\'s requirements.',
        'zero-knowledge': 'Zero-knowledge architecture means we can\'t see your data. Only you have the keys to your digital kingdom.',
        'sync': 'Real-time synchronization ensures your credentials are always up-to-date across all your devices.',
        'analytics': 'Monitor your security posture with detailed insights, breach notifications, and password strength analysis.'
    };
    
    alert(featureDetails[featureType] || 'Feature details coming soon!');
}

// Enhanced navigation with active states
function updateActiveNavLink() {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-link[href^="#"]');
    
    let currentSection = '';
    
    sections.forEach(section => {
        const sectionTop = section.offsetTop - 100;
        const sectionHeight = section.offsetHeight;
        
        if (window.scrollY >= sectionTop && window.scrollY < sectionTop + sectionHeight) {
            currentSection = section.getAttribute('id');
        }
    });
    
    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${currentSection}`) {
            link.classList.add('active');
        }
    });
}

// Add scroll listener for active navigation
window.addEventListener('scroll', updateActiveNavLink);

// Close FAB menu when clicking outside
document.addEventListener('click', function(e) {
    const fab = document.querySelector('.floating-action-btn');
    const fabMenu = document.getElementById('fabMenu');
    
    if (!fab.contains(e.target) && fabMenu.classList.contains('active')) {
        toggleFAB();
    }
});

// Enhanced button interactions
function addButtonRippleEffect() {
    const buttons = document.querySelectorAll('.btn, .feature-btn, .quick-btn');
    
    buttons.forEach(button => {
        button.addEventListener('click', function(e) {
            const ripple = document.createElement('span');
            const rect = this.getBoundingClientRect();
            const size = Math.max(rect.width, rect.height);
            const x = e.clientX - rect.left - size / 2;
            const y = e.clientY - rect.top - size / 2;
            
            ripple.style.width = ripple.style.height = size + 'px';
            ripple.style.left = x + 'px';
            ripple.style.top = y + 'px';
            ripple.classList.add('ripple');
            
            this.appendChild(ripple);
            
            setTimeout(() => {
                ripple.remove();
            }, 600);
        });
    });
}

// Add ripple effect CSS
const rippleCSS = `
    .btn, .feature-btn, .quick-btn {
        position: relative;
        overflow: hidden;
    }
    
    .ripple {
        position: absolute;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.3);
        transform: scale(0);
        animation: ripple-animation 0.6s linear;
        pointer-events: none;
    }
    
    @keyframes ripple-animation {
        to {
            transform: scale(4);
            opacity: 0;
        }
    }
`;

// Inject ripple CSS
const styleSheet = document.createElement('style');
styleSheet.textContent = rippleCSS;
document.head.appendChild(styleSheet);

// Initialize button ripple effects
document.addEventListener('DOMContentLoaded', addButtonRippleEffect);

// Enhanced mobile navigation
function initMobileNav() {
    const navToggle = document.getElementById('navToggle');
    const navMenu = document.getElementById('navMenu');
    
    navToggle.addEventListener('click', function() {
        this.classList.toggle('active');
        navMenu.classList.toggle('active');
        
        // Animate hamburger menu
        const bars = this.querySelectorAll('.bar');
        bars.forEach((bar, index) => {
            if (this.classList.contains('active')) {
                if (index === 0) bar.style.transform = 'rotate(45deg) translate(5px, 5px)';
                if (index === 1) bar.style.opacity = '0';
                if (index === 2) bar.style.transform = 'rotate(-45deg) translate(7px, -6px)';
            } else {
                bar.style.transform = 'none';
                bar.style.opacity = '1';
            }
        });
    });
}

// Initialize mobile navigation
document.addEventListener('DOMContentLoaded', initMobileNav);

// Export functions for potential external use
window.SecureVault = {
    showDemo,
    validateForm,
    addLoadingState,
    toggleFAB,
    scrollToSection,
    scrollToTop,
    showFeatureDetails
};
