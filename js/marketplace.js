/* ============================================================
   marketplace.js — Browse, Search, Filter, Pagination
   ============================================================ */

let allItems = [];
let filteredItems = [];
let itemsPerPage = 12;
let currentPage = 1;

async function initMarketplace() {
    const container = document.getElementById('items-container');
    container.innerHTML = '<p class="loading" style="grid-column: 1/-1; text-align:center;">Loading massive inventory...</p>';
    
    try {
        allItems = await getAllItems();
        applyFilters();
    } catch (err) {
        container.innerHTML = '<p class="empty-state show">Could not load items. Please run a local server.</p>';
    }
}

function applyFilters() {
    const q = document.getElementById('search-input').value.toLowerCase().trim();
    const cat = document.getElementById('category-filter').value;
    const price = document.getElementById('price-filter').value;
    const sort = document.getElementById('sort-filter').value;

    filteredItems = allItems.filter(item => {
        const matchQ = !q || item.name.toLowerCase().includes(q) || item.sellerName.toLowerCase().includes(q) || item.description.toLowerCase().includes(q);
        const matchCat = cat === 'all' || item.category === cat;
        
        let matchPrice = true;
        if (price !== 'all') {
            if (price === '0-1000') matchPrice = item.price <= 1000;
            else if (price === '1000-3000') matchPrice = item.price > 1000 && item.price <= 3000;
            else if (price === '3000-5000') matchPrice = item.price > 3000 && item.price <= 5000;
            else if (price === '5000+') matchPrice = item.price > 5000;
        }
        return matchQ && matchCat && matchPrice;
    });

    if (sort === 'price-asc') filteredItems.sort((a, b) => a.price - b.price);
    else if (sort === 'price-desc') filteredItems.sort((a, b) => b.price - a.price);
    else if (sort === 'name-asc') filteredItems.sort((a, b) => a.name.localeCompare(b.name));

    currentPage = 1; 
    render();
}

function render() {
    const container = document.getElementById('items-container');
    const count = document.getElementById('result-count');
    const loadMoreBtn = document.getElementById('load-more-btn');
    
    count.textContent = `Showing ${Math.min(currentPage * itemsPerPage, filteredItems.length)} of ${filteredItems.length} items`;

    if (filteredItems.length === 0) {
        container.innerHTML = '<p class="empty-state show">No items match your filters. Try clearing them.</p>';
        if (loadMoreBtn) loadMoreBtn.style.display = 'none';
        return;
    }

    const itemsToShow = filteredItems.slice(0, currentPage * itemsPerPage);
    container.innerHTML = itemsToShow.map(itemCardHtml).join('');

    if (loadMoreBtn) {
        if (currentPage * itemsPerPage >= filteredItems.length) {
            loadMoreBtn.style.display = 'none';
        } else {
            loadMoreBtn.style.display = 'inline-flex';
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    initMarketplace();

    ['search-input', 'category-filter', 'price-filter', 'sort-filter'].forEach(id => {
        const el = document.getElementById(id);
        el.addEventListener('input', applyFilters);
        el.addEventListener('change', applyFilters);
    });

    document.getElementById('clear-filters').addEventListener('click', () => {
        document.getElementById('search-input').value = '';
        document.getElementById('category-filter').value = 'all';
        document.getElementById('price-filter').value = 'all';
        document.getElementById('sort-filter').value = 'default';
        applyFilters();
    });

    const loadMoreBtn = document.getElementById('load-more-btn');
    if (loadMoreBtn) {
        loadMoreBtn.addEventListener('click', () => {
            currentPage++;
            render();
        });
    }
});
