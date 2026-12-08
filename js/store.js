
import { supabase } from './supabase.js';

const productGrid = document.getElementById('liveProductGrid');
const productStatus = document.getElementById('liveProductStatus');

// Escape text before displaying it in HTML
function escapeHTML(value) {
    return String(value ?? '').replace(/[&<>"']/g, character => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    })[character]);
}

// Format prices in Nigerian Naira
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


// STYLES
const enquiryStyles = document.createElement('style');

enquiryStyles.textContent = `
    .enquiry-dialog {
        width: min(92%, 520px);
        max-height: 90vh;
        overflow-y: auto;
        margin: auto;
        padding: 0;
        border: 1px solid rgba(84, 200, 255, 0.35);
        border-radius: 18px;
        background: #10121e;
        color: #f5f6ff;
        box-shadow: 0 20px 80px rgba(0,0,0,0.7);
    }

    .enquiry-dialog::backdrop {
        background: rgba(0,0,0,0.8);
        backdrop-filter: blur(7px);
    }

    .enquiry-container {
        padding: 28px;
    }

    .enquiry-header {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        gap: 15px;
        margin-bottom: 22px;
    }

    .enquiry-header h2 {
        font-size: 25px;
        margin: 5px 0;
    }

    .enquiry-header p {
        color: #999eaf;
        font-size: 13px;
    }

    .enquiry-close {
        border: none;
        background: transparent;
        color: white;
        font-size: 27px;
        cursor: pointer;
    }

    .enquiry-product {
        padding: 13px;
        margin-bottom: 20px;
        border-radius: 10px;
        background: rgba(84, 200, 255, 0.08);
        border: 1px solid rgba(84, 200, 255, 0.2);
    }

    .enquiry-product small {
        display: block;
        color: #54c8ff;
        margin-bottom: 5px;
    }

    .enquiry-product strong {
        font-size: 16px;
    }

    .enquiry-form label {
        display: block;
        margin: 14px 0 7px;
        font-size: 13px;
        color: #d8dbea;
    }

    .enquiry-form input,
    .enquiry-form textarea {
        width: 100%;
        box-sizing: border-box;
        padding: 13px;
        border: 1px solid #303447;
        border-radius: 8px;
        background: #080910;
        color: #fff;
        font: inherit;
        outline: none;
    }

    .enquiry-form input:focus,
    .enquiry-form textarea:focus {
        border-color: #54c8ff;
    }

    .enquiry-form textarea {
        min-height: 110px;
        resize: vertical;
    }

    .enquiry-submit {
        width: 100%;
        margin-top: 20px;
        padding: 14px;
        border: none;
        border-radius: 8px;
        background: linear-gradient(100deg, #54c8ff, #8875ff);
        color: #080910;
        font-weight: 700;
        cursor: pointer;
    }

    .enquiry-submit:disabled {
        opacity: 0.6;
        cursor: not-allowed;
    }

    .enquiry-feedback {
        margin-top: 14px;
        font-size: 13px;
        line-height: 1.6;
    }

    /* WISHLIST BUTTON */
    .product-wishlist {
        display: block;
        width: 100%;
        margin-top: 12px;
        padding: 13px 15px;
        border: 1px solid rgba(84, 200, 255, 0.45);
        border-radius: 9px;
        background: rgba(84, 200, 255, 0.07);
        color: #54c8ff;
        font-size: 12px;
        font-weight: 700;
        letter-spacing: 1px;
        cursor: pointer;
        transition: 0.3s ease;
    }


/* VIEW PRODUCT DETAILS BUTTON */

/* VIEW PRODUCT DETAILS BUTTON */
.product-details-link {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    margin-top: 12px;
    padding: 13px 15px;
    border: 1px solid rgba(136, 117, 255, 0.6);
    border-radius: 9px;
    background: rgba(136, 117, 255, 0.08);
    color: #b8aaff;
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 1px;
    text-align: center;
    text-decoration: none;
    box-sizing: border-box;
    transition: 0.3s ease;
}

.product-details-link:hover {
    background: linear-gradient(100deg, #8875ff, #54c8ff);
    color: #080910;
    border-color: transparent;
    box-shadow: 0 0 20px rgba(136, 117, 255, 0.3);
    transform: translateY(-2px);
}


    .product-wishlist:hover {
        background: linear-gradient(100deg, #54c8ff, #8875ff);
        color: #080910;
        border-color: transparent;
        box-shadow: 0 0 20px rgba(84, 200, 255, 0.3);
        transform: translateY(-2px);
    }

    .product-wishlist:disabled {
        opacity: 0.65;
        cursor: not-allowed;
        transform: none;
    }

    .wishlist-feedback {
        min-height: 18px;
        margin-top: 8px;
        font-size: 12px;
        line-height: 1.5;
    }

    @media (max-width: 500px) {
        .enquiry-container {
            padding: 20px;
        }

        .enquiry-header h2 {
            font-size: 21px;
        }
    }
`;

document.head.appendChild(enquiryStyles);


// CREATE THE ENQUIRY FORM
const enquiryDialog = document.createElement('dialog');

enquiryDialog.className = 'enquiry-dialog';

enquiryDialog.innerHTML = `
    <div class="enquiry-container">

        <div class="enquiry-header">
            <div>
                <p style="color:#54c8ff; font-size:11px; letter-spacing:2px;">
                    FIRST CHOICE IMPORTS
                </p>
                <h2>Product Enquiry</h2>
                <p>Send us a message about this product.</p>
            </div>

            <button type="button" class="enquiry-close"
                aria-label="Close enquiry form">&times;</button>
        </div>

        <div class="enquiry-product">
            <small>SELECTED PRODUCT</small>
            <strong id="enquiryProductName"></strong>
        </div>

        <form class="enquiry-form" id="productEnquiryForm">

            <label for="enquiryName">Full Name</label>
            <input type="text" id="enquiryName"
                name="customer_name" required maxlength="100"
                placeholder="Enter your full name">

            <label for="enquiryEmail">Email Address</label>
            <input type="email" id="enquiryEmail"
                name="email" required maxlength="254"
                placeholder="Enter your email address">

            <label for="enquiryPhone">Phone Number</label>
            <input type="tel" id="enquiryPhone"
                name="phone" required maxlength="25"
                placeholder="Enter your phone number">

            <label for="enquiryMessage">Your Enquiry</label>
            <textarea id="enquiryMessage"
                name="message" required maxlength="2000"
                placeholder="What would you like to know about this product?"></textarea>

            <button type="submit" class="enquiry-submit">
                Submit Enquiry
            </button>

            <p class="enquiry-feedback" id="enquiryFeedback"
                role="status" aria-live="polite"></p>

        </form>
    </div>
`;

document.body.appendChild(enquiryDialog);

const enquiryForm = document.getElementById('productEnquiryForm');
const enquiryFeedback = document.getElementById('enquiryFeedback');
const enquirySubmit = enquiryForm.querySelector('.enquiry-submit');

let selectedProduct = null;
let currentProducts = [];


// CLOSE THE FORM
enquiryDialog.querySelector('.enquiry-close')
    .addEventListener('click', () => {
        enquiryDialog.close();
    });

enquiryDialog.addEventListener('click', event => {
    if (event.target === enquiryDialog) {
        enquiryDialog.close();
    }
});


// OPEN THE FORM FOR THE SELECTED PRODUCT
async function openEnquiryForm(product) {

    selectedProduct = product;

    document.getElementById('enquiryProductName').textContent =
        product.name;

    enquiryForm.reset();

    enquiryFeedback.textContent = '';
    enquiryFeedback.style.color = '#999eaf';

    enquirySubmit.disabled = false;
    enquirySubmit.textContent = 'Submit Enquiry';

    const { data: { user }, error } = await supabase.auth.getUser();

    if (error) {
        console.error('Unable to check customer account:', error.message);
    }

    if (user) {
        const fullName = user.user_metadata?.full_name || '';

        document.getElementById('enquiryName').value = fullName;
        document.getElementById('enquiryEmail').value = user.email || '';
    }

    if (!enquiryDialog.open) {
        enquiryDialog.showModal();
    }
}


// SUBMIT ENQUIRY TO SUPABASE
enquiryForm.addEventListener('submit', async event => {

    event.preventDefault();

    if (!selectedProduct) {
        enquiryFeedback.textContent = 'Please select a product.';
        return;
    }

    const customerName = document.getElementById('enquiryName')
        .value.trim();

    const email = document.getElementById('enquiryEmail')
        .value.trim();

    const phone = document.getElementById('enquiryPhone')
        .value.trim();

    const message = document.getElementById('enquiryMessage')
        .value.trim();

    if (!customerName || !email || !phone || !message) {
        enquiryFeedback.textContent = 'Please complete all fields.';
        enquiryFeedback.style.color = '#ff8585';
        return;
    }

    enquirySubmit.disabled = true;
    enquirySubmit.textContent = 'Submitting...';

    enquiryFeedback.textContent = '';

    const { error } = await supabase
        .from('enquiries')
        .insert([{
            customer_name: customerName,
            email: email,
            phone: phone,
            message: message,
            product_id: selectedProduct.id,
            status: 'new'
        }]);

    if (error) {

        console.error('Enquiry submission failed:', error.message);

        enquiryFeedback.textContent =
            'We could not submit your enquiry. Please try again.';

        enquiryFeedback.style.color = '#ff8585';

        enquirySubmit.disabled = false;
        enquirySubmit.textContent = 'Submit Enquiry';

        return;
    }

    enquiryFeedback.textContent =
        'Your enquiry has been submitted successfully! Our team will get back to you.';

    enquiryFeedback.style.color = '#72e6a5';

    enquiryForm.reset();
    enquirySubmit.textContent = 'Submitted Successfully';

    setTimeout(() => {
        enquiryDialog.close();
    }, 2500);
});


// ADD PRODUCT TO CUSTOMER WISHLIST
async function addToWishlist(productId, button) {

    const feedback = button.parentElement.querySelector('.wishlist-feedback');

    button.disabled = true;
    button.textContent = 'SAVING...';

    feedback.textContent = '';
    feedback.style.color = '#999eaf';

    try {

        const { data: { user }, error: authError } =
            await supabase.auth.getUser();

        if (authError) {
            throw authError;
        }

        if (!user) {

            feedback.textContent = 'Please sign in to save products.';
            feedback.style.color = '#ffbd69';

            button.disabled = false;
            button.textContent = '♡ ADD TO WISHLIST';

            setTimeout(() => {
                window.location.href = './account/login.html';
            }, 1200);

            return;
        }

        const { error } = await supabase
            .from('wishlists')
            .insert([{
                user_id: user.id,
                product_id: productId
            }]);

        if (error) {

            if (error.code === '23505') {
                feedback.textContent = '♡ This product is already in your wishlist.';
                feedback.style.color = '#54c8ff';

                button.textContent = '♥ SAVED TO WISHLIST';
                button.disabled = false;

                return;
            }

            throw error;
        }

        feedback.textContent = '♥ Product successfully added to your wishlist!';
        feedback.style.color = '#72e6a5';

        button.textContent = '♥ SAVED TO WISHLIST';

    } catch (error) {

        console.error('Wishlist error:', error.message);

        feedback.textContent =
            'Unable to save this product. Please try again.';

        feedback.style.color = '#ff8585';

        button.disabled = false;
        button.textContent = '♡ ADD TO WISHLIST';
    }
}


// HANDLE PRODUCT BUTTON CLICKS
if (productGrid) {

    productGrid.addEventListener('click', event => {

        // ENQUIRY BUTTON
        const enquiryButton = event.target.closest('.product-enquire');

        if (enquiryButton) {

            event.preventDefault();

            const productId = enquiryButton.dataset.productId;

            const product = currentProducts.find(item =>
                String(item.id) === String(productId)
            );

            if (product) {
                openEnquiryForm(product);
            }

            return;
        }

        // WISHLIST BUTTON
        const wishlistButton = event.target.closest('.product-wishlist');

        if (wishlistButton) {

            event.preventDefault();

            const productId = wishlistButton.dataset.productId;

            addToWishlist(productId, wishlistButton);
        }
    });
}


// LOAD PRODUCTS FROM SUPABASE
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

        productStatus.textContent =
            'We could not load products. Please try again later.';

        return;
    }

    currentProducts = products || [];

    if (currentProducts.length === 0) {
        productGrid.innerHTML = '';
        productStatus.textContent = 'New products will appear here soon.';
        return;
    }

    productStatus.textContent = '';

    productGrid.innerHTML = currentProducts.map(product => {

        const image = product.image_url
            ? `<img src="${escapeHTML(product.image_url)}"
                alt="${escapeHTML(product.name)}" loading="lazy">`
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

                    <p>
                        ${escapeHTML(product.brand || '')}
                        ${escapeHTML(product.model || '')}
                    </p>

                    <p>${escapeHTML(product.description || '')}</p>

                    <h4>${formatPrice(product.price)}</h4>

                    <p class="product-stock">${stock}</p>

                    <a href="#" class="product-enquire"
                        data-product-id="${escapeHTML(product.id)}">
                        Make an Enquiry
                    </a>

                    <a href="./product-details.html?id=${encodeURIComponent(product.id)}"
    class="product-details-link"
    style="
        display: flex !important;
        visibility: visible !important;
        opacity: 1 !important;
        width: 100%;
        min-height: 50px;
        align-items: center;
        justify-content: center;
        margin-top: 12px;
        padding: 14px 15px;
        box-sizing: border-box;
        border: 1px solid rgba(136, 117, 255, 0.7);
        border-radius: 9px;
        background: rgba(136, 117, 255, 0.12);
        color: #c4b8ff;
        font-size: 12px;
        font-weight: 700;
        text-align: center;
        text-decoration: none;
    ">
    VIEW PRODUCT DETAILS →
</a>

                    <button type="button"
                        class="product-wishlist"
                        data-product-id="${escapeHTML(product.id)}">
                        ♡ ADD TO WISHLIST
                    </button>

                    <p class="wishlist-feedback"
                        aria-live="polite"></p>

                </div>
            </article>
        `;
    }).join('');
}

loadProducts();
