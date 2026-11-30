
/* Product Management System - Vanilla JS client */
(() => {
  'use strict';

  const API = '/api/v1/products';
  const LOW_STOCK_THRESHOLD = 10;

  // ---------- DOM ----------
  const $ = (id) => document.getElementById(id);
  const body = $('productBody');
  const productModal = new bootstrap.Modal($('productModal'));
  const deleteModal = new bootstrap.Modal($('deleteModal'));
  const form = $('productForm');

  let pendingDeleteId = null;
  let allProducts = [];

  const money = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR'
  });

  const num = new Intl.NumberFormat('en-IN');

  // ---------- Helpers ----------
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) =>
    ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[c]));

  // Capitalize the first letter of every word
  function toTitleCase(value) {
    return value.toLowerCase().replace(
      /(^|\s)\S/g,
      letter => letter.toUpperCase()
    );
  }

  function toast(message, type = 'success') {
    const el = document.createElement('div');

    el.className =
      `toast align-items-center text-bg-${type} border-0`;

    el.setAttribute('role', 'alert');

    el.innerHTML = `
      <div class="d-flex">
        <div class="toast-body">${esc(message)}</div>
        <button type="button"
          class="btn-close btn-close-white me-2 m-auto"
          data-bs-dismiss="toast"
          aria-label="Close">
        </button>
      </div>`;

    $('toastHost').appendChild(el);

    const t = new bootstrap.Toast(el, {
      delay: 3500
    });

    el.addEventListener(
      'hidden.bs.toast',
      () => el.remove()
    );

    t.show();
  }

  // ---------- API Request ----------
  async function request(url, options = {}) {
    let res;

    try {
      res = await fetch(url, {
        headers: {
          'Content-Type': 'application/json'
        },
        ...options
      });
    } catch (e) {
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

  // ---------- Stock Status ----------
  function statusBadge(p) {

    if (p.quantity === 0) {
      return '<span class="badge badge-out">Out of stock</span>';
    }

    if (p.lowStock) {
      return `
        <span class="badge badge-low">
          <i class="bi bi-exclamation-triangle me-1"></i>
          Low stock
        </span>`;
    }

    return '<span class="badge badge-ok">In stock</span>';
  }

  // ---------- Display Products ----------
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

  // ---------- Dashboard Summary ----------
  function updateSummary(list) {

    $('statCount').textContent =
      num.format(list.length);

    $('statUnits').textContent =
      num.format(
        list.reduce((s, p) => s + p.quantity, 0)
      );

    $('statValue').textContent =
      money.format(
        list.reduce(
          (s, p) => s + p.price * p.quantity,
          0
        )
      );

    $('statLow').textContent =
      num.format(
        list.filter((p) => p.lowStock).length
      );

    const cats = [
      ...new Set(list.map((p) => p.category))
    ].sort((a, b) => a.localeCompare(b));

    $('categoryList').innerHTML = cats.map(
      (c) => `<option value="${esc(c)}"></option>`
    ).join('');
  }

  // ---------- Load All Products ----------
  async function loadAll() {

    try {

      allProducts = await request(API);

      updateSummary(allProducts);

      render(allProducts, 'All products');

    } catch (e) {

      toast(e.message, 'danger');

    }
  }

  // ---------- Reports ----------
  async function runReport(url, title) {

    try {

      render(await request(url), title);

    } catch (e) {

      toast(e.message, 'danger');

    }
  }

  // ---------- Add/Edit Product Form ----------
  function openForm(product) {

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

    productModal.show();
  }

  // ---------- Automatic Title Case ----------
  // Example: smart watch -> Smart Watch
  // Example: home appliances -> Home Appliances

  ['productName', 'category'].forEach(id => {

    $(id).addEventListener('input', function () {

      const start = this.selectionStart;
      const end = this.selectionEnd;

      this.value = toTitleCase(this.value);

      this.setSelectionRange(start, end);

    });

  });

  // ---------- Save Product ----------
  form.addEventListener('submit', async (ev) => {

    ev.preventDefault();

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

    const quantity = parseInt(
      $('quantity').value, 10
    );

    // Client-side validation
    $('productName').setCustomValidity(
      name ? '' : 'required'
    );

    $('category').setCustomValidity(
      category ? '' : 'required'
    );

    $('price').setCustomValidity(
      price > 0 ? '' : 'invalid'
    );

    $('quantity').setCustomValidity(
      Number.isInteger(quantity) && quantity >= 0
        ? ''
        : 'invalid'
    );

    form.classList.add('was-validated');

    if (!form.checkValidity()) return;

    const id = $('productId').value;

    const payload = {
      productName: name,
      category: category,
      price: price,
      quantity: quantity
    };

    $('btnSave').disabled = true;

    try {

      await request(
        id ? `${API}/${id}` : API,
        {
          method: id ? 'PUT' : 'POST',
          body: JSON.stringify(payload)
        }
      );

      productModal.hide();

      toast(
        id ? 'Product updated' : 'Product added'
      );

      await loadAll();

    } catch (e) {

      $('formError').textContent = e.message;

      $('formError').classList.remove('d-none');

    } finally {

      $('btnSave').disabled = false;

    }
  });

  // ---------- Add Product Buttons ----------
  $('btnAdd').addEventListener(
    'click',
    () => openForm(null)
  );

  $('btnEmptyAdd').addEventListener(
    'click',
    () => openForm(null)
  );

  // ---------- Edit and Delete Buttons ----------
  body.addEventListener('click', async (ev) => {

    const btn = ev.target.closest(
      'button[data-action]'
    );

    if (!btn) return;

    const id = btn.dataset.id;

    if (btn.dataset.action === 'edit') {

      try {

        openForm(
          await request(`${API}/${id}`)
        );

      } catch (e) {

        toast(e.message, 'danger');

      }

    } else {

      pendingDeleteId = id;

      $('deleteName').textContent =
        btn.dataset.name;

      deleteModal.show();

    }
  });

  // ---------- Confirm Delete ----------
  $('btnConfirmDelete').addEventListener(
    'click',
    async () => {

      if (pendingDeleteId === null) return;

      try {

        await request(
          `${API}/${pendingDeleteId}`,
          { method: 'DELETE' }
        );

        deleteModal.hide();

        toast('Product deleted');

        await loadAll();

      } catch (e) {

        deleteModal.hide();

        toast(e.message, 'danger');

      }

      pendingDeleteId = null;
    }
  );

  // ---------- Minimum Price Report ----------
  $('btnPrice').addEventListener('click', () => {

    const v = $('minPrice').value;

    if (v === '' || parseFloat(v) < 0) {

      return toast(
        'Enter a minimum price of 0 or more',
        'warning'
      );

    }

    runReport(
      query('reports/price', { minPrice: v }),
      `Price ₹${v} and above`
    );

  });

  // ---------- Category Report ----------
  $('btnCategory').addEventListener('click', () => {

    const v = $('categoryFilter').value.trim();

    if (!v) {

      return toast(
        'Enter a category to filter by',
        'warning'
      );

    }

    runReport(
      query('reports/category', { category: v }),
      `Category: ${v}`
    );

  });

  // ---------- Top Stock Report ----------
  $('btnTop').addEventListener('click', () => {

    const v = parseInt(
      $('topLimit').value, 10
    );

    if (!(v >= 1 && v <= 100)) {

      return toast(
        'Enter a number from 1 to 100',
        'warning'
      );

    }

    runReport(
      query('reports/top-stock', { limit: v }),
      `Top ${v} by stock`
    );

  });

  // ---------- Low Stock Report ----------
  $('btnLow').addEventListener('click', () =>

    runReport(
      query('reports/low-stock', {
        threshold: LOW_STOCK_THRESHOLD
      }),
      `Low stock (fewer than ${LOW_STOCK_THRESHOLD} units)`
    )

  );

  // ---------- Show All Products ----------
  $('btnClear').addEventListener('click', () => {

    $('minPrice').value = '';

    $('categoryFilter').value = '';

    loadAll();

  });

  // ---------- Initial Loading ----------
  loadAll();

})();
