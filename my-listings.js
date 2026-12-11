/* ============================================================
   my-listings.js — Show + delete user-posted items
   ============================================================ */

function initMyListings() {
    const container = document.getElementById('my-listings-container');
    const empty = document.getElementById('empty-listings');
    const mine = JSON.parse(localStorage.getItem('jooust_my_listings')) || [];

    if (mine.length === 0) {
        empty.classList.add('show');
        return;
    }

    container.innerHTML = mine.map(item => {
        const imgSrc = item.image || 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?q=80&w=600&auto=format&fit=crop';
        return `
            <article class="item-card">
                <div class="item-image"><img src="${imgSrc}" alt="${escapeHtml(item.name)}"></div>
                <div class="item-body">
                    <span class="item-cat">${escapeHtml(item.category)}</span>
                    <h3>${escapeHtml(item.name)}</h3>
                    <p class="item-price">KSh ${Number(item.price).toLocaleString()}</p>
                    <div class="item-actions">
                        <button class="btn small danger" onclick="deleteListing(${item.id})">Delete</button>
                    </div>
                </div>
            </article>
        `;
    }).join('');
}

function deleteListing(id) {
    if (!confirm('Delete this listing permanently?')) return;
    const mine = (JSON.parse(localStorage.getItem('jooust_my_listings')) || []).filter(item => item.id !== id);
    localStorage.setItem('jooust_my_listings', JSON.stringify(mine));
    showToast('Listing deleted', 'success');
    setTimeout(() => location.reload(), 400);
}

document.addEventListener('DOMContentLoaded', initMyListings);
