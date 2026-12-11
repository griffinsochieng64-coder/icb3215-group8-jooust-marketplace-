/* ============================================================
   wishlist.js — Display saved items
   ============================================================ */

async function initWishlist() {
    const container = document.getElementById('wishlist-container');
    const empty = document.getElementById('empty-wishlist');
    const ids = getWishlist();

    if (ids.length === 0) {
        empty.classList.add('show');
        return;
    }

    try {
        const items = await getAllItems();
        const saved = ids.map(id => items.find(i => i.id === id)).filter(Boolean);

        if (saved.length === 0) {
            empty.classList.add('show');
            return;
        }

        container.innerHTML = saved.map(item => {
            const imgSrc = item.image || 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?q=80&w=600&auto=format&fit=crop';
            return `
                <article class="item-card">
                    <div class="item-image"><img src="${imgSrc}" alt="${escapeHtml(item.name)}"></div>
                    <div class="item-body">
                        <span class="item-cat">${escapeHtml(item.category)}</span>
                        <h3>${escapeHtml(item.name)}</h3>
                        <p class="item-price">KSh ${Number(item.price).toLocaleString()}</p>
                        <div class="item-actions">
                            <button class="btn small danger" onclick="removeWish(${item.id})">Remove</button>
                            <a class="btn small ghost" href="tel:${escapeHtml(item.phone)}">📞 Call</a>
                        </div>
                    </div>
                </article>
            `;
        }).join('');
    } catch (err) { console.error(err); }
}

function removeWish(id) {
    let list = getWishlist().filter(x => x !== id);
    saveWishlist(list);
    updateWishlistBadge();
    showToast('Removed from wishlist', 'success');
    setTimeout(() => location.reload(), 400);
}

document.addEventListener('DOMContentLoaded', initWishlist);
