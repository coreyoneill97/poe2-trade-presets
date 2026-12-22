/* Waystone & Tablet Presets — UI */
(function () {
  'use strict';

  var DATA = window.POE2_PRESETS;
  if (!DATA) {
    console.error('POE2_PRESETS missing: load presets.js before app.js');
    return;
  }

  var STORAGE_KEY = 'poe2-trade-presets:league';
  var state = { league: DATA.league, tab: 'waystones' };
  var toastTimer = null;

  var ICON = {
    arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8"/></svg>',
    abyss: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="12" cy="12" r="8.7"/><circle cx="12" cy="12" r="5.2"/><circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none"/></svg>',
    breach: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.3c1.1 3.8 2.6 5.5 6.4 7.4-3.8 1.9-5.3 3.6-6.4 7.4-1.1-3.8-2.6-5.5-6.4-7.4 3.8-1.9 5.3-3.6 6.4-7.4Z"/><path d="M12 17.2v3.1M8.3 18.6 6.8 20.1M15.7 18.6l1.5 1.5"/></svg>',
    delirium: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 12c0-1.7 2.4-2 3.2-.4 1 2.2-.7 4.6-3 4.6-3 0-5.2-2.8-4.6-5.8.7-3.8 4.6-6.2 8.4-5.2 4.5 1.2 7 6 5.5 10.4-1.6 4.6-6.8 7.2-11.5 5.5"/></svg>',
    expedition: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.7"/><path d="m15.9 8.1-2.2 5.6-5.6 2.2 2.2-5.6 5.6-2.2Z"/><circle cx="12" cy="12" r="1.1" fill="currentColor" stroke="none"/></svg>',
    irradiated: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="3.7"/><path d="M12 2.4v2.9M12 18.7v2.9M2.4 12h2.9M18.7 12h2.9M5.2 5.2l2.1 2.1M16.7 16.7l2.1 2.1M18.8 5.2l-2.1 2.1M7.3 16.7l-2.1 2.1"/></svg>',
    overseer: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="M3.2 17.6 2.6 7.7l5.1 3.6L12 3.9l4.3 7.4 5.1-3.6-.6 9.9H3.2Z"/><path d="M4.3 20.7h15.4"/></svg>',
    ritual: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.7c2.2 2.6 3.7 4.7 3.7 7.1 0 2.2-1.6 4-3.7 4s-3.7-1.8-3.7-4c0-1.3.6-2.5 1.5-3.7.4 1 .9 1.6 1.6 2.2.2-2 .4-3.7.6-5.6Z"/><path d="M12 13.8v4.5M5 18.3h14M7.2 21.3h9.6"/></svg>',
    temple: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.7 21.2 19.3H2.8L12 2.7Z"/><path d="M8.2 10.2h7.6M5.5 14.7h13M10.4 19.3v-2.8a1.6 1.6 0 0 1 3.2 0v2.8"/></svg>'
  };

  function esc(value) {
    return String(value).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }

  function $(id) {
    return document.getElementById(id);
  }

  var select = $('league-select');
  var tabs = Array.prototype.slice.call(document.querySelectorAll('[role="tab"]'));
  var panels = {
    waystones: $('panel-waystones'),
    tablets: $('panel-tablets')
  };

  /* ---------------------------------------------------------------- league */

  function validLeague(id) {
    return DATA.leagues.some(function (l) { return l.id === id; });
  }

  function readStoredLeague() {
    try {
      var stored = window.localStorage.getItem(STORAGE_KEY);
      return stored && validLeague(stored) ? stored : null;
    } catch (err) {
      return null;
    }
  }

  function storeLeague(id) {
    try {
      window.localStorage.setItem(STORAGE_KEY, id);
    } catch (err) {
      /* Local storage can be disabled; the picker still works for this visit. */
    }
  }

  function populateLeagues() {
    DATA.leagues.forEach(function (league) {
      var option = document.createElement('option');
      option.value = league.id;
      option.textContent = league.label + ' · ' + league.tag;
      select.appendChild(option);
    });
    select.value = state.league;
  }

  function updateLeagueLabels() {
    var league = DATA.leagues.filter(function (l) { return l.id === state.league; })[0];
    $('hero-league').textContent = league ? league.label : state.league;
  }

  /* ---------------------------------------------------------- tier helpers */

  function describeTier(subject, tier) {
    return 'Open official trade search for ' + subject + ': ' + tier.name + ' (' +
      tier.priceLong + '). Requires ' + tier.summary.join(', ') + '.';
  }

  function tierAnchor(presetId, tier, ariaLabel) {
    var url = DATA.tradeUrl(state.league, tier.query);
    return '' +
      '<a class="tier tier--' + esc(tier.band) + '" href="' + esc(url) + '" target="_blank" rel="noopener noreferrer" data-preset="' +
        esc(presetId) + '" aria-label="' + esc(ariaLabel) + '">' +
        '<span class="tier-body">' +
          '<span class="tier-head">' +
            '<span class="tier-name">' + esc(tier.name) + '</span>' +
            '<span class="tier-focus">' + esc(tier.focus) + '</span>' +
            '<span class="tier-price">' + esc(tier.priceLabel) + '</span>' +
          '</span>' +
          '<span class="tier-mods">' + esc(tier.summary.join(' · ')) + '</span>' +
        '</span>' +
        '<span class="tier-arrow" aria-hidden="true">' + ICON.arrow + '</span>' +
      '</a>';
  }

  /* ------------------------------------------------------------- waystones */

  function renderWaystones() {
    panels.waystones.innerHTML = DATA.waystones.map(function (ws) {
      var chips = ws.base.map(function (item) {
        return '<span class="base-chip">' + esc(item) + '</span>';
      }).join('');
      var tiers = ws.tiers.map(function (tier) {
        return tierAnchor('waystone-' + tier.band, tier, describeTier(ws.name + ', Tier 15, rare, 0 revives', tier));
      }).join('');

      return '' +
        '<article class="waystone-card" aria-labelledby="waystone-' + esc(ws.id) + '">' +
          '<div class="waystone-main">' +
            '<p class="kicker">' + esc(ws.kicker) + '</p>' +
            '<h2 id="waystone-' + esc(ws.id) + '">' + esc(ws.title) + '</h2>' +
            '<p>' + esc(ws.description) + '</p>' +
            '<div class="base-recipe" aria-label="Included in every option">' +
              '<span class="base-label">Every option</span>' + chips +
            '</div>' +
            '<p class="tip"><strong>Why these filters</strong>' + esc(ws.tip) + '</p>' +
          '</div>' +
          '<div class="waystone-options">' +
            '<div class="options-head">' +
              '<span class="recipe-title">Choose your roll</span>' +
              '<span class="options-note">Cheapest first</span>' +
            '</div>' +
            '<div class="tier-list">' + tiers + '</div>' +
            '<p class="micro">Links open the official trade site in a new tab.</p>' +
          '</div>' +
        '</article>';
    }).join('');
  }

  /* --------------------------------------------------------------- tablets */

  function renderTablets() {
    var cards = DATA.tablets.map(function (tablet) {
      var icon = ICON[tablet.icon] || ICON.irradiated;
      var tiers = DATA.bandOrder.map(function (bandId) {
        var tier = tablet.tiers[bandId];
        return tierAnchor(tablet.id + '-' + tier.band, tier, describeTier(tablet.name, tier));
      }).join('');

      return '' +
        '<article class="tablet-card" style="--accent:' + esc(tablet.accent) + '" aria-labelledby="tablet-' + esc(tablet.id) + '">' +
          '<header class="tablet-head">' +
            '<span class="tablet-icon" aria-hidden="true">' + icon + '</span>' +
            '<div class="tablet-title">' +
              '<h3 id="tablet-' + esc(tablet.id) + '">' + esc(tablet.name) + '</h3>' +
              '<p>' + esc(tablet.baseEffect) + '</p>' +
            '</div>' +
          '</header>' +
          '<p class="tablet-blurb">' + esc(tablet.blurb) + '</p>' +
          '<div class="tier-list">' + tiers + '</div>' +
        '</article>';
    }).join('');

    panels.tablets.innerHTML = '<h2 class="visually-hidden">Tablet presets</h2><div class="tablet-grid">' + cards + '</div>';
  }

  function countWaystones() {
    return DATA.waystones.reduce(function (sum, ws) { return sum + ws.tiers.length; }, 0);
  }

  function renderPresets() {
    renderWaystones();
    renderTablets();
    document.querySelectorAll('[data-count="waystones"]').forEach(function (el) {
      el.textContent = String(countWaystones());
    });
    document.querySelectorAll('[data-count="tablets"]').forEach(function (el) {
      el.textContent = String(DATA.tablets.length * DATA.bandOrder.length);
    });
  }

  /* ------------------------------------------------------------------ tabs */

  function setActiveTab(name, options) {
    var opts = options || {};
    if (name !== 'waystones' && name !== 'tablets') name = 'waystones';
    state.tab = name;

    tabs.forEach(function (tab) {
      var active = tab.dataset.tab === name;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', active ? 'true' : 'false');
      tab.tabIndex = active ? 0 : -1;
      if (opts.focus && active) tab.focus();
    });

    Object.keys(panels).forEach(function (key) {
      panels[key].hidden = key !== name;
    });

    if (opts.updateHash) {
      try {
        window.history.replaceState(null, '', '#' + name);
      } catch (err) {
        window.location.hash = name;
      }
    }
  }

  function tabFromHash() {
    return window.location.hash === '#tablets' ? 'tablets' : 'waystones';
  }

  /* ----------------------------------------------------------------- toast */

  function showToast(message) {
    var toast = $('toast');
    toast.textContent = message;
    toast.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toast.classList.remove('is-visible');
    }, 2600);
  }

  /* ------------------------------------------------------------------ init */

  function init() {
    state.league = readStoredLeague() || DATA.league;
    populateLeagues();
    updateLeagueLabels();
    renderPresets();
    setActiveTab(tabFromHash());

    if ($('last-reviewed') && DATA.updated) {
      $('last-reviewed').textContent = DATA.updated;
    }

    select.addEventListener('change', function () {
      var next = select.value;
      if (!validLeague(next)) return;
      state.league = next;
      storeLeague(next);
      updateLeagueLabels();
      renderPresets();
      var league = DATA.leagues.filter(function (l) { return l.id === next; })[0];
      showToast('All links now point to ' + (league ? league.label : next) + '.');
    });

    tabs.forEach(function (tab, index) {
      tab.addEventListener('click', function () {
        setActiveTab(tab.dataset.tab, { updateHash: true });
      });

      tab.addEventListener('keydown', function (event) {
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight' && event.key !== 'Home' && event.key !== 'End') return;
        event.preventDefault();
        var target;
        if (event.key === 'ArrowLeft') target = tabs[(index - 1 + tabs.length) % tabs.length];
        else if (event.key === 'ArrowRight') target = tabs[(index + 1) % tabs.length];
        else if (event.key === 'Home') target = tabs[0];
        else target = tabs[tabs.length - 1];
        setActiveTab(target.dataset.tab, { updateHash: true, focus: true });
      });
    });

    window.addEventListener('hashchange', function () {
      setActiveTab(tabFromHash());
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
