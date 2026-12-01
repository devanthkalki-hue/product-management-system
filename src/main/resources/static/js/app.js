
/* Product Management System */

(() => {
    'use strict';

    const API = '/api/v1/products';
    const LOW_STOCK_THRESHOLD = 10;

    const $ = (id) => document.getElementById(id);

    const body = $('productBody');
    const form = $('productForm');

    const productModal =
        new bootstrap.Modal($('productModal'));

    const deleteModal =
        new bootstrap.Modal($('deleteModal'));

    let pendingDeleteId = null;
    let allProducts = [];
    let formRequestVersion = 0;

    const money = new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR'
    });

    const num = new Intl.NumberFormat('en-IN');

    // Escape HTML

    const esc = (s) => String(s ?? '').replace(
        /[&<>"']/g,
        (c) => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;'
        }[c])
    );

    // First letter capitalization

    function toTitleCase(value) {
        return value.toLowerCase().replace(
            /(^|\s)\S/g,
            letter => letter.toUpperCase()
        );
    }

    // Notifications

    function toast(message, type = 'success') {

        const el = document.createElement('div');

        el.className =
            `toast align-items-center text-bg-${type} border-0`;

        el.setAttribute('role', 'alert');

        el.innerHTML = `
            <div class="d-flex">
                <div class="toast-body">
                    ${esc(message)}
                </div>

                <button type="button"
                        class="btn-close btn-close-white me-2 m-auto"
                        data-bs-dismiss="toast"
                        aria-label="Close">
                </button>
            </div>
        `;

        $('toastHost').appendChild(el);

        const t = new bootstrap.Toast(el, {
            delay: 3000
        });

        el.addEventListener(
            'hidden.bs.toast',
            () => el.remove()
        );

        t.show();
    }

    // API Request

    async function request(url, options = {}) {

        let res;

        try {

            res = await fetch(url, {
                headers: {
                    'Content-Type': 'application/json'
                },
                ...options
            });

        } catch (error) {

            throw new Error(
                'Cannot reach the server. Check that the application is running.'
            );
        }

        if (res.status === 204) return null;

        let data = null;

        const text = await res.text();

        if (text) {
            try {
                data = JSON.parse(text);
            } catch {
                data = null;
            }
        }

        if (!res.ok) {
            throw new Error(
                (data && data.message) ||
                `Request failed (${res.status})`
            );
        }

        return data;
    }

    function query(path, params) {

        return `${API}/${path}?${new URLSearchParams(params).toString()}`;

    }

    // Stock Status

    function statusBadge(p) {

        if (p.quantity === 0) {

            return '<span class="badge badge-out">Out of stock</span>';

        }

        if (p.lowStock) {

            return `
                <span class="badge badge-low">
                    <i class="bi bi-exclamation-triangle me-1"></i>
                    Low stock
                </span>
            `;
        }

        return '<span class="badge badge-ok">In stock</span>';
    }

    // Display Products

    function render(list, title) {

        $('tableTitle').textContent = title;

        $('resultCount').textContent =
            `${list.length} ${list.length === 1 ? 'result' : 'results'}`;

        $('emptyState').classList.toggle(
            'd-none',
            list.length > 0
        );

        body.innerHTML = list.map((p) => `

            <tr class="${p.lowStock ? 'low-row' : ''}">

                <td>${esc(p.productId)}</td>

                <td class="fw-semibold">
                    ${esc(p.productName)}
                </td>

                <td>${esc(p.category)}</td>

                <td class="text-end">
                    ${money.format(p.price)}
                </td>

                <td class="text-end">
                    ${num.format(p.quantity)}
                </td>

                <td>${statusBadge(p)}</td>

                <td class="text-end text-nowrap">

                    <button
                        class="btn btn-sm btn-outline-primary"
                        data-action="edit"
                        data-id="${p.productId}"
                        aria-label="Edit ${esc(p.productName)}">

                        <i class="bi bi-pencil-square"></i>

                    </button>

                    <button
                        class="btn btn-sm btn-outline-danger"
                        data-action="delete"
                        data-id="${p.productId}"
                        data-name="${esc(p.productName)}"
                        aria-label="Delete ${esc(p.productName)}">

                        <i class="bi bi-trash"></i>

                    </button>

                </td>

            </tr>

        `).join('');
    }

    // Dashboard Summary

    function updateSummary(list) {

        $('statCount').textContent =
            num.format(list.length);

        $('statUnits').textContent =
            num.format(
                list.reduce(
                    (sum, p) => sum + p.quantity,
                    0
                )
            );

        $('statValue').textContent =
            money.format(
                list.reduce(
                    (sum, p) => sum + p.price * p.quantity,
                    0
                )
            );

        $('statLow').textContent =
            num.format(
                list.filter(p => p.lowStock).length
            );

        const categories = [
            ...new Set(list.map(p => p.category))
        ].sort((a, b) => a.localeCompare(b));

        $('categoryList').innerHTML =
            categories.map(
                c => `<option value="${esc(c)}"></option>`
            ).join('');
    }

    // Load All Products

    async function loadAll() {

        try {

            allProducts = await request(API);

            updateSummary(allProducts);

            render(allProducts, 'All products');

        } catch (error) {

            toast(error.message, 'danger');

        }
    }

    // Reports

    async function runReport(url, title) {

        try {

            const products = await request(url);

            render(products, title);

        } catch (error) {

            toast(error.message, 'danger');

        }
    }

    // Fetch Automatic Product ID

    async function getNextProductId() {

        const response = await fetch(
            API + '/next-id',
            {
                method: 'GET',
                cache: 'no-store'
            }
        );

        if (!response.ok) {

            throw new Error(
                'Unable to fetch next Product ID'
            );

        }

        const data = await response.json();

        const nextId = typeof data === 'object'
            ? (data?.nextId ?? data?.productId ?? data?.id)
            : data;

        const id = Number(nextId);

        if (!Number.isInteger(id) || id <= 0) {

            throw new Error('Invalid Product ID');

        }

        return id;
    }

    // Add and Edit Product Form

    async function openForm(product) {

        const version = ++formRequestVersion;

        form.reset();

        form.classList.remove('was-validated');

        $('formError').classList.add('d-none');

        $('productModalTitle').textContent =
            product ? 'Edit product' : 'Add product';

        $('productId').value =
            product ? product.productId : '';

        $('productName').value =
            product ? product.productName : '';

        $('category').value =
            product ? product.category : '';

        $('price').value =
            product ? product.price : '';

        $('quantity').value =
            product ? product.quantity : '';

        [
            'productName',
            'category',
            'price',
            'quantity'
        ].forEach(id => {

            $(id).setCustomValidity('');

        });

        // Automatic Product ID Display

        const preview = $('productIdPreview');

        preview.readOnly = true;

        preview.value = product
            ? String(product.productId)
            : 'Loading...';

        productModal.show();

        // Fetch next ID only for new products

        if (!product) {

            try {

                const nextId = await getNextProductId();

                if (version === formRequestVersion) {

                    preview.value = String(nextId);

                }

            } catch (error) {

                if (version === formRequestVersion) {

                    preview.value = 'Assigned on save';

                }

                console.error(
                    'Next Product ID error:',
                    error
                );

                toast(
                    'Unable to preview next Product ID',
                    'warning'
                );
            }
        }
    }

    // Ignore old requests after closing the form

    $('productModal').addEventListener(
        'hide.bs.modal',
        () => {
            formRequestVersion++;
        }
    );

    // Automatic First Letter Capitalization

    // smart watch -> Smart Watch
    // home appliances -> Home Appliances

    ['productName', 'category'].forEach(id => {

        $(id).addEventListener('input', function () {

            const start = this.selectionStart;
            const end = this.selectionEnd;

            this.value = toTitleCase(this.value);

            this.setSelectionRange(start, end);

            this.setCustomValidity('');

        });
    });

    // Clear number validation while typing

    ['price', 'quantity'].forEach(id => {

        $(id).addEventListener('input', function () {

            this.setCustomValidity('');

        });
    });

    // Save Product

    form.addEventListener('submit', async (event) => {

        event.preventDefault();

        $('formError').classList.add('d-none');

        const name = toTitleCase(
            $('productName').value.trim()
        );

        const category = toTitleCase(
            $('category').value.trim()
        );

        const price = parseFloat(
            $('price').value
        );

        const quantity = $('quantity').value === ''
            ? NaN
            : Number($('quantity').value);

        // Validation

        $('productName').setCustomValidity(
            name ? '' : 'Enter product name'
        );

        $('category').setCustomValidity(
            category ? '' : 'Enter category'
        );

        $('price').setCustomValidity(
            Number.isFinite(price) && price > 0
                ? ''
                : 'Price must be greater than zero'
        );

        $('quantity').setCustomValidity(
            Number.isInteger(quantity) && quantity >= 0
                ? ''
                : 'Quantity must be zero or more'
        );

        form.classList.add('was-validated');

        if (!form.checkValidity()) return;

        const id = $('productId').value;

        // Product ID is generated by MySQL.
        // Do not send preview ID to the database.

        const payload = {

            productName: name,
            category: category,
            price: price,
            quantity: quantity

        };

        $('btnSave').disabled = true;

        try {

            const saved = await request(

                id ? `${API}/${id}` : API,

                {
                    method: id ? 'PUT' : 'POST',

                    body: JSON.stringify(payload)
                }

            );

            productModal.hide();

            if (id) {

                toast('Product updated successfully');

            } else {

                toast(
                    `Product added successfully (ID: ${saved.productId})`
                );

            }

            await loadAll();

        } catch (error) {

            $('formError').textContent =
                error.message;

            $('formError').classList.remove('d-none');

        } finally {

            $('btnSave').disabled = false;

        }
    });

    // Add Product Buttons

    $('btnAdd').addEventListener(
        'click',
        () => openForm(null)
    );

    $('btnEmptyAdd').addEventListener(
        'click',
        () => openForm(null)
    );

    // Edit and Delete Buttons

    body.addEventListener('click', async (event) => {

        const button = event.target.closest(
            'button[data-action]'
        );

        if (!button) return;

        const id = button.dataset.id;

        if (button.dataset.action === 'edit') {

            try {

                const product = await request(
                    `${API}/${id}`
                );

                openForm(product);

            } catch (error) {

                toast(error.message, 'danger');

            }

        } else if (button.dataset.action === 'delete') {

            pendingDeleteId = id;

            $('deleteName').textContent =
                button.dataset.name;

            deleteModal.show();

        }
    });

    // Confirm Delete Product

    $('btnConfirmDelete').addEventListener(
        'click',
        async () => {

            if (pendingDeleteId === null) return;

            $('btnConfirmDelete').disabled = true;

            try {

                await request(
                    `${API}/${pendingDeleteId}`,
                    {
                        method: 'DELETE'
                    }
                );

                deleteModal.hide();

                toast('Product deleted successfully');

                await loadAll();

            } catch (error) {

                deleteModal.hide();

                toast(error.message, 'danger');

            } finally {

                pendingDeleteId = null;

                $('btnConfirmDelete').disabled = false;

            }
        }
    );

    // Minimum Price Report

    $('btnPrice').addEventListener('click', () => {

        const value = $('minPrice').value;

        if (value === '' ||
            !Number.isFinite(Number(value)) ||
            Number(value) < 0) {

            return toast(
                'Enter a minimum price of 0 or more',
                'warning'
            );

        }

        runReport(

            query('reports/price', {
                minPrice: value
            }),

            `Price ₹${value} and above`

        );
    });

    // Category Report

    $('btnCategory').addEventListener('click', () => {

        const value =
            $('categoryFilter').value.trim();

        if (!value) {

            return toast(
                'Enter a category to filter by',
                'warning'
            );

        }

        runReport(

            query('reports/category', {
                category: value
            }),

            `Category: ${value}`

        );
    });

    // Top Stock Report

    $('btnTop').addEventListener('click', () => {

        const value = Number(
            $('topLimit').value
        );

        if (!Number.isInteger(value) ||
            value < 1 ||
            value > 100) {

            return toast(
                'Enter a number from 1 to 100',
                'warning'
            );

        }

        runReport(

            query('reports/top-stock', {
                limit: value
            }),

            `Top ${value} by stock`

        );
    });

    // Low Stock Report

    $('btnLow').addEventListener('click', () => {

        runReport(

            query('reports/low-stock', {
                threshold: LOW_STOCK_THRESHOLD
            }),

            `Low stock (fewer than ${LOW_STOCK_THRESHOLD} units)`

        );
    });

    // Show All Products

    $('btnClear').addEventListener('click', () => {

        $('minPrice').value = '';

        $('categoryFilter').value = '';

        loadAll();

    });

    // Initial Loading

    loadAll();

})();
