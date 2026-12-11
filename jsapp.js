/* ============================================================
   app.js — Shared logic & Mass Data Generator (300 Items)
   ============================================================ */

async function getAllItems() {
    let baseItems = [];
    try {
        const res = await fetch('data/items.json');
        baseItems = await res.json();
    } catch (e) { console.warn("Could not fetch JSON"); }

    const myListings = JSON.parse(localStorage.getItem('jooust_my_listings')) || [];
    
    const cats = ['Books', 'Electronics', 'Furniture', 'Clothing', 'Other'];
    const conds = ['New', 'Like New', 'Used', 'Fair'];
    const images = {
        Books: 'https://images.unsplash.com/photo-1495446815901-a7297e633e8d?q=80&w=600&auto=format&fit=crop',
        Electronics: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?q=80&w=600&auto=format&fit=crop',
        Furniture: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?q=80&w=600&auto=format&fit=crop',
        Clothing: 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?q=80&w=600&auto=format&fit=crop',
        Other: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=600&auto=format&fit=crop'
    };
    const names = {
        Books: ['Calculus Textbook', 'Physics Manual', 'Java Programming', 'Chemistry Guide'],
        Electronics: ['Bluetooth Speaker', 'USB Drive', 'Keyboard', 'Power Bank', 'Desk Fan'],
        Furniture: ['Office Chair', 'Bookshelf', 'Table', 'Shoe Rack'],
        Clothing: ['Denim Jacket', 'Sports Jersey', 'Shoes', 'Backpack'],
        Other: ['Water Bottle', 'Desk Organizer', 'Poster', 'Board Game']
    };

    const generated = [];
    for (let i = 4; i <= 300; i++) {
        const cat = cats[Math.floor(Math.random() * cats.length)];
        const nameList = names[cat];
        
        generated.push({
            id: i,
            name: `${nameList[Math.floor(Math.random() * nameList.length)]} #${i}`,
            category: cat,
            price: Math.floor(Math.random() * 45 + 5) * 100,
            condition: conds[Math.floor(Math.random() * conds.length)],
            description: `High quality ${cat.toLowerCase()} item for campus life.`,
            seller: `student${i}@jooust.ac.ke`,
            sellerName: `Student ${i}`,
            phone: `07${Math.floor(Math.random() * 90000000) + 10000000}`,
            datePosted: "2026-11-15",
            image: images[cat]
        });
    }

    return [...generated, ...baseItems, ...myListings];
}

/* ---------- Wishlist Logic ---------- */
function getWishlist() { return JSON.parse(localStorage.getItem('jooust_wishlist')) || []; }
function saveWishlist(list) { localStorage.setItem('jooust_wishlist', JSON.stringify(list)); }

function updateWishlistBadge() {
    const badge = document.getElementById('wishlist-count');
    if (badge) badge.textContent = getWishlist().length;
}

function addToWishlist(id) {
    const list = getWishlist();
    if (list.includes(id)) {
        showToast('Already in your wishlist', 'error');
        return;
    }
    list.push(id);
    saveWishlist(list);
    updateWishlistBadge();
    showToast('Added to wishlist ❤️', 'success');
    
    document.querySelectorAll(`button[onclick="addToWishlist(${id})"]`).forEach(btn => {
        btn.className = 'btn small ghost';
        btn.innerHTML = '✓ Saved';
        btn.disabled = true;
    });
}

/* ---------- UI Utilities ---------- */
let toastTimer;
function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = message;
    toast.className = `toast ${type} show`;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toast.className = `toast ${type}`; }, 3000);
}

function escapeHtml(str) {
    if (!str) return '';
    return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function itemCardHtml(item) {
    const inWishlist = getWishlist().includes(item.id);
    const imgSrc = item.image || 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?q=80&w=600&auto=format&fit=crop';
    
    return `
        <article class="item-card">
            <div class="item-image">
                <img src="${imgSrc}" alt="${escapeHtml(item.name)}" loading="lazy">
            </div>
            <div class="item-body">
                <span class="item-cat">${escapeHtml(item.category)}</span>
                <h3>${escapeHtml(item.name)}</h3>
                <p class="item-price">KSh ${Number(item.price).toLocaleString()}</p>
                <p class="item-desc">${escapeHtml(item.description)}</p>
                <div class="item-meta">
                    <span>👤 ${escapeHtml(item.sellerName)}</span>
                    <span>${escapeHtml(item.condition)}</span>
                </div>
                <div class="item-actions">
                    <button class="btn small ${inWishlist ? 'ghost' : 'primary'}"
                        onclick="addToWishlist(${item.id})"
                        ${inWishlist ? 'disabled' : ''}>
                        ${inWishlist ? '✓ Saved' : '♡ Save'}
                    </button>
                    <a class="btn small ghost" href="tel:${escapeHtml(item.phone)}">📞 Call</a>
                </div>
            </div>
        </article>
    `;
}

/* ---------- Home Page Init ---------- */
async function initHome() {
    const statItems = document.getElementById('stat-items');
    if (!statItems) return;

    try {
        const items = await getAllItems();
        const sellers = new Set(items.map(i => i.seller));
        const categories = new Set(items.map(i => i.category));

        statItems.textContent = items.length;
        document.getElementById('stat-sellers').textContent = sellers.size;
        document.getElementById('stat-categories').textContent = categories.size;
        document.getElementById('stat-wishlist').textContent = getWishlist().length;

        const recent = document.getElementById('recent-items');
        if (recent) {
            const randomItems = items.sort(() => 0.5 - Math.random()).slice(0, 4);
            recent.innerHTML = randomItems.map(itemCardHtml).join('');
        }
    } catch (err) { console.error('Home init failed:', err); }
}

document.addEventListener('DOMContentLoaded', () => {
    const toggle = document.getElementById('navToggle');
    const nav = document.getElementById('mainNav');
    if (toggle && nav) toggle.addEventListener('click', () => nav.classList.toggle('open'));

    updateWishlistBadge();
    initHome();
});
