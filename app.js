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
    arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8"/></svg>',

    waystone: '<svg viewBox="0 0 64 64" fill="none" stroke="#0a0b0d" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">' +
      '<path d="M32 5 54 17v28L32 59 10 45V17L32 5Z" fill="currentColor"/>' +
      '<path d="M10 45 32 33l22 12-22 14-22-14Z" fill="#7f8691"/>' +
      '<path d="M10 17 32 29v4L10 45V17Z" fill="#ffffff" fill-opacity=".24" stroke="none"/>' +
      '<path d="M32 17 43 23v12l-11 6-11-6V23l11-6Z" fill="#24282f"/>' +
      '<path d="M32 23 37 26v6l-5 3-5-3v-6l5-3Z" fill="#f4f6f8" stroke="none"/>' +
      '</svg>',

    abyss: '<svg viewBox="0 0 64 64" fill="none" stroke="#0a0b0d" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">' +
      '<ellipse cx="32" cy="38" rx="25" ry="16" fill="#7f8691"/>' +
      '<ellipse cx="32" cy="35" rx="18" ry="11.5" fill="#2a2e35"/>' +
      '<ellipse cx="32" cy="34" rx="11" ry="7" fill="#0c0d0f" stroke="none"/>' +
      '<path d="M14 31c3-9 10-14 18-14s15 5 18 14" stroke="currentColor" stroke-width="5"/>' +
      '<path d="M20 26c2-3 5-5 9-6" stroke="#ffffff" stroke-width="3" stroke-opacity=".85"/>' +
      '<path d="M18 48c4 2.5 9 4 14 4s10-1.5 14-4" stroke="#ffffff" stroke-width="3" stroke-opacity=".35"/>' +
      '</svg>',

    breach: '<svg viewBox="0 0 64 64" fill="none" stroke="#0a0b0d" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">' +
      '<path d="M32 4c3 8 8 12 14 16-4 1-7 3-8.5 6 2.5 3 3.5 7 3 11 4.5-3 7.5-7 9.5-13 7 7 8 18 2 26-5.5 7.5-15 10.5-24 8.5C18.5 56.5 11 49 10.5 39c-.4-7 2.5-12.5 8-16.5 1 5 3 8.5 6.5 11-1.5-10-1-19 7-29.5Z" fill="currentColor"/>' +
      '<path d="M32 25c4.5 5.5 6.5 10 6 14.5-.4 4-2.6 6.7-6.3 8.5-3.4-1.8-5.4-4.5-5.7-8.2-.4-4.5 1.9-9 6-14.8Z" fill="#ffffff" stroke="none"/>' +
      '<path d="M21 42c1.5 4 4 6.8 7.5 8.2" stroke="#0a0b0d" stroke-width="2.6" stroke-opacity=".35"/>' +
      '</svg>',

    delirium: '<svg viewBox="0 0 64 64" fill="none" stroke-linecap="round" aria-hidden="true">' +
      '<path d="M32 9c13 0 23 10 23 22 0 12-9 22-21 22-11 0-19-8-19-18 0-9 7-16 15-16 7 0 13 5 13 12 0 6-4 10-10 10-4 0-7-3-7-7 0-3 2-6 6-7" stroke="#0a0b0d" stroke-width="12"/>' +
      '<path d="M32 9c13 0 23 10 23 22 0 12-9 22-21 22-11 0-19-8-19-18 0-9 7-16 15-16 7 0 13 5 13 12 0 6-4 10-10 10-4 0-7-3-7-7 0-3 2-6 6-7" stroke="currentColor" stroke-width="5.5"/>' +
      '<circle cx="32" cy="34" r="2.6" fill="#ffffff" stroke="none"/>' +
      '</svg>',

    expedition: '<svg viewBox="0 0 64 64" fill="none" stroke="#0a0b0d" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">' +
      '<circle cx="32" cy="32" r="25" fill="currentColor"/>' +
      '<circle cx="32" cy="32" r="17" fill="#262a31"/>' +
      '<path d="M32 12 39 27l-7 4-7-4 7-15Z" fill="#ffffff"/>' +
      '<path d="M32 52 25 37l7-4 7 4-7 15Z" fill="#7f8691"/>' +
      '<circle cx="32" cy="32" r="3.6" fill="#0a0b0d" stroke="none"/>' +
      '<path d="M14 18c3-4 7-7 12-8" stroke="#ffffff" stroke-width="3.2" stroke-opacity=".85"/>' +
      '</svg>',

    irradiated: '<svg viewBox="0 0 64 64" fill="none" stroke-linecap="round" aria-hidden="true">' +
      '<path d="M32 5v9M32 50v9M5 32h9M50 32h9M13 13l6.4 6.4M44.6 44.6 51 51M51 13l-6.4 6.4M19.4 44.6 13 51" stroke="#0a0b0d" stroke-width="11"/>' +
      '<path d="M32 5v9M32 50v9M5 32h9M50 32h9M13 13l6.4 6.4M44.6 44.6 51 51M51 13l-6.4 6.4M19.4 44.6 13 51" stroke="currentColor" stroke-width="5.5"/>' +
      '<circle cx="32" cy="32" r="13.5" fill="currentColor" stroke="#0a0b0d" stroke-width="3.4"/>' +
      '<circle cx="27" cy="27" r="4" fill="#ffffff" stroke="none" opacity=".85"/>' +
      '</svg>',

    overseer: '<svg viewBox="0 0 64 64" fill="none" stroke="#0a0b0d" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">' +
      '<path d="M8 47 5 17l14 11L32 7l13 21 14-11-3 30H8Z" fill="currentColor"/>' +
      '<path d="M9 40h46v9H9z" fill="#7f8691"/>' +
      '<circle cx="32" cy="26" r="3.8" fill="#24282f" stroke="none"/>' +
      '<circle cx="18" cy="34" r="3" fill="#24282f" stroke="none"/>' +
      '<circle cx="46" cy="34" r="3" fill="#24282f" stroke="none"/>' +
      '<path d="M12 23l7 5" stroke="#ffffff" stroke-width="3" stroke-opacity=".8"/>' +
      '</svg>',

    ritual: '<svg viewBox="0 0 64 64" fill="none" stroke="#0a0b0d" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">' +
      '<path d="M32 5c5.5 6 9.5 10.5 9.5 15.5 0 5-4.2 8.5-9.5 8.5s-9.5-3.5-9.5-8.5C22.5 15.5 26.5 11 32 5Z" fill="currentColor"/>' +
      '<path d="M32 14c2.6 3 4.2 5.2 4.2 7.6 0 2.3-1.8 3.9-4.2 3.9s-4.2-1.6-4.2-3.9c0-2.4 1.6-4.6 4.2-7.6Z" fill="#ffffff" stroke="none" opacity=".9"/>' +
      '<path d="M32 29v5" stroke-width="3.2"/>' +
      '<path d="M22 34c0-1.7 1.3-3 3-3h14c1.7 0 3 1.3 3 3v16H22V34Z" fill="#8d949e"/>' +
      '<path d="M22 38c2.2 1 3.2 3 3.2 6.2M42 37v6" stroke="#ffffff" stroke-width="2.8" stroke-opacity=".65"/>' +
      '<path d="M15 50h34v6c0 1.7-1.3 3-3 3H18c-1.7 0-3-1.3-3-3v-6Z" fill="currentColor"/>' +
      '</svg>',

    temple: '<svg viewBox="0 0 64 64" fill="none" stroke="#0a0b0d" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">' +
      '<path d="M26 9h12l7 12H19l7-12Z" fill="currentColor"/>' +
      '<path d="M17 25h30l6 11H11l6-11Z" fill="currentColor"/>' +
      '<path d="M8 40h48l4 14H4l4-14Z" fill="#7f8691"/>' +
      '<path d="M27 54V47c0-3 2-5 5-5s5 2 5 5v7H27Z" fill="#0a0b0d" stroke="none"/>' +
      '<path d="M14 46h8M42 46h8" stroke="#ffffff" stroke-width="2.8" stroke-opacity=".55"/>' +
      '<path d="M25 13h8" stroke="#ffffff" stroke-width="2.8" stroke-opacity=".7"/>' +
      '</svg>'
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
      var excludes = ws.excludes.map(function (ex) {
        return '<span class="exclude-item">' + esc(ex.label) + '</span>';
      }).join('');
      var regexCards = ws.tiers.map(function (tier) {
        return '' +
          '<div class="regex-card">' +
            '<div class="regex-meta">' +
              '<span class="regex-tier">' + esc(tier.name) + '</span>' +
              '<button class="copy-btn" type="button" data-band="' + esc(tier.band) + '" aria-label="Copy ' + esc(tier.name) + ' stash regex">Copy</button>' +
            '</div>' +
            '<code class="regex-code" aria-label="' + esc(tier.name) + ' stash regex">' + esc(tier.stashRegex) + '</code>' +
          '</div>';
      }).join('');

      return '' +
        '<article class="waystone-card" style="--accent:' + esc(ws.accent) + '" aria-labelledby="waystone-' + esc(ws.id) + '">' +
          '<header class="waystone-head">' +
            '<span class="tablet-icon tablet-icon--waystone" aria-hidden="true">' + ICON.waystone + '</span>' +
            '<h2 id="waystone-' + esc(ws.id) + '">' + esc(ws.name) + '</h2>' +
            '<div class="base-recipe" role="group" aria-label="Included in every option">' + chips + '</div>' +
          '</header>' +
          '<div class="tier-list">' + tiers + '</div>' +
          '<p class="waystone-excludes"><span class="exclude-label">Excludes</span>' + excludes + '</p>' +
          '<section class="stash-regex" aria-label="Stash search regex">' +
            '<div class="regex-head">' +
              '<span class="regex-title">Stash regex</span>' +
              '<span class="regex-hint">Paste into a stash search · English client</span>' +
            '</div>' +
            '<div class="regex-grid">' + regexCards + '</div>' +
          '</section>' +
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

  /* ------------------------------------------------------------------ copy */

  function copyText(text, button, message) {
    function finish(ok) {
      if (!ok) {
        showToast('Could not copy automatically — select the regex and copy it.');
        return;
      }
      showToast(message);
      var previous = button.textContent;
      button.textContent = 'Copied';
      button.classList.add('is-copied');
      window.setTimeout(function () {
        button.textContent = previous;
        button.classList.remove('is-copied');
      }, 1600);
    }

    function fallback() {
      var area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.top = '0';
      area.style.left = '-9999px';
      document.body.appendChild(area);
      area.select();
      var ok = false;
      try {
        ok = document.execCommand('copy');
      } catch (err) {
        ok = false;
      }
      document.body.removeChild(area);
      finish(ok);
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { finish(true); }, fallback);
    } else {
      fallback();
    }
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

    panels.waystones.addEventListener('click', function (event) {
      var button = event.target && event.target.closest ? event.target.closest('.copy-btn') : null;
      if (!button) return;
      var band = button.getAttribute('data-band');
      var tier = null;
      DATA.waystones.some(function (ws) {
        return ws.tiers.some(function (t) {
          if (t.band === band) {
            tier = t;
            return true;
          }
          return false;
        });
      });
      if (tier) copyText(tier.stashRegex, button, tier.name + ' stash regex copied.');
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
