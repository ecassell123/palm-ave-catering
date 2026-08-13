'use strict';

/* catalog.js is loaded before this file — provides TAX_RATE, BOARDS, JAMS,
   CHOCOLATES, PICKLE_OPTIONS, ADDONS, WINES */

/* ── Cart ────────────────────────────────────────────────────── */
var cart = [];

function loadCart() {
  try {
    var saved = localStorage.getItem('palmAveCart');
    if (saved) cart = JSON.parse(saved);
  } catch(e) { cart = []; }
}

function saveCart() {
  try { localStorage.setItem('palmAveCart', JSON.stringify(cart)); } catch(e) {}
}

function clearCart() {
  cart = [];
  try { localStorage.removeItem('palmAveCart'); } catch(e) {}
}

/* ── Helpers ─────────────────────────────────────────────────── */
function fmt(n) { return '$' + n.toFixed(2); }

function getSubtotal() {
  return cart.reduce(function(s, i) { return s + i.totalPrice; }, 0);
}

/* ── Render cart items ───────────────────────────────────────── */
function renderCart() {
  var cartItemsEl    = document.getElementById('cartItems');
  var cartEmptyEl    = document.getElementById('cartEmptyState');
  var subtotalEl     = document.getElementById('cartSubtotal');
  var taxEl          = document.getElementById('cartTax');
  var totalEl        = document.getElementById('cartTotal');
  var totalsBlock    = document.getElementById('cartTotalsBlock');
  var addAnotherBtn  = document.getElementById('addAnotherBtn');
  var placeOrderBtn  = document.getElementById('placeOrderBtn');
  var placeOrderMob  = document.getElementById('placeOrderBtnMobile');

  var subtotal   = getSubtotal();
  var tax        = Math.round(subtotal * TAX_RATE * 100) / 100;
  var grandTotal = subtotal + tax;

  /* Empty state */
  var isEmpty = cart.length === 0;
  if (cartEmptyEl) cartEmptyEl.hidden = !isEmpty;
  if (addAnotherBtn) addAnotherBtn.hidden = isEmpty;
  if (totalsBlock) totalsBlock.hidden = isEmpty;
  if (placeOrderBtn) placeOrderBtn.disabled = isEmpty;
  if (placeOrderMob) placeOrderMob.disabled = isEmpty;

  if (cartItemsEl) {
    if (isEmpty) {
      cartItemsEl.innerHTML = '';
    } else {
      cartItemsEl.innerHTML = cart.map(function(item) {
        var board = BOARDS[item.boardId];
        var c = item.customizations;
        var details = [];

        details.push('Meats: ' + (board.meats[c.meatOption] || board.meats.standard));

        if (c.jams && c.jams.length) {
          var jamNames = c.jams.map(function(id) {
            var j = JAMS.find(function(x) { return x.id === id; });
            return j ? j.label : id;
          });
          details.push((board.jamCount > 1 ? 'Jams' : 'Jam') + ': ' + jamNames.join(' & '));
        }

        if (c.chocolate) {
          var ch = CHOCOLATES.find(function(x) { return x.id === c.chocolate; });
          if (ch) details.push(ch.label);
        }

        if (c.pickleOlive) {
          var po = PICKLE_OPTIONS.find(function(x) { return x.id === c.pickleOlive; });
          if (po) details.push(po.label);
        }

        if (board.includesHoney) {
          details.push('Honey (included)');
        }

        if (c.addons) {
          c.addons.forEach(function(id) {
            if (id === 'honey') { details.push('Honey Jar (+$4.00)'); return; }
            var a = ADDONS.find(function(x) { return x.id === id; });
            if (a) details.push(a.label + ' (+' + fmt(a.price) + ')');
          });
        }

        if (c.wineId) {
          var wine = WINES.find(function(x) { return x.id === c.wineId; });
          if (wine) details.push('Wine: ' + wine.name + ' (+' + fmt(wine.price) + ')');
        }

        return '<div class="cart-row" data-item-id="' + item.id + '">' +
          '<div class="cart-row-top">' +
          '<div>' +
          '<span class="cart-row-name">' + item.boardName + '</span>' +
          '<div class="cart-row-details">' +
          details.map(function(d) { return '<span class="cart-detail-chip">' + d + '</span>'; }).join('') +
          '</div>' +
          '</div>' +
          '<div class="cart-row-right">' +
          '<span class="cart-row-price">' + fmt(item.totalPrice) + '</span>' +
          '<button class="cart-remove-btn" data-remove-id="' + item.id + '" aria-label="Remove this board" type="button">' +
          '<i class="bi bi-x" aria-hidden="true"></i></button>' +
          '</div>' +
          '</div>' +
          '</div>';
      }).join('');

      /* Remove buttons */
      cartItemsEl.querySelectorAll('.cart-remove-btn').forEach(function(btn) {
        btn.addEventListener('click', function() {
          var id = parseInt(this.dataset.removeId, 10);
          cart = cart.filter(function(i) { return i.id !== id; });
          saveCart();
          renderCart();
        });
      });
    }
  }

  if (subtotalEl) subtotalEl.textContent = fmt(subtotal);
  if (taxEl) taxEl.textContent = fmt(tax);
  if (totalEl) totalEl.textContent = fmt(grandTotal);
}

