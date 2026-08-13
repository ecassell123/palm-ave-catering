'use strict';

/* catalog.js is loaded before this file — provides TAX_RATE, BOARDS, JAMS,
   CHOCOLATES, PICKLE_OPTIONS, ADDONS, WINES */

/* ── Cart (persisted in localStorage) ───────────────────────── */
var cart = [];
var cartItemCounter = 0;

function loadCart() {
  try {
    var saved = localStorage.getItem('palmAveCart');
    if (saved) {
      cart = JSON.parse(saved);
      if (cart.length > 0) {
        cartItemCounter = cart.reduce(function(max, item) {
          return Math.max(max, item.id);
        }, 0);
      }
    }
  } catch(e) { cart = []; }
}

function saveCart() {
  try { localStorage.setItem('palmAveCart', JSON.stringify(cart)); } catch(e) {}
}

function updateCartBadge() {
  var badgeEl = document.getElementById('cartBadge');
  if (badgeEl) badgeEl.textContent = cart.length;
}

/* ── Helpers ─────────────────────────────────────────────────── */
function fmt(n) { return '$' + n.toFixed(2); }
function getBoard() { return currentConfig.boardId ? BOARDS[currentConfig.boardId] : null; }

function getAddonsPrice() {
  var total = 0;
  currentConfig.addons.forEach(function(id) {
    var a = ADDONS.find(function(x) { return x.id === id; });
    if (a) total += a.price;
  });
  if (currentConfig.wineId) {
    var w = WINES.find(function(x) { return x.id === currentConfig.wineId; });
    if (w) total += w.price;
  }
  return total;
}

function getItemTotal() {
  var b = getBoard();
  return b ? b.price + getAddonsPrice() : 0;
}

/* ── Current configurator state ──────────────────────────────── */
var currentConfig = {
  boardId: null, meatOption: 'standard', jams: [],
  chocolate: null, pickleOlive: null, addons: [], wineId: null
};

