
import { supabase } from './supabase.js';

const productGrid = document.getElementById('liveProductGrid');
const productStatus = document.getElementById('liveProductStatus');

function escapeHTML(value) {
    return String(value ?? '').replace(/[&<>"']/g, character => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    })[character]);
}

function formatPrice(price) {
    if (price === null || price === undefined) {
        return 'Contact for price';
    }

    return new Intl.NumberFormat('en-NG', {
        style: 'currency',
        currency: 'NGN',
        maximumFractionDigits: 2
    }).format(Number(price));
}

async function loadProducts() {
    if (!productGrid || !productStatus) {
        console.error('Storefront product elements were not found.');
        return;
    }

    productStatus.textContent = 'Loading products...';

    const { data: products, error } = await supabase
        .from('products')
        .select('id, name, category, brand, model, description, price, stock_quantity, image_url')
        .eq('is_published', true)
        .order('created_at', { ascending: false });

    if (error) {
        console.error('Unable to load products:', error.message);
        productStatus.textContent = 'We could not load products. Please try again later.';
        return;
    }

    if (!products || products.length === 0) {
        productGrid.innerHTML = '';
        productStatus.textContent = 'New products will appear here soon.';
        return;
    }

    productStatus.textContent = '';

    productGrid.innerHTML = products.map(product => {
        const image = product.image_url
            ? `<img src="${escapeHTML(product.image_url)}" alt="${escapeHTML(product.name)}" loading="lazy">`
            : '';

        const stock = Number(product.stock_quantity) > 0
            ? 'In Stock'
            : 'Currently Unavailable';

        return `
            <article class="product-card live-product-card">
                <div class="product-image">
                    ${image}
                </div>

                <div class="product-info">
                    <span class="product-category">
                        ${escapeHTML(product.category)}
                    </span>

                    <h3>${escapeHTML(product.name)}</h3>

                    <p>${escapeHTML(product.brand || '')} ${escapeHTML(product.model || '')}</p>

                    <p>${escapeHTML(product.description || '')}</p>

                    <h4>${formatPrice(product.price)}</h4>

                    <p class="product-stock">${stock}</p>

                    <a href="#contact" class="product-enquire">
                        Enquire Now
                    </a>
                </div>
            </article>
        `;
    }).join('');
}

loadProducts();