/* ── Build order details string for Web3Forms ────────────────── */
function buildOrderDetails() {
  var subtotal   = getSubtotal();
  var tax        = Math.round(subtotal * TAX_RATE * 100) / 100;
  var grandTotal = subtotal + tax;

  var lines = cart.map(function(item) {
    var board = BOARDS[item.boardId];
    var c = item.customizations;
    var parts = [item.boardName + ' = ' + fmt(item.totalPrice)];
    parts.push('Meats: ' + (board.meats[c.meatOption] || board.meats.standard));
    if (c.jams && c.jams.length) parts.push('Jams: ' + c.jams.join(', '));
    if (c.chocolate) parts.push('Chocolate: ' + c.chocolate);
    if (c.pickleOlive) parts.push('Pickles/Olives: ' + c.pickleOlive);
    if (c.addons) {
      c.addons.forEach(function(id) {
        var a = ADDONS.find(function(x) { return x.id === id; });
        if (a) parts.push(a.label);
      });
    }
    if (c.wineId) {
      var wine = WINES.find(function(x) { return x.id === c.wineId; });
      if (wine) parts.push('Wine: ' + wine.name);
    }
    return parts.join(' | ');
  });

  lines.push('Subtotal: ' + fmt(subtotal) + ' | Tax (6.5%): ' + fmt(tax) + ' | Total: ' + fmt(grandTotal));
  return lines.join('\n');
}

/* ── Pickup date / time helpers ──────────────────────────────── */
function populatePickupTimes() {
  var sel = document.getElementById('pickupTime');
  if (!sel) return;
  for (var h = 10; h <= 17; h++) {
    for (var m = 0; m < 60; m += 30) {
      if (h === 17 && m > 0) break;
      var suffix = h < 12 ? 'AM' : 'PM';
      var dh = h <= 12 ? h : h - 12;
      var opt = document.createElement('option');
      opt.value = dh + ':' + (m === 0 ? '00' : '30') + ' ' + suffix;
      opt.textContent = opt.value;
      sel.appendChild(opt);
    }
  }
}

function setMinPickupDate() {
  var inp = document.getElementById('pickupDate');
  if (!inp) return;
  var t = new Date(); t.setDate(t.getDate() + 1);
  inp.min = t.toISOString().split('T')[0];
  var max = new Date(); max.setDate(max.getDate() + 90);
  inp.max = max.toISOString().split('T')[0];
}

/* ── Form submit handler ─────────────────────────────────────── */
function handleSubmit(placeBtn) {
  var form = document.getElementById('checkoutForm');
  if (!form) return;

  if (!form.checkValidity()) {
    form.classList.add('was-validated');
    var first = form.querySelector(':invalid');
    if (first) { first.scrollIntoView({ behavior: 'smooth', block: 'center' }); first.focus({ preventScroll: true }); }
    return;
  }

  if (cart.length === 0) {
    alert('Your cart is empty. Please add a board before placing your order.');
    return;
  }

  /* Populate hidden order details field */
  var details = document.getElementById('hiddenOrderDetails');
  if (details) details.value = buildOrderDetails();

  /* Disable both Place Order buttons while submitting */
  var allBtns = document.querySelectorAll('#placeOrderBtn, #placeOrderBtnMobile');
  allBtns.forEach(function(b) {
    b.disabled = true;
    b.innerHTML = '<span class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>Placing Order…';
  });

  fetch('https://api.web3forms.com/submit', { method: 'POST', body: new FormData(form) })
    .then(function(r) { return r.json(); })
    .then(function(data) {
      if (!data.success) throw new Error('submission failed');
      clearCart();

      // Personalize the success screen with the customer's first name
      var fullName = (document.getElementById('customerName')?.value || '').trim();
      var firstName = fullName.split(' ')[0] || 'friend';
      var titleEl = document.getElementById('successTitle');
      var corrinaEl = document.getElementById('successCorrina');
      if (titleEl) titleEl.textContent = 'Thank you, ' + firstName + '!';
      if (corrinaEl) corrinaEl.textContent = 'Corrina is working on curating the perfect board for you, ' + firstName + '. We can’t wait for you to enjoy it!';

      var sec = document.getElementById('checkoutSection');
      var succ = document.getElementById('orderSuccessSection');
      if (sec) sec.hidden = true;
      if (succ) { succ.hidden = false; succ.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    })
    .catch(function() {
      allBtns.forEach(function(b) {
        b.disabled = false;
        b.innerHTML = '<i class="bi bi-check-circle me-2"></i>Place Order';
      });
      var errEl = document.getElementById('submitError');
      if (errEl) errEl.hidden = false;
    });
}

/* ── Init ────────────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', function() {
  loadCart();
  renderCart();
  populatePickupTimes();
  setMinPickupDate();

  /* Nav scroll shadow */
  var nav = document.getElementById('shopNav');
  window.addEventListener('scroll', function() {
    if (nav) nav.classList.toggle('scrolled', window.scrollY > 40);
  }, { passive: true });

  /* Add Another Board */
  var addAnotherBtn = document.getElementById('addAnotherBtn');
  if (addAnotherBtn) {
    addAnotherBtn.addEventListener('click', function() {
      window.location.href = 'charcuterie.html';
    });
  }

  /* Place Order — desktop button (outside form, linked via form= attribute) */
  var form = document.getElementById('checkoutForm');
  if (form) {
    form.addEventListener('submit', function(e) {
      e.preventDefault();
      handleSubmit(document.getElementById('placeOrderBtn'));
    });
  }

  /* Place Order — mobile button (inside form, standard submit) */
  var mobBtn = document.getElementById('placeOrderBtnMobile');
  if (mobBtn) {
    mobBtn.addEventListener('click', function(e) {
      e.preventDefault();
      handleSubmit(mobBtn);
    });
  }
});
