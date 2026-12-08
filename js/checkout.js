(async function () {
  if (!requireLogin()) return;
  const S = { cart: null, addresses: [], addressId: null, payment: 'cod', coupon: null, showForm: false, placing: false };

  try {
    S.cart = await CartStore.load();
  } catch (e) {
    $('#checkoutRoot').innerHTML = `<div class="error-box">${esc(e.message)}</div>`;
    return;
  }
  if (!S.cart.items.length) {
    location.replace('cart.html');
    return;
  }
  try {
    S.addresses = (await api('/users/me/addresses')).data;
  } catch (e) {
    toast(e.message, 'error');
  }
  const def = S.addresses.find((a) => a.isDefault) || S.addresses[0];
  S.addressId = def ? def._id : null;
  S.showForm = !S.addresses.length;

  const totals = () => {
    const discount = S.coupon ? S.coupon.discount : 0;
    const shipping = shippingFor(S.cart.subtotal);
    return { subtotal: S.cart.subtotal, shipping, discount, total: Math.max(0, S.cart.subtotal - discount) + shipping };
  };

  function renderAddr() {
    const box = $('#addrBox');
    box.innerHTML =
      S.addresses.map((a) => `<label class="opt ${a._id === S.addressId ? 'selected' : ''}"><input type="radio" name="addr" value="${a._id}" ${a._id === S.addressId ? 'checked' : ''}>
        <span><b>${esc(a.fullName)}</b> ${a.isDefault ? '<span class="badge">Default</span>' : ''}<br>${esc(a.street)}, ${esc(a.city)}${a.state ? ', ' + esc(a.state) : ''} ${esc(a.postalCode || '')}<br>${esc(a.country)} · ${esc(a.phone)}</span></label>`).join('') +
      (S.showForm
        ? `<form id="addrForm" class="card" style="box-shadow:none;border:1px solid var(--border)">${addressFormHtml()}<div class="form-error" id="addrErr" hidden></div><button class="btn btn-primary" type="submit">Save address</button> ${S.addresses.length ? '<button class="btn" type="button" id="cancelAddr">Cancel</button>' : ''}</form>`
        : '<button class="btn btn-sm" id="newAddr" type="button">+ Add a new address</button>');
  }

  function renderPay() {
    const opts = [
      ['cod', 'Cash on delivery', 'Pay in cash when your order arrives.'],
      ['card_demo', 'Demo card payment', 'Test mode only. No card details are collected or stored.']
    ];
    $('#payBox').innerHTML = opts.map(([v, t, d]) => `<label class="opt ${S.payment === v ? 'selected' : ''}"><input type="radio" name="pay" value="${v}" ${S.payment === v ? 'checked' : ''}><span><b>${t}</b><br><span class="muted small">${d}</span></span></label>`).join('');
  }

  function renderItems() {
    $('#itemsBox').innerHTML = S.cart.items.map((i) => `<div class="mini-item"><img src="${esc(imgOf(i.product))}" alt=""><span style="flex:1">${esc(i.product.name)}<br><span class="muted small">Qty ${i.quantity}</span></span><b>${money(i.product.price * i.quantity)}</b></div>`).join('') + '<p><a href="cart.html">Edit cart</a></p>';
  }

  function renderSummary() {
    const t = totals();
    $('#sumBox').innerHTML = `
      <div class="field"><label>Coupon code</label>
        ${S.coupon ? `<p class="ok">✓ ${esc(S.coupon.code)} applied <button class="link-btn" id="rmCoupon">Remove</button></p>` : '<div style="display:flex;gap:6px"><input id="couponInput" placeholder="e.g. WELCOME10"><button class="btn btn-sm" id="applyCoupon" type="button">Apply</button></div>'}
      </div>
      <div class="sum-row"><span>Items</span><span>${money(t.subtotal)}</span></div>
      <div class="sum-row"><span>Shipping</span><span>${t.shipping ? money(t.shipping) : 'FREE'}</span></div>
      ${t.discount ? `<div class="sum-row ok"><span>Discount</span><span>-${money(t.discount)}</span></div>` : ''}
      <div class="sum-row total"><span>Order total</span><span>${money(t.total)}</span></div>
      <div class="form-error" id="orderErr" hidden></div>
      <p></p><button class="btn btn-primary btn-block" id="placeBtn" ${S.addressId && !S.placing ? '' : 'disabled'}>Place your order</button>
      ${S.addressId ? '' : '<p class="small muted">Select or add a delivery address to continue.</p>'}`;
  }

  const root = $('#checkoutRoot');
  root.addEventListener('change', (e) => {
    if (e.target.name === 'addr') { S.addressId = e.target.value; renderAddr(); renderSummary(); }
    if (e.target.name === 'pay') { S.payment = e.target.value; renderPay(); }
  });

  root.addEventListener('click', async (e) => {
    const id = e.target.id;
    if (id === 'newAddr') { S.showForm = true; renderAddr(); }
    else if (id === 'cancelAddr') { S.showForm = false; renderAddr(); }
    else if (id === 'rmCoupon') { S.coupon = null; renderSummary(); }
    else if (id === 'applyCoupon') {
      const code = $('#couponInput').value.trim();
      if (!code) return;
      try {
        const r = await api('/coupons/validate', { method: 'POST', body: { code, subtotal: S.cart.subtotal } });
        S.coupon = { code: r.code || code.toUpperCase(), discount: r.discount };
        toast('Coupon applied', 'success');
      } catch (err) {
        toast(err.message, 'error');
      }
      renderSummary();
    } else if (id === 'placeBtn') {
      S.placing = true;
      renderSummary();
      try {
        const r = await api('/orders', { method: 'POST', body: { addressId: S.addressId, paymentMethod: S.payment, couponCode: S.coupon ? S.coupon.code : undefined } });
        await CartStore.refreshBadge();
        location.href = 'orders.html?placed=' + encodeURIComponent(r.data._id);
      } catch (err) {
        S.placing = false;
        renderSummary();
        showFormError($('#orderErr'), err.message);
      }
    }
  });

  root.addEventListener('submit', async (e) => {
    if (e.target.id !== 'addrForm') return;
    e.preventDefault();
    try {
      const r = await api('/users/me/addresses', { method: 'POST', body: formToObject(e.target) });
      S.addresses.push(r.data);
      S.addressId = r.data._id;
      S.showForm = false;
      renderAddr();
      renderSummary();
    } catch (err) {
      showFormError($('#addrErr'), err.message);
    }
  });

  renderAddr(); renderPay(); renderItems(); renderSummary();
})();
