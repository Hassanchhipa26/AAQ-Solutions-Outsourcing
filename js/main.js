/* =============================================
   main.js — All JavaScript Logic
   A.A.Q Solution & Outsourcing
   ============================================= */

// ============================================
// CONFIG — Sirf yahan changes karo
// ============================================
const ADMIN_WHATSAPP = '917600263704';   // Admin WhatsApp number (country code + number)
// Web3Forms access key: index.html mein har form ke andar
//   <input type="hidden" name="access_key" value="YAHAN_APNI_KEY_RAKHO">

// ============================================
// FORM TYPE CONFIG
// ============================================
const FORM_CONFIG = {
    booking: {
        subjectFn : (name, type) => `📅 New Event Booking from ${name} — ${type}`,
        waMsgFn   : (name, type) => `📅 *New Event Booking!*\n👤 Name: ${name}\n🎯 Event: ${type}`,
    },
    feedback: {
        subjectFn : (name, rating) => `⭐ New Feedback from ${name} — ${rating}`,
        waMsgFn   : (name, rating) => `⭐ *New Feedback Received!*\n👤 Name: ${name}\n📊 Rating: ${rating}`,
    },
    complaint: {
        subjectFn : (name, type) => `⚠️ New Complaint from ${name} — ${type}`,
        waMsgFn   : (name, type) => `⚠️ *New Complaint Received!*\n👤 Name: ${name}\n📋 Type: ${type}`,
    },
};

// ============================================
// MAIN SUBMIT HANDLER
// ============================================
async function handleSubmit(formId, popupId) {
    const form = document.getElementById(formId);
    if (!form) return;

    // HTML5 validation check
    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }

    const btn = form.querySelector('.btn-submit');
    const formType = form.dataset.type; // booking / feedback / complaint

    // Get values
    const name      = (form.querySelector('[name="Name"]')?.value || '').trim();
    const eventType = form.querySelector('[name="eventtype"]')?.value
                   || form.querySelector('[name="rating"]')?.value
                   || form.querySelector('[name="complainttype"]')?.value
                   || '';

    const cfg = FORM_CONFIG[formType];
    if (!cfg) return;

    // Set dynamic subject for email
    const subjectInput = form.querySelector('[name="subject"]');
    if (subjectInput) subjectInput.value = cfg.subjectFn(name, eventType);

    // ---- Button: Loading state ----
    btn.disabled = true;
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Sending...';

    // ---- Step 1: Send Email via Web3Forms ----
    let emailOk = false;
    try {
        const data = new FormData(form);
        const resp = await fetch('https://api.web3forms.com/submit', {
            method : 'POST',
            body   : data,
        });
        const json = await resp.json();
        emailOk = json.success;
    } catch (err) {
        console.error('Web3Forms error:', err);
    }

    // ---- Step 2: Open WhatsApp ----
    const waMsg = cfg.waMsgFn(name, eventType);
    const waURL = `https://wa.me/${ADMIN_WHATSAPP}?text=${encodeURIComponent(waMsg)}`;
    window.open(waURL, '_blank');

    // ---- Step 3: Show result to user ----
    btn.disabled = false;

    if (emailOk) {
        btn.innerHTML = '<i class="fa-solid fa-check"></i> Submitted!';
        btn.style.background = '#22c55e';
        showToast('✅ Form submitted! Email sent & WhatsApp opened.', 'success');
    } else {
        btn.innerHTML = '<i class="fa-solid fa-triangle-exclamation"></i> Email Failed';
        btn.style.background = '#ef4444';
        showToast('⚠️ WhatsApp opened. Please also add your Web3Forms key for email.', 'warn');
    }

    // Reset button after 3s & close popup
    setTimeout(() => {
        btn.innerHTML = 'Submit <i class="fa-solid fa-paper-plane"></i>';
        btn.style.background = '';
        form.reset();
        closePopup(popupId);
    }, 3000);
}

// ============================================
// TOAST NOTIFICATION
// ============================================
function showToast(msg, type = 'success') {
    // Remove existing toast
    document.querySelectorAll('.toast-msg').forEach(t => t.remove());

    const toast = document.createElement('div');
    toast.className = 'toast-msg';
    toast.innerHTML = msg;
    toast.style.cssText = `
        position: fixed;
        bottom: 28px;
        left: 50%;
        transform: translateX(-50%);
        background: ${type === 'success' ? '#22c55e' : '#f59e0b'};
        color: #fff;
        padding: 14px 26px;
        border-radius: 50px;
        font-size: 0.95rem;
        font-weight: 600;
        z-index: 99999;
        box-shadow: 0 6px 24px rgba(0,0,0,0.3);
        animation: slideUp 0.4s ease;
        text-align: center;
        max-width: 90vw;
    `;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 4000);
}

// Toast animation
const toastStyle = document.createElement('style');
toastStyle.textContent = `@keyframes slideUp { from { opacity:0; transform: translateX(-50%) translateY(20px); } to { opacity:1; transform: translateX(-50%) translateY(0); } }`;
document.head.appendChild(toastStyle);

// ============================================
// POPUP FUNCTIONS
// ============================================
function openPopup(id) {
    const popup = document.getElementById(id);
    if (popup) {
        popup.style.display = 'flex';
        document.body.style.overflow = 'hidden';
    }
}

function closePopup(id) {
    const popup = document.getElementById(id);
    if (popup) {
        popup.style.display = 'none';
        document.body.style.overflow = '';
    }
}

// Close popup on outside click
document.querySelectorAll('.popup').forEach(popup => {
    popup.addEventListener('click', function (e) {
        if (e.target === this) {
            this.style.display = 'none';
            document.body.style.overflow = '';
        }
    });
});

// Close popup on Escape key
document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
        document.querySelectorAll('.popup').forEach(p => p.style.display = 'none');
        document.body.style.overflow = '';
    }
});

// ============================================
// HAMBURGER / SIDEBAR
// ============================================
const hamburger = document.getElementById('hamburger');
const navbar    = document.getElementById('navbar');
const overlay   = document.getElementById('overlay');

function openNav() {
    navbar.classList.add('open');
    overlay.classList.add('show');
    hamburger.classList.add('open');
    document.body.style.overflow = 'hidden';
}

function closeNav() {
    navbar.classList.remove('open');
    overlay.classList.remove('show');
    hamburger.classList.remove('open');
    document.body.style.overflow = '';
}

hamburger.addEventListener('click', function () {
    navbar.classList.contains('open') ? closeNav() : openNav();
});

// ============================================
// ACTIVE NAV LINK ON SCROLL
// ============================================
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav-link[href^="#"]');

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            navLinks.forEach(link => link.classList.remove('active'));
            const active = document.querySelector(`.nav-link[href="#${entry.target.id}"]`);
            if (active) active.classList.add('active');
        }
    });
}, { threshold: 0.4 });

sections.forEach(sec => observer.observe(sec));
