/* ============================================================
   sell.js — Form validation + localStorage
   ============================================================ */

const form = document.getElementById('sellForm');

const rules = {
    itemName: () => document.getElementById('itemName').value.trim().length < 3 ? 'Must be at least 3 characters.' : '',
    category: () => !document.getElementById('category').value ? 'Please select a category.' : '',
    price: () => isNaN(document.getElementById('price').value) || document.getElementById('price').value <= 0 ? 'Enter a valid price.' : '',
    condition: () => !document.getElementById('condition').value ? 'Please select a condition.' : '',
    sellerName: () => document.getElementById('sellerName').value.trim().length < 3 ? 'Enter your name.' : '',
    email: () => !document.getElementById('email').value.trim().endsWith('@jooust.ac.ke') ? 'Must be a JOOUST email.' : '',
    phone: () => !/^(\+254|0)(7|1)\d{8}$/.test(document.getElementById('phone').value.trim()) ? 'Enter a valid Kenyan phone.' : '',
    description: () => document.getElementById('description').value.trim().length < 10 ? 'Min 10 characters.' : ''
};

function validateField(name) {
    const msg = rules[name]();
    document.getElementById('err-' + name).textContent = msg;
    document.getElementById(name).classList.toggle('invalid', !!msg);
    return !msg;
}

Object.keys(rules).forEach(name => {
    document.getElementById(name).addEventListener('blur', () => validateField(name));
    document.getElementById(name).addEventListener('input', () => validateField(name));
});

form.addEventListener('submit', e => {
    e.preventDefault();
    const valid = Object.keys(rules).every(validateField);
    if (!valid) {
        showToast('Please fix the errors.', 'error');
        return;
    }

    const newItem = {
        id: Date.now(),
        name: document.getElementById('itemName').value.trim(),
        category: document.getElementById('category').value,
        price: parseFloat(document.getElementById('price').value),
        condition: document.getElementById('condition').value,
        sellerName: document.getElementById('sellerName').value.trim(),
        seller: document.getElementById('email').value.trim(),
        phone: document.getElementById('phone').value.trim(),
        description: document.getElementById('description').value.trim(),
        datePosted: new Date().toISOString().split('T')[0],
        image: 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?q=80&w=600&auto=format&fit=crop'
    };

    const mine = JSON.parse(localStorage.getItem('jooust_my_listings')) || [];
    mine.unshift(newItem);
    localStorage.setItem('jooust_my_listings', JSON.stringify(mine));

    showToast('Item posted successfully 🎉', 'success');
    form.reset();
    setTimeout(() => { window.location.href = 'my-listings.html'; }, 1500);
});