/* ── Board selection ─────────────────────────────────────────── */
function selectBoard(boardId) {
  currentConfig = {
    boardId: boardId, meatOption: 'standard', jams: [],
    chocolate: null, pickleOlive: null, addons: [], wineId: null
  };

  document.querySelectorAll('.size-card').forEach(function(c) {
    c.classList.toggle('size-card--selected', c.dataset.boardId === boardId);
    c.setAttribute('aria-pressed', c.dataset.boardId === boardId ? 'true' : 'false');
  });

  ['stepCustomize', 'stepAddons', 'configAtcCol'].forEach(function(id) {
    document.getElementById(id).hidden = false;
  });

  rebuildJamPills();
  rebuildHoneyOption();
  rebuildExtras();
  buildWineList();
  resetFormFields();
  updateSummary();

  setTimeout(function() {
    document.getElementById('stepCustomize').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, 80);
}

/* ── Jam pills (radio for SM/MD, checkboxes for LG) ─────────── */
function rebuildJamPills() {
  var board = getBoard();
  if (!board) return;
  var container = document.getElementById('jamPills');
  var label = document.getElementById('jamCountLabel');
  if (!container) return;

  var multi = board.jamCount > 1;
  if (label) label.textContent = multi ? '(Choose up to 2)' : '(Choose 1)';

  container.innerHTML = JAMS.map(function(jam) {
    var type = multi ? 'checkbox' : 'radio';
    var name = multi ? 'jam_cb' : 'jam';
    return '<input type="' + type + '" class="option-input jam-input" id="jam_' + jam.id +
           '" name="' + name + '" value="' + jam.id + '" />' +
           '<label class="option-pill" for="jam_' + jam.id + '">' + jam.label + '</label>';
  }).join('');

  container.querySelectorAll('.jam-input').forEach(function(input) {
    input.addEventListener('change', function() {
      var board = getBoard();
      if (input.type === 'radio') {
        currentConfig.jams = [input.value];
      } else {
        var checked = Array.from(container.querySelectorAll('input:checked')).map(function(i) { return i.value; });
        if (checked.length > board.jamCount) { input.checked = false; return; }
        currentConfig.jams = checked;
      }
      clearError();
      updateSummary();
    });
  });
}

/* ── Honey (add-on for small, badge for med/lg) ─────────────── */
function rebuildHoneyOption() {
  var board = getBoard();
  var el = document.getElementById('optHoney');
  if (!el || !board) return;

  if (board.includesHoney) {
    el.innerHTML = '<span class="config-included-tag"><i class="bi bi-check-circle-fill me-1"></i>Honey included with this board</span>';
  } else {
    el.innerHTML =
      '<label class="addon-card" for="addon_honey">' +
      '<input type="checkbox" class="addon-card-input" id="addon_honey" value="honey" />' +
      '<span class="addon-card-body">' +
      '<span class="addon-card-name">Add Honey Drizzle Jar</span>' +
      '<span class="addon-card-desc">Local wildflower honey alongside your board</span>' +
      '</span>' +
      '<span class="addon-card-price">+$4.00</span>' +
      '</label>';

    document.getElementById('addon_honey').addEventListener('change', function() {
      if (this.checked) {
        if (!currentConfig.addons.includes('honey')) currentConfig.addons.push('honey');
      } else {
        currentConfig.addons = currentConfig.addons.filter(function(a) { return a !== 'honey'; });
      }
      updateSummary();
    });
  }
}

/* ── Extras (non-honey add-ons) ──────────────────────────────── */
function rebuildExtras() {
  var container = document.getElementById('extrasContainer');
  if (!container) return;

  container.innerHTML = ADDONS.filter(function(a) { return !a.smallOnly; }).map(function(a) {
    return '<label class="addon-card" for="addon_' + a.id + '">' +
      '<input type="checkbox" class="addon-card-input" id="addon_' + a.id + '" value="' + a.id + '" />' +
      '<span class="addon-card-body">' +
      '<span class="addon-card-name">' + a.label + '</span>' +
      '<span class="addon-card-desc">' + a.desc + '</span>' +
      '</span>' +
      '<span class="addon-card-price">+' + fmt(a.price) + '</span>' +
      '</label>';
  }).join('');

  container.querySelectorAll('.addon-card-input').forEach(function(cb) {
    cb.addEventListener('change', function() {
      var id = this.value;
      if (this.checked) {
        if (!currentConfig.addons.includes(id)) currentConfig.addons.push(id);
      } else {
        currentConfig.addons = currentConfig.addons.filter(function(a) { return a !== id; });
      }
      updateSummary();
    });
  });
}

/* ── Wine list ───────────────────────────────────────────────── */
function buildWineList() {
  var container = document.getElementById('wineList');
  if (!container) return;

  function render(filter) {
    var list = filter === 'all' ? WINES : WINES.filter(function(w) { return w.type === filter; });
    container.innerHTML = list.map(function(w) {
      var typeLabel = { red: 'Red', white: 'White', rose: 'Rosé' }[w.type] || '';
      return '<label class="wine-row" for="wine_' + w.id + '">' +
        '<input type="radio" class="wine-radio" name="wine" id="wine_' + w.id + '" value="' + w.id + '"' +
        (currentConfig.wineId === w.id ? ' checked' : '') + ' />' +
        '<span class="wine-row-type wine-type--' + w.type + '">' + typeLabel + '</span>' +
        '<span class="wine-row-info">' +
        '<span class="wine-row-name">' + w.name + '</span>' +
        (w.region ? '<span class="wine-row-region">' + w.region + '</span>' : '') +
        '</span>' +
        '<span class="wine-row-price">' + fmt(w.price) + '</span>' +
        '</label>';
    }).join('');

    container.querySelectorAll('.wine-radio').forEach(function(r) {
      r.addEventListener('change', function() {
        currentConfig.wineId = this.value;
        var noWine = document.getElementById('wineNone');
        if (noWine) noWine.checked = false;
        updateSummary();
      });
    });
  }

  render('all');

  document.querySelectorAll('.wine-tab').forEach(function(tab) {
    tab.addEventListener('click', function() {
      document.querySelectorAll('.wine-tab').forEach(function(t) { t.classList.remove('active'); });
      this.classList.add('active');
      render(this.dataset.filter);
    });
  });
}

/* Reset visible form controls when a new board is selected */
function resetFormFields() {
  ['meat-standard', 'choc-pretzels', 'choc-nuts', 'po-pickles', 'po-olives', 'po-dried-fruit', 'po-neither'].forEach(function(id) {
    var el = document.getElementById(id);
    if (el) el.checked = id === 'meat-standard';
  });
  var noWine = document.getElementById('wineNone');
  if (noWine) noWine.checked = true;
}

/* ── Summary panel ───────────────────────────────────────────── */
function updateSummary() {
  var board = getBoard();
  var emptyEl = document.getElementById('summaryEmpty');
  var contentEl = document.getElementById('summaryContent');
  var totalRowEl = document.getElementById('summaryTotalRow');
  var totalEl = document.getElementById('summaryItemTotal');
  var atcPriceEl = document.querySelector('.atc-price');

  if (!board) {
    if (emptyEl) emptyEl.hidden = false;
    if (contentEl) contentEl.hidden = true;
    if (totalRowEl) totalRowEl.hidden = true;
    return;
  }

  if (emptyEl) emptyEl.hidden = true;
  if (contentEl) contentEl.hidden = false;
  if (totalRowEl) totalRowEl.hidden = false;

  var rows = [];

  rows.push({ label: board.fullName, value: fmt(board.price), main: true });
  rows.push({ label: 'Meats', value: board.meats[currentConfig.meatOption] || board.meats.standard });

  var jamLabel = currentConfig.jams.length
    ? currentConfig.jams.map(function(id) { var j = JAMS.find(function(x) { return x.id === id; }); return j ? j.label : id; }).join(' & ')
    : null;
  rows.push({ label: board.jamCount > 1 ? 'Jams' : 'Jam', value: jamLabel || '—', pending: !jamLabel });

  var chocObj = currentConfig.chocolate && CHOCOLATES.find(function(c) { return c.id === currentConfig.chocolate; });
  rows.push({ label: 'Chocolate', value: chocObj ? chocObj.label : '—', pending: !chocObj });

  var poObj = currentConfig.pickleOlive && PICKLE_OPTIONS.find(function(p) { return p.id === currentConfig.pickleOlive; });
  rows.push({ label: 'Accoutrements', value: poObj ? poObj.label : '—', pending: !poObj });

  if (board.includesHoney) {
    rows.push({ label: 'Honey', value: 'Included' });
  } else if (currentConfig.addons.includes('honey')) {
    rows.push({ label: 'Honey Jar', value: '+$4.00', addon: true });
  }

  currentConfig.addons.filter(function(id) { return id !== 'honey'; }).forEach(function(id) {
    var a = ADDONS.find(function(x) { return x.id === id; });
    if (a) rows.push({ label: a.label, value: '+' + fmt(a.price), addon: true });
  });

  if (currentConfig.wineId) {
    var wine = WINES.find(function(w) { return w.id === currentConfig.wineId; });
    if (wine) rows.push({ label: wine.name, value: '+' + fmt(wine.price), addon: true });
  }

  if (contentEl) {
    contentEl.innerHTML = rows.map(function(r) {
      var cls = 'summary-row' +
        (r.main ? ' summary-row--main' : '') +
        (r.pending ? ' summary-row--pending' : '') +
        (r.addon ? ' summary-row--addon' : '');
      return '<div class="' + cls + '"><span>' + r.label + '</span><span>' + r.value + '</span></div>';
    }).join('');
  }

  var itemTotal = getItemTotal();
  if (totalEl) totalEl.textContent = fmt(itemTotal);
  if (atcPriceEl) atcPriceEl.textContent = fmt(itemTotal);
}

/* ── Validation ──────────────────────────────────────────────── */
function validate() {
  var board = getBoard();
  if (!board) return 'Please select a board size first.';
  if (currentConfig.jams.length < 1) return 'Please select at least one jam.';
  if (!currentConfig.chocolate) return 'Please choose a chocolate option.';
  if (!currentConfig.pickleOlive) return 'Please choose a pickles or olives option.';
  return null;
}

function showError(msg) {
  var el = document.getElementById('configError');
  if (!el) return;
  var textEl = el.querySelector('.config-error-text');
  if (textEl) textEl.textContent = msg;
  el.hidden = false;
  el.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function clearError() {
  var el = document.getElementById('configError');
  if (el) el.hidden = true;
}

/* ── Add to order → save cart → go to checkout ───────────────── */
function addToCart() {
  var err = validate();
  if (err) { showError(err); return; }
  clearError();

  var board = getBoard();
  var item = {
    id: ++cartItemCounter,
    boardId: currentConfig.boardId,
    boardName: board.fullName,
    basePrice: board.price,
    customizations: JSON.parse(JSON.stringify(currentConfig)),
    addonsPrice: getAddonsPrice(),
    totalPrice: getItemTotal()
  };

  cart.push(item);
  saveCart();

  var btn = document.getElementById('addToCartBtn');
  if (btn) {
    btn.innerHTML = '<i class="bi bi-check-circle me-2"></i>Added! Taking you to checkout…';
    btn.disabled = true;
  }

  setTimeout(function() {
    window.location.href = 'checkout.html';
  }, 500);
}

function resetConfigurator() {
  currentConfig = { boardId: null, meatOption: 'standard', jams: [], chocolate: null, pickleOlive: null, addons: [], wineId: null };

  document.querySelectorAll('.size-card').forEach(function(c) {
    c.classList.remove('size-card--selected');
    c.setAttribute('aria-pressed', 'false');
  });

  ['stepCustomize', 'stepAddons', 'configAtcCol'].forEach(function(id) {
    document.getElementById(id).hidden = true;
  });

  var emptyEl = document.getElementById('summaryEmpty');
  var contentEl = document.getElementById('summaryContent');
  var totalRowEl = document.getElementById('summaryTotalRow');
  if (emptyEl) emptyEl.hidden = false;
  if (contentEl) contentEl.hidden = true;
  if (totalRowEl) totalRowEl.hidden = true;

  var atcPriceEl = document.querySelector('.atc-price');
  if (atcPriceEl) atcPriceEl.textContent = '$0.00';

  clearError();
}

/* ── Init ────────────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', function() {
  loadCart();
  updateCartBadge();

  var nav = document.getElementById('shopNav');
  window.addEventListener('scroll', function() {
    if (nav) nav.classList.toggle('scrolled', window.scrollY > 40);
  }, { passive: true });

  /* Board size cards */
  document.querySelectorAll('.size-card').forEach(function(card) {
    card.addEventListener('click', function() { selectBoard(this.dataset.boardId); });
    card.addEventListener('keydown', function(e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); selectBoard(this.dataset.boardId); }
    });
  });

  /* Static radio fields (meat, chocolate, pickle/olive) */
  document.addEventListener('change', function(e) {
    var name = e.target.name;
    if (name === 'meat') { currentConfig.meatOption = e.target.value; updateSummary(); }
    else if (name === 'chocolate') { currentConfig.chocolate = e.target.value; clearError(); updateSummary(); }
    else if (name === 'pickle_olive') { currentConfig.pickleOlive = e.target.value; clearError(); updateSummary(); }
  });

  /* "No wine" radio */
  var noWine = document.getElementById('wineNone');
  if (noWine) {
    noWine.addEventListener('change', function() {
      currentConfig.wineId = null;
      document.querySelectorAll('.wine-radio').forEach(function(r) { r.checked = false; });
      updateSummary();
    });
  }

  /* Add to order button */
  var atcBtn = document.getElementById('addToCartBtn');
  if (atcBtn) atcBtn.addEventListener('click', addToCart);
});
