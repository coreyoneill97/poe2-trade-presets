/*
 * Waystone & Tablet Presets — data + query builder
 * Path of Exile 2, patch 1.0 (Conquerors of Wraeclast)
 *
 * Every preset is a plain trade2 query object. app.js only turns it into a
 * pathofexile.com/trade2 URL for the selected league. To tune a preset, change
 * the stats or price band here; nothing else needs to move.
 */
(function (global) {
  'use strict';

  /* ------------------------------------------------------------------ *
   * Leagues — update these when the challenge league changes.
   * ------------------------------------------------------------------ */
  var LEAGUES = [
    { id: 'Conquerors of Wraeclast', label: 'Conquerors of Wraeclast', tag: 'League' },
    { id: 'HC Conquerors of Wraeclast', label: 'HC Conquerors of Wraeclast', tag: 'Hardcore' },
    { id: 'Standard', label: 'Standard', tag: 'Permanent' },
    { id: 'Hardcore', label: 'Hardcore', tag: 'Permanent' }
  ];
  var DEFAULT_LEAGUE = 'Conquerors of Wraeclast';

  /* ------------------------------------------------------------------ *
   * Price bands — Exalted-Orb-equivalent amounts.
   * Omitting "option" uses the trade site's "Exalted Orb Equivalent" filter,
   * so Exalted and Divine listings compete in one range.
   * 1 Divine ≈ 298 Exalted at the time these bands were picked.
   * ------------------------------------------------------------------ */
  var BANDS = {
    cheap: { id: 'cheap', name: 'Super cheap', short: '≤ 20 ex', long: 'up to 20 Exalted (≈ 0.07 div)', max: 20 },
    regular: { id: 'regular', name: 'Regular', short: '20–240 ex', long: '20–240 Exalted (≈ 0.07–0.8 div)', min: 20, max: 240 },
    juiced: { id: 'juiced', name: 'Pumped & juiced', short: '1+ div', long: '300+ Exalted equivalent (1+ Divine)', min: 300 }
  };
  var BAND_ORDER = ['cheap', 'regular', 'juiced'];

  function priceFilter(band) {
    var out = {};
    if (band.min != null) out.min = band.min;
    if (band.max != null) out.max = band.max;
    return out;
  }

  /* ------------------------------------------------------------------ *
   * Trade stats used by the presets. IDs come from /api/trade2/data/stats.
   * "unit" is appended to the roll threshold in the button description.
   * ------------------------------------------------------------------ */
  var MODS = {
    rarity:         { id: 'explicit.stat_2306002879', label: 'Item Rarity', unit: '%+' },
    effective:      { id: 'explicit.stat_2065500219', label: 'Monster Effectiveness', unit: '%+' },
    mobrarity:      { id: 'explicit.stat_4142653832', label: 'Monster Rarity', unit: '%+' },
    rare:           { id: 'explicit.stat_3793155082', label: 'Rare Monsters', unit: '%+' },
    randomMod:      { id: 'explicit.stat_588512487',  label: 'Additional random modifier', omitValue: true },

    // Abyss
    abyssRewards:   { id: 'explicit.stat_4256531808', label: 'Abyss Pits twice as likely to have rewards' },
    abyssAdd:       { id: 'explicit.stat_2890355696', label: 'Chance for 4 extra Abysses', unit: '%+' },

    // Breach
    hiveblood:      { id: 'explicit.stat_2778285247', label: 'Hiveblood quantity', unit: '%+' },
    breachPack:     { id: 'explicit.stat_1210760818', label: 'Breach Pack Size', unit: '%+' },

    // Delirium
    delPack:        { id: 'explicit.stat_3465791711', label: 'Delirium Pack Size', unit: '%+' },

    // Expedition
    expLogbook:     { id: 'explicit.stat_1083387327', label: 'Logbook quantity', unit: '%+' },
    expRunicMod:    { id: 'explicit.stat_3871299443', label: 'Verisium Runic modifier chance', unit: '%+' },

    // Ritual
    ritReroll:      { id: 'explicit.stat_120737942',  label: 'Extra favour rerolls' },
    ritOmen:        { id: 'explicit.stat_4219853180', label: 'Omen chance', unit: '%+' },

    // Temple
    templeCrystal:  { id: 'explicit.stat_1940774881', label: 'Extra crystal chance', unit: '%+' },
    templePacks:    { id: 'explicit.stat_1359775981', label: 'Extra Vaal packs chance', unit: '%+' },
    templePacksize: { id: 'explicit.stat_890040946',  label: 'Vaal Beacon Pack Size', unit: '%+' },

    // Overseer / boss
    bossIir:        { id: 'explicit.stat_4255069232', label: 'Boss item rarity', unit: '%+' },
    bossIiq:        { id: 'explicit.stat_3119172063', label: 'Boss item quantity', unit: '%+' }
  };

  function statFilter(mod, min) {
    var out = { id: mod.id, disabled: false };
    if (min != null) out.value = { min: min };
    return out;
  }

  function describeMods(wants) {
    return wants.map(function (want) {
      var mod = MODS[want.key];
      if (!mod) throw new Error('Unknown mod key: ' + want.key);
      if (want.min == null || mod.omitValue) return mod.label;
      return mod.label + ' ' + want.min + (mod.unit || '');
    });
  }

  /* ------------------------------------------------------------------ *
   * Query builders
   * ------------------------------------------------------------------ */
  function tabletQuery(type, rarity, statsWants, band) {
    return {
      query: {
        status: { option: 'securable' },
        type: type,
        stats: [{
          type: 'and',
          filters: statsWants.map(function (want) {
            return statFilter(MODS[want.key], want.min);
          }).concat([{
            id: 'pseudo.pseudo_number_of_uses_remaining',
            value: { min: 10 },
            disabled: false
          }])
        }],
        filters: {
          type_filters: {
            filters: {
              category: { option: 'map.tablet' },
              rarity: { option: rarity }
            }
          },
          trade_filters: {
            filters: { price: priceFilter(band) }
          }
        }
      },
      sort: { price: 'asc' }
    };
  }

  /* ------------------------------------------------------------------ *
   * Waystones
   * map_filters are the trade site's Endgame Filters (aggregated from the
   * Waystone's own mods). map_revives: {max: 0} selects 6+ modifier rares.
   * ------------------------------------------------------------------ */
  var WAYSTONE_EXCLUDES = [
    { id: 'explicit.stat_3376488707', label: '-(3–10)% maximum Player Resistances' },
    { id: 'explicit.stat_4181072906', label: '(20–40)% less Recovery Rate of Life and Energy Shield' },
    { id: 'explicit.stat_2408625104', label: 'No damage for 3 out of every 10 seconds' }
  ];

  /* Stash-search regex (English client, PoE 2 syntax):
     - quoted blocks separated by spaces are ANDed
     - | inside quotes is OR; a leading ! excludes the item when it matches
     - ".*" lets the value sit anywhere after the label (e.g. ": +90% (augmented)")
     - the last block hides the three avoided mods above. */
  function waystoneStashRegex(drop, iir, pack) {
    return '"Waystone \\(Tier 15\\)" "Revives Available: 0" ' +
      '"waystone drop chance:.*' + drop + '%" ' +
      '"item rarity:.*' + iir + '%" ' +
      '"pack size:.*' + pack + '%" ' +
      '"!imum p|less r|no dama"';
  }

  function waystoneQuery(price, bonus, iir, pack) {
    return {
      query: {
        status: { option: 'securable' },
        type: 'Waystone (Tier 15)',
        stats: [
          { type: 'and', filters: [], disabled: false },
          {
            type: 'not',
            filters: WAYSTONE_EXCLUDES.map(function (ex) { return { id: ex.id, disabled: false }; }),
            disabled: false
          }
        ],
        filters: {
          type_filters: {
            filters: {
              category: { option: 'map.waystone' },
              rarity: { option: 'rare' }
            }
          },
          map_filters: {
            filters: {
              map_tier: { min: 15, max: 15 },
              map_revives: { max: 0 },
              map_bonus: { min: bonus },
              map_iir: { min: iir },
              map_packsize: { min: pack }
            }
          },
          trade_filters: {
            filters: { price: price }
          }
        }
      },
      sort: { price: 'asc' }
    };
  }

  var WAYSTONES = [
    {
      id: 't15-waystones',
      name: 'T15 Waystones',
      accent: '#e8ebef',
      kicker: 'Atlas runners',
      title: 'Three T15 Waystone budgets',
      description: 'Six-mod atlas-completion Waystones at three price points. Each tier raises the Waystone Drop Chance, item rarity and pack size you get for your currency.',
      base: ['Tier 15', 'Rare', '0 revives → 6+ modifiers'],
      tip: 'Zero revives catches six-mod (or better) rares. The trade site\'s Endgame Filters total the Waystone\'s own modifiers, so every option lands on real atlas-completion rolls. Every link is sorted cheapest first.',
      tiers: [
        {
          band: 'cheap', focus: 'Atlas starter',
          priceLabel: '≤ 15 ex', priceLong: 'up to 15 Exalted',
          summary: ['Waystone Drop Chance 90%+', 'Item Rarity 40%+', 'Pack Size 18%+'],
          stashRegex: waystoneStashRegex('([9]\\d|[1-9]\\d\\d)', '([4-9]\\d|[1-9]\\d\\d)', '(1[89]|[2-9]\\d|[1-9]\\d\\d)'),
          query: waystoneQuery({ max: 15 }, 90, 40, 18)
        },
        {
          band: 'regular', focus: 'Stronger rolls',
          priceLabel: '5–10 chaos', priceLong: '5–10 Chaos Orbs',
          summary: ['Waystone Drop Chance 100%+', 'Item Rarity 45%+', 'Pack Size 20%+'],
          stashRegex: waystoneStashRegex('[1-9]\\d\\d', '(4[5-9]|[5-9]\\d|[1-9]\\d\\d)', '([2-9]\\d|[1-9]\\d\\d)'),
          query: waystoneQuery({ option: 'chaos', min: 5, max: 10 }, 100, 45, 20)
        },
        {
          band: 'juiced', focus: 'High-roll chase',
          priceLabel: '20+ chaos', priceLong: '20 or more Chaos Orbs',
          summary: ['Waystone Drop Chance 130%+', 'Item Rarity 50%+', 'Pack Size 22%+'],
          stashRegex: waystoneStashRegex('(1[3-9]\\d|[2-9]\\d\\d)', '([5-9]\\d|[1-9]\\d\\d)', '(2[2-9]|[3-9]\\d|[1-9]\\d\\d)'),
          query: waystoneQuery({ option: 'chaos', min: 20 }, 130, 50, 22)
        }
      ]
    }
  ];

  /* ------------------------------------------------------------------ *
   * Tablets
   * Each tier: band + rarity + required mods. Cheap tiers allow magic OR rare
   * tablets (rarity: 'nonunique'); regular and juiced tiers require rare.
   * ------------------------------------------------------------------ */
  var TABLETS = [
    {
      id: 'abyss',
      name: 'Abyss Tablet',
      type: 'Abyss Tablet',
      icon: 'abyss',
      accent: '#9fb6bf',
      baseEffect: 'Adds Abysses to a Map',
      blurb: 'Pits twice as likely to have rewards is the money suffix. Pair it with rarity and effectiveness; add extra Abysses for the juiced roll.',
      bands: {
        cheap: { id: 'cheap', name: 'Super cheap', short: '≤ 50 ex', long: 'up to 50 Exalted (≈ 0.17 div)', max: 50 }
      },
      tiers: [
        {
          band: 'cheap', rarity: 'nonunique', focus: 'Budget starter',
          mods: [{ key: 'abyssRewards' }]
        },
        {
          band: 'regular', rarity: 'rare', focus: 'Everyday chest farm',
          mods: [{ key: 'rarity', min: 10 }, { key: 'effective', min: 12 }, { key: 'abyssRewards' }]
        },
        {
          band: 'juiced', rarity: 'rare', focus: 'Max juice',
          mods: [{ key: 'rarity', min: 10 }, { key: 'effective', min: 13 }, { key: 'abyssRewards' }, { key: 'abyssAdd', min: 25 }]
        }
      ]
    },
    {
      id: 'breach',
      name: 'Breach Tablet',
      type: 'Breach Tablet',
      icon: 'breach',
      accent: '#e7c9c4',
      baseEffect: 'Adds an Otherworldly Breach to a Map',
      blurb: 'Hiveblood quantity is the headline suffix. Stack it with clean rarity / effectiveness prefixes and Breach pack size for more monsters per breach.',
      tiers: [
        {
          band: 'cheap', rarity: 'nonunique', focus: 'Budget starter',
          mods: [{ key: 'hiveblood', min: 40 }]
        },
        {
          band: 'regular', rarity: 'rare', focus: 'Everyday Hiveblood',
          mods: [{ key: 'hiveblood', min: 50 }, { key: 'rarity', min: 10 }, { key: 'breachPack', min: 10 }]
        },
        {
          band: 'juiced', rarity: 'rare', focus: 'Max juice',
          mods: [{ key: 'hiveblood', min: 55 }, { key: 'rarity', min: 10 }, { key: 'effective', min: 13 }, { key: 'breachPack', min: 12 }]
        }
      ]
    },
    {
      id: 'delirium',
      name: 'Delirium Tablet',
      type: 'Delirium Tablet',
      icon: 'delirium',
      accent: '#c6b3c8',
      baseEffect: 'Adds a Mirror of Delirium to a Map',
      blurb: 'More rare monsters and higher monster rarity are the core prefixes. Delirium tablets cost more at the base, so the cheap and regular bands sit higher; the juiced tier demands top-tier pack size, monster rarity and rare monsters.',
      bands: {
        cheap: { id: 'cheap', name: 'Super cheap', short: '≤ 240 ex', long: 'up to 240 Exalted (≈ 0.8 div)', max: 240 },
        regular: { id: 'regular', name: 'Regular', short: '240–600 ex', long: '240–600 Exalted (≈ 0.8–2 div)', min: 240, max: 600 }
      },
      tiers: [
        {
          band: 'cheap', rarity: 'nonunique', focus: 'Budget starter',
          mods: [{ key: 'delPack', min: 15 }, { key: 'rarity', min: 8 }]
        },
        {
          band: 'regular', rarity: 'rare', focus: 'Everyday splinters',
          mods: [{ key: 'delPack', min: 20 }, { key: 'mobrarity', min: 15 }, { key: 'rarity', min: 8 }]
        },
        {
          band: 'juiced', rarity: 'rare', focus: 'Max juice',
          mods: [{ key: 'delPack', min: 25 }, { key: 'mobrarity', min: 17 }, { key: 'rare', min: 30 }]
        }
      ]
    },
    {
      id: 'expedition',
      name: 'Expedition Tablet',
      type: 'Expedition Tablet',
      icon: 'expedition',
      accent: '#d8c8ad',
      baseEffect: 'Adds a Kalguuran Expedition to a Map',
      blurb: 'Logbook quantity from Runic Monsters is the reliable payout. Verisium Runic-modifier chance is the high-end chase; item rarity and effectiveness juice the rest.',
      tiers: [
        {
          band: 'cheap', rarity: 'nonunique', focus: 'Budget starter',
          mods: [{ key: 'expLogbook', min: 15 }, { key: 'rarity', min: 8 }]
        },
        {
          band: 'regular', rarity: 'rare', focus: 'Everyday logbooks',
          mods: [{ key: 'expLogbook', min: 20 }, { key: 'rarity', min: 10 }, { key: 'effective', min: 12 }]
        },
        {
          band: 'juiced', rarity: 'rare', focus: 'Max juice',
          mods: [{ key: 'expLogbook', min: 22 }, { key: 'rarity', min: 10 }, { key: 'expRunicMod', min: 30 }]
        }
      ]
    },
    {
      id: 'irradiated',
      name: 'Irradiated Tablet',
      type: 'Irradiated Tablet',
      icon: 'irradiated',
      accent: '#e3d8a4',
      baseEffect: 'Adds Irradiated to a Map (+1 area level)',
      blurb: 'The generic all-rounder. Item rarity and monster effectiveness are the dependable prefixes; an additional random modifier is the expensive jackpot suffix.',
      bands: {
        cheap: { id: 'cheap', name: 'Super cheap', short: '≤ 50 ex', long: 'up to 50 Exalted (≈ 0.17 div)', max: 50 }
      },
      tiers: [
        {
          band: 'cheap', rarity: 'nonunique', focus: 'Budget starter',
          mods: [{ key: 'rarity', min: 8 }]
        },
        {
          band: 'regular', rarity: 'rare', focus: 'Everyday all-rounder',
          mods: [{ key: 'rarity', min: 10 }, { key: 'effective', min: 12 }]
        },
        {
          band: 'juiced', rarity: 'rare', focus: 'Max juice',
          mods: [{ key: 'rarity', min: 10 }, { key: 'effective', min: 12 }, { key: 'randomMod', min: 1 }]
        }
      ]
    },
    {
      id: 'overseer',
      name: 'Overseer Tablet',
      type: 'Overseer Tablet',
      icon: 'overseer',
      accent: '#c2cbd8',
      baseEffect: 'Empowers the Map Boss of a Map',
      blurb: 'Boss loot is the point. Stack boss item rarity (and quantity on the juiced tier) with item rarity and monster effectiveness.',
      tiers: [
        {
          band: 'cheap', rarity: 'nonunique', focus: 'Budget starter',
          mods: [{ key: 'bossIir', min: 40 }, { key: 'rarity', min: 8 }]
        },
        {
          band: 'regular', rarity: 'rare', focus: 'Everyday boss drops',
          mods: [{ key: 'bossIir', min: 45 }, { key: 'rarity', min: 10 }, { key: 'effective', min: 12 }]
        },
        {
          band: 'juiced', rarity: 'rare', focus: 'Max juice',
          mods: [{ key: 'bossIir', min: 50 }, { key: 'bossIiq', min: 13 }, { key: 'rarity', min: 10 }, { key: 'effective', min: 12 }]
        }
      ]
    },
    {
      id: 'ritual',
      name: 'Ritual Tablet',
      type: 'Ritual Tablet',
      icon: 'ritual',
      accent: '#dba8a8',
      baseEffect: 'Adds Ritual Altars to a Map',
      blurb: 'Extra favour rerolls are the heart of Ritual farming. Cheap starts with omen chance and rarity, regular tightens both, and the juiced tier buys extra rerolls with 60%+ omen chance.',
      bands: {
        cheap: { id: 'cheap', name: 'Super cheap', short: '≤ 100 ex', long: 'up to 100 Exalted (≈ 0.34 div)', max: 100 },
        regular: { id: 'regular', name: 'Regular', short: '20–600 ex', long: '20–600 Exalted (≈ 0.07–2 div)', min: 20, max: 600 }
      },
      tiers: [
        {
          band: 'cheap', rarity: 'nonunique', focus: 'Budget omens',
          mods: [{ key: 'ritOmen', min: 35 }, { key: 'rarity', min: 8 }]
        },
        {
          band: 'regular', rarity: 'rare', focus: 'Everyday omens',
          mods: [{ key: 'ritOmen', min: 50 }, { key: 'rarity', min: 10 }]
        },
        {
          band: 'juiced', rarity: 'rare', focus: 'Max juice',
          mods: [{ key: 'ritReroll' }, { key: 'ritOmen', min: 60 }, { key: 'rarity', min: 10 }]
        }
      ]
    },
    {
      id: 'temple',
      name: 'Temple Tablet',
      type: 'Temple Tablet',
      icon: 'temple',
      accent: '#a9c4b5',
      baseEffect: 'Adds Vaal Beacons to a Map',
      blurb: 'Extra crystal chance is the premium Vaal Beacon suffix. Extra packs and pack size supply the monsters and chests; item rarity and effectiveness round it out.',
      tiers: [
        {
          band: 'cheap', rarity: 'nonunique', focus: 'Budget starter',
          mods: [{ key: 'templePacksize', min: 15 }, { key: 'rarity', min: 8 }]
        },
        {
          band: 'regular', rarity: 'rare', focus: 'Everyday beacons',
          mods: [{ key: 'templePacks', min: 40 }, { key: 'rarity', min: 10 }, { key: 'effective', min: 12 }]
        },
        {
          band: 'juiced', rarity: 'rare', focus: 'Max juice',
          mods: [{ key: 'templeCrystal', min: 7 }, { key: 'templePacks', min: 40 }, { key: 'rarity', min: 10 }, { key: 'effective', min: 12 }]
        }
      ]
    }
  ];

  /* ------------------------------------------------------------------ *
   * Materialise every tier: build its query + readable mod summary once.
   * ------------------------------------------------------------------ */
  var tablets = TABLETS.map(function (tablet) {
    var tiers = {};
    BAND_ORDER.forEach(function (bandId) {
      var raw = tablet.tiers.find(function (t) { return t.band === bandId; });
      if (!raw) throw new Error(tablet.id + ' is missing tier ' + bandId);
      var band = (tablet.bands && tablet.bands[bandId]) || BANDS[bandId];
      var query = tabletQuery(tablet.type, raw.rarity, raw.mods, band);
      tiers[bandId] = {
        band: bandId,
        name: band.name,
        priceLabel: band.short,
        priceLong: band.long,
        focus: raw.focus,
        rarity: raw.rarity,
        summary: describeMods(raw.mods),
        mods: raw.mods,
        query: query
      };
    });
    return {
      id: tablet.id,
      name: tablet.name,
      type: tablet.type,
      icon: tablet.icon,
      accent: tablet.accent,
      baseEffect: tablet.baseEffect,
      blurb: tablet.blurb,
      tiers: tiers
    };
  });

  var waystones = WAYSTONES.map(function (ws) {
    var tiers = BAND_ORDER.map(function (bandId) {
      var raw = ws.tiers.find(function (t) { return t.band === bandId; });
      if (!raw) throw new Error(ws.id + ' is missing tier ' + bandId);
      return {
        band: bandId,
        name: BANDS[bandId].name,
        focus: raw.focus,
        priceLabel: raw.priceLabel,
        priceLong: raw.priceLong,
        summary: raw.summary,
        stashRegex: raw.stashRegex,
        query: raw.query
      };
    });
    return {
      id: ws.id,
      name: ws.name,
      accent: ws.accent,
      kicker: ws.kicker,
      title: ws.title,
      description: ws.description,
      base: ws.base,
      excludes: WAYSTONE_EXCLUDES,
      tip: ws.tip,
      tiers: tiers
    };
  });

  /* ------------------------------------------------------------------ *
   * URL helper
   * ------------------------------------------------------------------ */
  function tradeUrl(league, query) {
    return 'https://www.pathofexile.com/trade2/search/poe2/' +
      encodeURIComponent(league) + '?q=' + encodeURIComponent(JSON.stringify(query));
  }

  global.POE2_PRESETS = {
    patch: '1.0',
    updated: '23 Dec 2026',
    league: DEFAULT_LEAGUE,
    leagues: LEAGUES,
    bands: BANDS,
    bandOrder: BAND_ORDER,
    mods: MODS,
    waystones: waystones,
    tablets: tablets,
    tradeUrl: tradeUrl
  };
})(typeof window !== 'undefined' ? window : globalThis);
