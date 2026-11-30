// Themes: the look of the whole village, and the sub-themes its folders take within it.
//
// A theme is the overarching look: the countryside village, a construction site. A sub-theme is
// one folder's take on it: a farmstead or a stone hamlet in the village, new homes or roadworks
// on the site. Each theme names the vocabulary its plots are built from (`dims`: fences, ground,
// wall materials, paint), and each sub-theme is a recipe that narrows it. A plot's style is then
// drawn from its recipe, seeded by the repo's name (see style.js), so a folder keeps its look.
//
// Only names and small numbers live here, so it runs under Node and the settings can list it.
// What they look like is up to the theme's pack in src/render/themes/.
import { HATS, TOPS } from './villager.js'
import { FLOWER_KINDS } from './flowers.js'
import { pick, rngFor } from './rng.js'

/** Theme and sub-theme ids are saved in village.json and settings, so they're checked before they're trusted. */
export const THEME_ID = /^[a-z][a-z0-9-]{0,31}$/

export const DEFAULT_THEME = 'village'

/**
 * @typedef {object} Subtheme
 * @property {string} id
 * @property {string} label
 * @property {string} blurb        one line for the picker's tooltip
 * @property {string[]} [fence]    names from its theme's dims; left out, any of them
 * @property {string[]} [yard]
 * @property {string[]} [wall]
 * @property {number[]} [roofs]    paint families, by index
 * @property {{ vest?: number }} [outfit]  overrides the theme's outfit for this sub-theme's villagers
 *
 * @typedef {object} Theme
 * @property {string} label
 * @property {{ fence: string[], yard: string[], wall: string[], roofs: number }} dims
 *           What a plot is made of. The renderer's pack draws each name; `roofs` is how many
 *           families of roof (or paint) colours it has.
 * @property {Subtheme[]} subthemes
 * @property {string[]} auto  the sub-themes a folder is given when nobody has picked one. Adding one
 *           reshuffles which folder gets which, so add sub-themes to it sparingly.
 * @property {{ hat?: string, top?: string }} [outfit]  what every villager wears to work here, by
 *           name from HATS and TOPS in villager.js
 * @property {Finished} finished  what finished work is called here
 * @property {Landmark} [landmark]  what stands in the middle of each plot's field, tier by tier;
 *           left out, the village's
 * @property {{ id: string, label: string }[]} spotlights  SPOTLIGHT_MARKERS things to hold up over a
 *           villager someone is keeping an eye on (its pack draws `fx.spotlight.<id>`). The first is
 *           what a spotlight in this theme shows until someone picks another. Only ever append.
 *
 * @typedef {object} Finished  The words for finished work, which the village calls flowers. A
 *           theme may draw it as something else (its pack draws `flower.*`), but it still says
 *           what the flower said: its kind is the kind of work, white is an unlabeled PR, and an
 *           open PR is a bud.
 * @property {string} one     'flower'
 * @property {string} many    'flowers'
 * @property {string} place   'garden': where they are
 * @property {string} glyph   one character that stands for one, in counts and on the card
 * @property {string} grow    the setting that turns PRs into them
 * @property {Record<string, string>} [names]  each kind of work's name for one (see WORK in
 *           flowers.js); left out, every flower keeps its own name (a daisy, a tulip)
 *
 * @typedef {object} Landmark  What a plot raises in its field as work lands in it (see progress.js).
 *           A theme names and draws it its own way, but a higher tier is always more work done.
 * @property {string} one      'landmark'
 * @property {string[]} tiers  one name per tier, MAX_TIER + 1 of them, smallest first
 */

/** @type {Record<string, Theme>} */
export const THEMES = {
  village: {
    label: 'Countryside village',
    spotlights: [{ id: 'arrow', label: 'Pink arrow' }, { id: 'star', label: 'Gold star' }, { id: 'heart', label: 'Heart' }, { id: 'balloon', label: 'Balloon' }, { id: 'crown', label: 'Crown' }],
    dims: {
      fence: ['rail', 'picket', 'stone', 'hedge'],
      yard: ['fresh', 'deep', 'golden'],
      wall: ['plaster', 'wood', 'stone', 'brick', 'timber'],
      roofs: 4,
    },
    subthemes: [
      // No recipe: any fence, lawn, walls and roofs. Its picks are exactly the ones every repo had
      // before there were themes, so the default village looks as it always has.
      { id: 'patchwork', label: 'Patchwork', blurb: 'A bit of everything: each repo its own mix of fences, walls and roofs' },
      { id: 'farmstead', label: 'Farmstead', blurb: 'Split-rail fences, weatherboard walls and a golden lawn', fence: ['rail'], yard: ['golden'], wall: ['wood'], roofs: [0, 2] },
      { id: 'market-town', label: 'Market town', blurb: 'White pickets, brick and plaster fronts, warm roofs', fence: ['picket'], yard: ['fresh'], wall: ['brick', 'plaster'], roofs: [0, 3] },
      { id: 'stone-hamlet', label: 'Stone hamlet', blurb: 'Dry-stone walls, stone cottages and slate-blue roofs', fence: ['stone'], yard: ['deep'], wall: ['stone'], roofs: [1] },
      { id: 'tudor-lane', label: 'Tudor lane', blurb: 'Box hedges and half-timbered houses', fence: ['hedge'], yard: ['fresh', 'deep'], wall: ['timber', 'plaster'], roofs: [3, 0] },
    ],
    auto: ['patchwork'],
    finished: { one: 'flower', many: 'flowers', place: 'garden', glyph: '✿', grow: 'Grow flowers from pull requests' },
    landmark: { one: 'landmark', tiers: ['Campfire', 'Well', 'Market cross', 'Chapel', 'Town hall', 'Keep'] },
  },
  construction: {
    label: 'Construction site',
    spotlights: [{ id: 'cone', label: 'Traffic cone' }, { id: 'hard-hat', label: 'Hard hat' }, { id: 'hook', label: 'Crane hook' }, { id: 'warning', label: 'Warning sign' }, { id: 'beacon', label: 'Amber beacon' }],
    dims: {
      fence: ['mesh', 'hoarding', 'barrier', 'netting'],
      yard: ['gravel', 'dirt', 'sand', 'slab'],
      wall: ['timber', 'brick', 'concrete', 'steel', 'glass'],
      // Paint for the machines, cabins and containers: yellow, orange, red, blue.
      roofs: 4,
    },
    subthemes: [
      { id: 'new-homes', label: 'New homes', blurb: 'Timber frames and brick going up behind mesh fencing', fence: ['mesh', 'netting'], yard: ['dirt'], wall: ['timber', 'brick'], roofs: [0] },
      { id: 'high-rise', label: 'High-rise', blurb: 'Steel and glass on a concrete slab, cranes overhead', fence: ['hoarding'], yard: ['slab', 'gravel'], wall: ['steel', 'glass', 'concrete'], roofs: [0, 2] },
      { id: 'roadworks', label: 'Roadworks', blurb: 'Barriers, cones and fresh concrete, everybody in orange', fence: ['barrier', 'netting'], yard: ['gravel', 'sand'], wall: ['concrete'], roofs: [1], outfit: { vest: 1 } },
      { id: 'restoration', label: 'Restoration', blurb: 'Old brick wrapped in scaffolding behind painted hoarding', fence: ['hoarding', 'mesh'], yard: ['gravel', 'dirt'], wall: ['brick'], roofs: [3] },
      { id: 'industrial', label: 'Industrial park', blurb: 'Steel sheds, shipping containers and a batching plant', fence: ['mesh'], yard: ['slab', 'gravel'], wall: ['steel', 'concrete'], roofs: [3, 2] },
    ],
    auto: ['new-homes', 'high-rise', 'roadworks', 'restoration', 'industrial'],
    outfit: { hat: 'hardhat', top: 'hivis' },
    // Survey marker flags in a setting-out yard: sites really do colour-code their flags. The
    // glyph is an outline flag because the open issues' count already has the filled one.
    finished: {
      one: 'flag', many: 'flags', place: 'setting-out yard', glyph: '⚐', grow: 'Plant flags for pull requests',
      names: {
        fix: 'Pennant', feature: 'Square flag', refactor: 'Swallowtail', docs: 'Streamer', test: 'Flagging tape',
        ui: 'Split flag', infra: 'Banded flag', data: 'Chequered flag', perf: 'Arrow flag', review: 'Spot flag',
        research: 'Windsock', misc: 'Tape tie',
      },
    },
    // The site's own landmark climbs from a pegged-out plot to a topped-out tower.
    landmark: { one: 'landmark', tiers: ['Survey peg', 'Site hut', 'Scaffold tower', 'Tower crane', 'Concrete core', 'Topped out'] },
  },
  elvish: {
    label: 'Elvish realm',
    spotlights: [{ id: 'leaf', label: 'Mallorn leaf' }, { id: 'moon', label: 'Crescent moon' }, { id: 'lantern', label: 'Elf lantern' }, { id: 'crystal', label: 'Crystal' }, { id: 'wisp', label: 'Wisp' }],
    dims: {
      fence: ['woven', 'briar', 'filigree', 'standing'],
      yard: ['glade', 'moss', 'loam', 'silversand'],
      wall: ['livewood', 'birch', 'palestone', 'weave', 'crystal'],
      // Leaf green, moonlit silver, mallorn gold, twilight violet.
      roofs: 4,
    },
    subthemes: [
      { id: 'greenwood', label: 'Greenwood', blurb: 'Homes grown into living trees under woven leaf canopies', fence: ['woven', 'briar'], yard: ['moss', 'glade'], wall: ['livewood', 'weave'], roofs: [0] },
      { id: 'silverwood', label: 'Silver wood', blurb: 'Birch and white stone under moonlit silver roofs', fence: ['filigree', 'woven'], yard: ['glade', 'silversand'], wall: ['birch', 'palestone'], roofs: [1] },
      { id: 'riverhall', label: 'River hall', blurb: 'Carved white halls and crystal glazing beside the water', fence: ['filigree', 'standing'], yard: ['silversand', 'glade'], wall: ['palestone', 'crystal'], roofs: [1, 3] },
      { id: 'goldenbough', label: 'Golden bough', blurb: 'Mallorn gold and deep leaf loam, everything lantern-warm', fence: ['briar', 'woven'], yard: ['loam', 'glade'], wall: ['livewood', 'birch'], roofs: [2] },
      { id: 'thornhold', label: 'Thorn hold', blurb: 'Briars, runestones and twilight violet over deep moss', fence: ['briar', 'standing'], yard: ['moss', 'loam'], wall: ['livewood', 'palestone'], roofs: [3, 0], outfit: { vest: 1 } },
    ],
    auto: ['greenwood', 'silverwood', 'riverhall', 'goldenbough', 'thornhold'],
    outfit: { hat: 'circlet', top: 'cloak' },
    // Finished work is a lantern lit on its stand in the lantern grove. Elves hang lights for
    // what is done; the glyph is a four-pointed star, the nearest a light gets that isn't already
    // the village's bloom or the open issues' flag.
    finished: {
      one: 'lantern', many: 'lanterns', place: 'lantern grove', glyph: '\u2726', grow: 'Light lanterns for pull requests',
      names: {
        fix: 'Teardrop lamp', feature: 'Star lantern', refactor: 'Leaf lantern', docs: 'Scroll lamp', test: 'Wisp',
        ui: 'Blossom lantern', infra: 'Forge lamp', data: 'Rune lantern', perf: 'Comet lamp', review: 'Watch lamp',
        research: 'Seeker\u2019s lamp', misc: 'Ember',
      },
    },
    // What a plot's work raises in its grove: toadstools come up in a ring, then a moonstone, a
    // shrine with a star hung in it, a silver tree, a hall under a crystal dome, a white tower.
    landmark: { one: 'landmark', tiers: ['Fairy ring', 'Moonstone', 'Star shrine', 'Silver tree', 'Crystal hall', 'Starwatch'] },
  },
  halloween: {
    label: 'Halloween night',
    spotlights: [{ id: 'jack', label: 'Jack-o’-lantern' }, { id: 'bat', label: 'Bat' }, { id: 'ghost', label: 'Ghost' }, { id: 'witch-hat', label: 'Witch’s hat' }, { id: 'candle', label: 'Candle' }],
    dims: {
      fence: ['crooked', 'ironwork', 'cornstalk', 'lights'],
      yard: ['frost', 'mulch', 'mist', 'flagstone'],
      wall: ['clapboard', 'graystone', 'sootbrick', 'daub', 'scallop'],
      // Pumpkin orange, witch's purple, poison green, bone, blood red, midnight blue, candy pink
      // and moon yellow, in five families of three (ROOF_FAMILIES in the pack's buildings).
      roofs: 5,
    },
    subthemes: [
      { id: 'pumpkin-patch', label: 'Pumpkin patch', blurb: 'Corn stooks, straw and leaf mould, and pumpkins everywhere', fence: ['cornstalk', 'crooked'], yard: ['mulch'], wall: ['clapboard', 'daub'], roofs: [0] },
      { id: 'haunted-manor', label: 'Haunted manor', blurb: 'Tall shingled houses behind iron railings, boarded windows lit green', fence: ['ironwork'], yard: ['flagstone', 'mist'], wall: ['scallop', 'clapboard'], roofs: [1] },
      { id: 'graveyard', label: 'Graveyard', blurb: 'Grey stone and wrought iron, headstones and fog in the hollows', fence: ['ironwork', 'crooked'], yard: ['mist'], wall: ['graystone'], roofs: [2] },
      { id: 'witchs-hollow', label: "Witch's hollow", blurb: 'Crooked daubed cottages, cauldrons on the boil and toadstools', fence: ['crooked', 'cornstalk'], yard: ['mulch', 'mist'], wall: ['daub', 'graystone'], roofs: [4], outfit: { vest: 0 } },
      { id: 'trick-or-treat', label: 'Trick-or-treat lane', blurb: 'Cheerful brick fronts, paper bats and a string of orange lights', fence: ['lights'], yard: ['frost'], wall: ['sootbrick', 'scallop'], roofs: [3, 0], outfit: { vest: 1 } },
    ],
    auto: ['pumpkin-patch', 'haunted-manor', 'graveyard', 'witchs-hollow', 'trick-or-treat'],
    outfit: { hat: 'witchhat', top: 'cape' },
    // Finished work is a jack-o'-lantern carved and lit in the plot's pumpkin patch. What was
    // carved into it says what kind of work it was; an open PR's pumpkin is grown but not yet
    // cut. The glyph is a grinning face, which is what a jack-o'-lantern is; the flower's bloom
    // and the open issues' flag are both already taken.
    finished: {
      one: "jack-o'-lantern", many: "jack-o'-lanterns", place: 'pumpkin patch', glyph: '☻', grow: "Carve lanterns for pull requests",
      names: {
        fix: 'Grinning lantern', feature: 'Star-eyed lantern', refactor: 'Curl-carved lantern', docs: 'Scroll lantern',
        test: 'Little gourd', ui: 'Filigree lantern', infra: 'Iron-hooped lantern', data: 'Grid-carved lantern',
        perf: 'Comet lantern', review: 'Wide-eyed lantern', research: 'Owl lantern', misc: 'Turnip lantern',
      },
    },
    // What a plot's work raises on Halloween night: a heap of pumpkins, then a scarecrow, a
    // roofed gate, the old oak, a witch's tower, and a belfry with bats pouring out of it.
    landmark: { one: 'landmark', tiers: ['Lantern heap', 'Scarecrow', 'Lych-gate', 'Gnarled oak', "Witch's tower", 'Belfry'] },
  },
  seaside: {
    label: 'Seaside harbour',
    spotlights: [{ id: 'anchor', label: 'Anchor' }, { id: 'buoy', label: 'Buoy' }, { id: 'starfish', label: 'Starfish' }, { id: 'scallop', label: 'Scallop shell' }, { id: 'bottle', label: 'Message in a bottle' }],
    dims: {
      fence: ['rope', 'net', 'groyne', 'railing'],
      yard: ['sand', 'shingle', 'boardwalk', 'harbourstone'],
      wall: ['clinker', 'limewash', 'tarboard', 'seastone', 'corrugated'],
      // Paint for the boats, huts and doors: cobalt, harbour red, buoy yellow, mint, gull white,
      // coral, slate blue, teal, in five families of three (PAINT_FAMILIES in the pack).
      roofs: 5,
    },
    subthemes: [
      { id: 'fishing-harbour', label: 'Fishing harbour', blurb: 'Wet quay flags, nets on the fence, lobster pots stacked along the wall', fence: ['net', 'rope'], yard: ['harbourstone', 'boardwalk'], wall: ['clinker', 'tarboard'], roofs: [0] },
      { id: 'beach-huts', label: 'Beach huts', blurb: 'Rows of brightly painted huts on the sand behind a rope walk', fence: ['rope', 'railing'], yard: ['sand'], wall: ['clinker'], roofs: [2] },
      { id: 'lighthouse-point', label: 'Lighthouse point', blurb: 'Whitewash and shore stone on the shingle, a railing along the point', fence: ['railing'], yard: ['shingle', 'harbourstone'], wall: ['limewash', 'seastone'], roofs: [4] },
      { id: 'boatyard', label: 'Boatyard', blurb: 'Tarred sheds and galvanised roofs, hulls on the slipway, rope and sawdust', fence: ['groyne', 'net'], yard: ['boardwalk', 'shingle'], wall: ['tarboard', 'corrugated'], roofs: [3], outfit: { vest: 1 } },
      { id: 'cliff-cottages', label: 'Cliffside cottages', blurb: 'Whitewashed cottages above the shore, railings and steps down to it', fence: ['railing', 'rope'], yard: ['shingle', 'sand'], wall: ['limewash', 'seastone'], roofs: [1] },
    ],
    auto: ['fishing-harbour', 'beach-huts', 'lighthouse-point', 'boatyard', 'cliff-cottages'],
    outfit: { hat: 'souwester', top: 'oilskin' },
    // Finished work is set out on the strand above the tide, the way a day's beachcombing is laid
    // out on a windowsill: what it is says what kind of work it was, and a mooring buoy or a net
    // float is as much a find here as a shell. An open PR is still half buried in the sand. The
    // glyph is a ribbed disc, which is what a sand dollar is, and is none of the village's ✿, the
    // site's ⚐, the elves' ✦ or the open issues' ⚑.
    finished: {
      one: 'shell', many: 'shells', place: 'strand', glyph: '❂', grow: 'Gather shells for pull requests',
      names: {
        fix: 'Scallop', feature: 'Conch', refactor: 'Razor shell', docs: 'Cuttlebone', test: 'Cowrie',
        ui: 'Starfish', infra: 'Mooring buoy', data: 'Net float', perf: 'Whelk', review: 'Abalone',
        research: 'Nautilus', misc: 'Sea glass',
      },
    },
    // What a plot's work raises above the tide line: a post to tie up to, then a boat hauled up on
    // the shingle, the fog bell on its frame, a derrick on the quay, the pier light, and the
    // lighthouse itself with its beam going round. None of them is one of the harbour's own
    // houses made bigger: a net loft and a lookout are already what threads build here.
    landmark: { one: 'landmark', tiers: ['Mooring post', 'Beached boat', 'Harbour bell', 'Quay derrick', 'Harbour light', 'Lighthouse'] },
  },
  farm: {
    label: 'Working farm',
    spotlights: [{ id: 'apple', label: 'Apple' }, { id: 'hen', label: 'Hen' }, { id: 'bale', label: 'Hay bale' }, { id: 'sunflower', label: 'Sunflower' }, { id: 'churn', label: 'Milk churn' }],
    dims: {
      fence: ['postrail', 'wire', 'wattle', 'paddock'],
      yard: ['pasture', 'stubble', 'furrow', 'farmyard'],
      wall: ['barnboard', 'weatherboard', 'fieldstone', 'whitewash', 'tin'],
      // Paint for the barns, doors and machines: barn red, tractor green, harvest yellow, sky
      // blue, trim white, tractor orange, slate, oxide, in five families of three (PAINT_FAMILIES
      // in the pack).
      roofs: 5,
    },
    subthemes: [
      { id: 'red-barn', label: 'Red barn', blurb: 'Red board barns with white trim behind post-and-rail, hens in the yard', fence: ['postrail'], yard: ['pasture', 'farmyard'], wall: ['barnboard'], roofs: [0] },
      { id: 'dairy', label: 'Dairy', blurb: 'Whitewashed byres and stone, white paddock rails and good grass', fence: ['paddock', 'wire'], yard: ['pasture'], wall: ['whitewash', 'fieldstone'], roofs: [1] },
      { id: 'grain-farm', label: 'Grain farm', blurb: 'Golden stubble, tin sheds and silos, bales stacked along the wire', fence: ['wire'], yard: ['stubble'], wall: ['tin', 'barnboard'], roofs: [2] },
      { id: 'orchard', label: 'Orchard', blurb: 'Silvered weatherboard and old stone, windfalls in the grass', fence: ['wattle', 'postrail'], yard: ['pasture', 'stubble'], wall: ['weatherboard', 'fieldstone'], roofs: [3] },
      { id: 'market-garden', label: 'Market garden', blurb: 'Fresh-turned furrows, wattle hurdles and polytunnels, everybody in brown', fence: ['wattle'], yard: ['furrow', 'farmyard'], wall: ['weatherboard', 'tin'], roofs: [4], outfit: { vest: 1 } },
    ],
    auto: ['red-barn', 'dairy', 'grain-farm', 'orchard', 'market-garden'],
    outfit: { hat: 'flatcap', top: 'dungarees' },
    // Finished work is a crop come ripe in the plot's kitchen garden: what it is says what kind
    // of work it was, its fruit or its bloom is the pull request's colour, and an open PR's is
    // still green on the plant. The glyph is a leaf-and-stalk, which is what a crop is at a
    // glance, and none of the village's ✿, the site's ⚐, the elves' ✦, Halloween's ☻, the
    // harbour's ❂ or the open issues' ⚑.
    finished: {
      one: 'crop', many: 'crops', place: 'kitchen garden', glyph: '♣', grow: 'Grow crops from pull requests',
      names: {
        fix: 'Tomato', feature: 'Sunflower', refactor: 'Carrot', docs: 'Cabbage', test: 'Pea pod',
        ui: 'Strawberry', infra: 'Pumpkin', data: 'Corn cob', perf: 'Chilli', review: 'Onion',
        research: 'Runner bean', misc: 'Radish',
      },
    },
    // What a plot's work raises in its field: a stack of bales, then a scarecrow, a dovecote on
    // its post, an oast house, a water tower on its legs, and a windmill with its sails going
    // round. None is a farm's own buildings made bigger: barns, silos and windpumps are what
    // threads build here.
    landmark: { one: 'landmark', tiers: ['Hay bales', 'Scarecrow', 'Dovecote', 'Oast house', 'Water tower', 'Windmill'] },
  },
  thanksgiving: {
    label: 'Thanksgiving harvest',
    spotlights: [{ id: 'maple', label: 'Maple leaf' }, { id: 'acorn', label: 'Acorn' }, { id: 'pie', label: 'Pie' }, { id: 'corn', label: 'Corn cob' }, { id: 'turkey', label: 'Turkey' }],
    dims: {
      // Corn stalks tied to posts, stacked hay, split rails hung with gourds, and a painted picket.
      fence: ['cornshock', 'haystack', 'splitrail', 'picket'],
      yard: ['leaves', 'goldlawn', 'earth', 'flagstone'],
      wall: ['clapboard', 'barnwood', 'logs', 'fieldstone', 'brick'],
      // Paint for the roofs, doors and awnings: cranberry, burnt orange, sage and mustard, in four
      // families of three (PAINT_FAMILIES in the pack's buildings).
      roofs: 4,
    },
    subthemes: [
      { id: 'harvest-farm', label: 'Harvest farm', blurb: 'Red barnwood and log walls, corn stalks tied to the posts, hay in the yard', fence: ['cornshock', 'haystack'], yard: ['earth', 'goldlawn'], wall: ['barnwood', 'logs'], roofs: [0] },
      { id: 'family-homes', label: 'Family homes', blurb: 'Cream clapboard and brick, pies cooling on the sills and a long table set outside', fence: ['picket', 'splitrail'], yard: ['goldlawn', 'flagstone'], wall: ['clapboard', 'brick'], roofs: [1] },
      { id: 'autumn-woods', label: 'Autumn woods', blurb: 'Log cabins and fieldstone under drifts of fallen leaves and split rails', fence: ['splitrail', 'cornshock'], yard: ['leaves'], wall: ['logs', 'fieldstone'], roofs: [2] },
      { id: 'pie-bakery', label: 'Pie bakery', blurb: 'Brick ovens, striped awnings and pies by the dozen behind white pickets', fence: ['picket'], yard: ['flagstone', 'goldlawn'], wall: ['brick', 'clapboard'], roofs: [3] },
    ],
    auto: ['harvest-farm', 'family-homes', 'autumn-woods', 'pie-bakery'],
    // Finished work is the harvest brought in: a pumpkin, a squash, an ear of corn, each kind of
    // work its own. An open PR's gourd is still green on the vine. The glyph is a floral-heart leaf, which
    // none of the village's ✿, the site's ⚐, the elves' ✦, Halloween's ☻, the harbour's ❂, the
    // farm's ♣ or the open issues' ⚑ is.
    finished: {
      one: 'gourd', many: 'gourds', place: 'harvest patch', glyph: '\u2767', grow: 'Bring in the harvest for pull requests',
      names: {
        fix: 'Pumpkin', feature: 'Corn stalk', refactor: 'Butternut squash', docs: 'Wheat sheaf', test: 'Cranberries',
        ui: 'Indian corn', infra: 'Acorn squash', data: 'Corn cob', perf: 'Crookneck squash', review: 'Bottle gourd',
        research: 'Sweet potato', misc: 'Warty gourd',
      },
    },
  },
  easter: {
    label: 'Easter and spring',
    spotlights: [{ id: 'egg', label: 'Painted egg' }, { id: 'tulip', label: 'Tulip' }, { id: 'chick', label: 'Chick' }, { id: 'lamb', label: 'Lamb' }, { id: 'bunny', label: 'Bunny' }],
    dims: {
      // Tulips in a bed, a clipped hedge starred with blossom, a rail hung with painted eggs, and a white picket.
      fence: ['tulips', 'hedge', 'eggrail', 'picket'],
      yard: ['blossom', 'meadow', 'earth', 'flagstone'],
      wall: ['clapboard', 'skyboard', 'logs', 'fieldstone', 'brick'],
      // Paint for the roofs, doors and awnings: lilac, butter, mint and rose, in four families of
      // three (PAINT_FAMILIES in the pack's buildings).
      roofs: 4,
    },
    subthemes: [
      { id: 'egg-hunt-garden', label: 'Egg hunt garden', blurb: 'Eggs tucked in the grass and hedges, a basket by the gate', fence: ['hedge', 'eggrail'], yard: ['blossom', 'meadow'], wall: ['clapboard', 'skyboard'], roofs: [0] },
      { id: 'pastel-cottages', label: 'Pastel cottages', blurb: 'Houses in soft pastel paint with spring wreaths on the doors', fence: ['picket', 'hedge'], yard: ['meadow', 'blossom'], wall: ['skyboard', 'clapboard'], roofs: [1] },
      { id: 'tulip-farm', label: 'Tulip farm', blurb: 'Rows of tulips and a windmill turning above them', fence: ['tulips', 'picket'], yard: ['earth', 'meadow'], wall: ['brick', 'clapboard'], roofs: [3] },
      { id: 'spring-market', label: 'Spring market', blurb: 'Stalls of flowers, eggs and hot cross buns under striped awnings', fence: ['eggrail', 'picket'], yard: ['flagstone', 'meadow'], wall: ['clapboard', 'brick'], roofs: [2] },
      { id: 'chapel-green', label: 'Chapel green', blurb: 'A small chapel on a green, lilies by the door and a sunrise to come', fence: ['picket', 'hedge'], yard: ['flagstone', 'blossom'], wall: ['fieldstone', 'logs'], roofs: [0] },
    ],
    auto: ['egg-hunt-garden', 'pastel-cottages', 'tulip-farm', 'spring-market', 'chapel-green'],
    // Finished work is a painted egg, or a spring flower for some kinds of work. An open PR's is
    // still undyed. The glyph is a flower with a stem, which none of the village's ✿, the site's ⚐,
    // the elves' ✦, Halloween's ☻, the harbour's ❂, the farm's ♣, Thanksgiving's ❧, New Year's
    // ✶ or the open issues' ⚑ is.
    finished: {
      one: 'egg', many: 'eggs', place: 'egg basket', glyph: '\u2698', grow: 'Hide eggs for pull requests',
      names: {
        fix: 'Striped egg', feature: 'Tulip', refactor: 'Zigzag egg', docs: 'Hyacinth', test: 'Clutch of eggs',
        ui: 'Polka-dot egg', infra: 'Egg in a nest', data: 'Checkered egg', perf: 'Chick', review: 'Ribboned egg',
        research: 'Crocus', misc: 'Speckled egg',
      },
    },
  },
  'new-years-eve': {
    label: "New Year's Eve",
    spotlights: [{ id: 'firework', label: 'Firework' }, { id: 'party-hat', label: 'Party hat' }, { id: 'champagne', label: 'Champagne flute' }, { id: 'clock', label: 'Midnight clock' }, { id: 'disco', label: 'Disco ball' }],
    dims: {
      // Bunting, string lights, velvet rope on gilt stanchions, and balloons tied to posts.
      fence: ['bunting', 'lights', 'velvetrope', 'balloons'],
      yard: ['confetti', 'nightlawn', 'dancefloor', 'snow'],
      wall: ['midnight', 'stucco', 'nightbrick', 'marble', 'logs'],
      // Paint for the roofs, doors and awnings: magenta, gold, teal and violet, in four families
      // of three (PAINT_FAMILIES in the pack's buildings).
      roofs: 4,
    },
    subthemes: [
      { id: 'rooftop-party', label: 'Rooftop party', blurb: 'Party lights and a rooftop dance floor, balloons tied to the rails', fence: ['lights', 'balloons'], yard: ['dancefloor', 'confetti'], wall: ['nightbrick', 'midnight'], roofs: [0] },
      { id: 'midnight-square', label: 'Midnight square', blurb: 'A clock tower counting down, bunting across the street and confetti underfoot', fence: ['bunting', 'velvetrope'], yard: ['confetti'], wall: ['stucco', 'nightbrick'], roofs: [1] },
      { id: 'cosy-cabin', label: 'Cosy cabin', blurb: 'A quiet night in the snow: logs, a string of lights and sparklers by the door', fence: ['lights', 'bunting'], yard: ['snow', 'nightlawn'], wall: ['logs', 'midnight'], roofs: [2] },
      { id: 'ballroom', label: 'Ballroom', blurb: 'A grand hall of marble and gilt, chandeliers in every window and a band on the stage', fence: ['velvetrope'], yard: ['dancefloor'], wall: ['marble', 'stucco'], roofs: [3] },
    ],
    auto: ['rooftop-party', 'midnight-square', 'cosy-cabin', 'ballroom'],
    // Everybody wears a party hat, in their own colour.
    outfit: { hat: 'partyhat' },
    // Finished work is a sparkler or a party popper going off, each kind of work its own. An open
    // PR's is not lit yet. The glyph is a six-pointed black star, a spark, which none of the
    // village's ✿, the site's ⚐, the elves' ✦, Halloween's ☻, the harbour's ❂, the farm's ♣,
    // Thanksgiving's ❧ or the open issues' ⚑ is.
    finished: {
      one: 'sparkler', many: 'sparklers', place: 'celebration', glyph: '\u2736', grow: 'Light sparklers for pull requests',
      names: {
        fix: 'Sparkler', feature: 'Roman candle', refactor: 'Party popper', docs: 'Party horn', test: 'Sparkler bunch',
        ui: 'Pinwheel', infra: 'Confetti cannon', data: 'Noisemaker', perf: 'Rocket', review: 'Firework fountain',
        research: 'Wishing lantern', misc: 'Party hat',
      },
    },
  },
  'independence-day': {
    label: 'Independence Day',
    spotlights: [{ id: 'flag', label: 'Stars and stripes' }, { id: 'firework', label: 'Firework' }, { id: 'bell', label: 'Liberty bell' }, { id: 'melon', label: 'Watermelon' }, { id: 'sparkler', label: 'Sparkler' }],
    dims: {
      // Flagpoles with a rope strung between, hay bales for the picnic, rails hung with bunting, and a white picket.
      fence: ['flagposts', 'haystack', 'bunting', 'picket'],
      yard: ['confetti', 'lawn', 'shingle', 'sidewalk'],
      wall: ['clapboard', 'redbarn', 'logs', 'fieldstone', 'brick'],
      // Paint for the roofs, doors and awnings: Old Glory red, navy, sky blue and gold, in four
      // families of three (PAINT_FAMILIES in the pack's buildings).
      roofs: 4,
    },
    subthemes: [
      { id: 'main-street', label: 'Main street parade', blurb: 'Brick fronts and white clapboard, a flagpole at every door and a banner across the street', fence: ['flagposts', 'bunting'], yard: ['sidewalk', 'confetti'], wall: ['brick', 'clapboard'], roofs: [0] },
      { id: 'picnic-park', label: 'Picnic park', blurb: 'Red barn pavilions on a mown lawn, hay bales to sit on and watermelon on the grass', fence: ['haystack', 'picket'], yard: ['lawn', 'confetti'], wall: ['redbarn', 'logs'], roofs: [1] },
      { id: 'lakeside', label: 'Lakeside fireworks', blurb: 'Log cabins and stone boathouses on the shingle, bunting along the water and rockets waiting', fence: ['bunting', 'flagposts'], yard: ['shingle', 'lawn'], wall: ['logs', 'fieldstone'], roofs: [2] },
      { id: 'porch-town', label: 'Small-town porches', blurb: 'White clapboard with a flag on every porch rail, apple pie on the sill and a picket fence', fence: ['picket', 'bunting'], yard: ['lawn', 'sidewalk'], wall: ['clapboard', 'brick'], roofs: [3] },
    ],
    auto: ['main-street', 'picnic-park', 'lakeside', 'porch-town'],
    // Finished work is a flag, a firework or a picnic thing, each kind of work its own. An open PR's
    // is not lit yet. The glyph is a black star (the four-pointed ✦ is the elves'), which none of
    // the village's ✿, the site's ⚐, Halloween's ☻, the harbour's ❂, the farm's ♣, Thanksgiving's ❧,
    // New Year's ✶ or the open issues' ⚑ is.
    finished: {
      one: 'flag', many: 'flags', place: 'flag bed', glyph: '\u2605', grow: 'Fly flags and light fireworks for pull requests',
      names: {
        fix: 'Flag', feature: 'Rocket', refactor: 'Pinwheel', docs: 'Scroll', test: 'Sparkler bunch',
        ui: 'Bunting', infra: 'Barbecue grill', data: 'Star', perf: 'Roman candle', review: 'Liberty bell',
        research: 'Popsicle', misc: 'Lemonade',
      },
    },
  },
  holi: {
    label: 'Holi',
    spotlights: [{ id: 'pichkari', label: 'Pichkari' }, { id: 'gulal', label: 'Plate of gulal' }, { id: 'marigold', label: 'Marigold' }, { id: 'handprint', label: 'Handprint' }, { id: 'water-balloon', label: 'Water balloon' }],
    dims: {
      // Whitewashed low walls splashed with colour, marigold garlands strung between posts, bamboo
      // poles lashed with cloth, and a stack of logs for the bonfire.
      fence: ['colourwall', 'garland', 'bamboo', 'logstack'],
      yard: ['powder', 'petals', 'courtyard', 'ashfloor'],
      wall: ['whitewash', 'pinkwash', 'yellowwash', 'bluewash', 'sandstone'],
      // Paint for the roofs, doors and awnings: magenta, saffron, marigold and blue, in four
      // families of three (PAINT_FAMILIES in the pack's buildings).
      roofs: 4,
    },
    subthemes: [
      { id: 'colour-lanes', label: 'Colour lanes', blurb: 'Walls and roads splashed pink, green, yellow and blue, with clouds of gulal in the air', fence: ['colourwall', 'bamboo'], yard: ['powder'], wall: ['whitewash', 'pinkwash', 'yellowwash', 'bluewash'], roofs: [0] },
      { id: 'flower-holi', label: 'Flower Holi', blurb: 'Petals underfoot, garlands of marigold and rose strung from every post', fence: ['garland', 'bamboo'], yard: ['petals'], wall: ['whitewash', 'yellowwash'], roofs: [2] },
      { id: 'bonfire-square', label: 'Bonfire square', blurb: 'A stack of logs ready for the Holika Dahan fire, lit at night', fence: ['logstack', 'bamboo'], yard: ['ashfloor', 'courtyard'], wall: ['sandstone', 'whitewash'], roofs: [1] },
      { id: 'courtyard-homes', label: 'Courtyard homes', blurb: 'Flat rooftops and open courtyards, with colour on every wall and balcony', fence: ['colourwall', 'garland'], yard: ['courtyard', 'powder'], wall: ['sandstone', 'pinkwash', 'bluewash'], roofs: [3] },
    ],
    auto: ['colour-lanes', 'flower-holi', 'bonfire-square', 'courtyard-homes'],
    // Everybody is in white, splashed with colour (see the 'gulal' top).
    outfit: { hat: 'none', top: 'gulal' },
    // Finished work is a pot of gulal, each kind of work its own shape of pot. An open PR's pot is
    // still covered with a cloth. The glyph is a sixteen-pointed asterisk, a splash, which none of
    // the village's ✿, the site's ⚐, the elves' ✦, Halloween's ☻, the harbour's ❂, the farm's ♣,
    // Thanksgiving's ❧, New Year's ✶ or the open issues' ⚑ is.
    finished: {
      one: 'pot of gulal', many: 'pots of gulal', place: 'colour stall', glyph: '\u273A', grow: 'Fill pots of gulal for pull requests',
      names: {
        fix: 'Matka', feature: 'Tall urn', refactor: 'Squat handi', docs: 'Banded jar', test: 'Trio of cups',
        ui: 'Painted pot', infra: 'Thali heap', data: 'Stacked pots', perf: 'Surahi', review: 'Footed bowl',
        research: 'Spilling jug', misc: 'Little pot',
      },
    },
  },
  eid: {
    label: 'Eid',
    spotlights: [{ id: 'crescent', label: 'Crescent and star' }, { id: 'fanous', label: 'Fanous lantern' }, { id: 'dates', label: 'Dates' }, { id: 'maamoul', label: "Ma'amoul" }, { id: 'palm', label: 'Palm' }],
    dims: {
      // Lantern posts, a low whitewashed wall banded in tile, a carved lattice screen, and a
      // string-light garland of crescents and stars.
      fence: ['lanterns', 'lowwall', 'lattice', 'garland'],
      yard: ['sand', 'garden', 'courtyard', 'mosaic'],
      wall: ['whitewash', 'sandstone', 'tilework', 'clay', 'screen'],
      // Paint for the roofs, doors and awnings: teal, gold, deep blue and rose, in four families
      // of three (PAINT_FAMILIES in the pack's buildings).
      roofs: 4,
    },
    subthemes: [
      { id: 'lantern-souk', label: 'Lantern souk', blurb: 'Arcaded stalls of lanterns, sweets and textiles under strings of lights', fence: ['lanterns', 'garland'], yard: ['sand', 'courtyard'], wall: ['sandstone', 'screen'], roofs: [1] },
      { id: 'courtyard-homes', label: 'Courtyard homes', blurb: 'Whitewashed walls round tiled courtyards, a fountain and a lamp in every one', fence: ['lowwall', 'lattice'], yard: ['mosaic', 'courtyard'], wall: ['whitewash', 'tilework'], roofs: [0] },
      { id: 'night-garden', label: 'Night garden', blurb: 'Palms and string lights over lawn, a crescent hung above the square', fence: ['garland', 'lanterns'], yard: ['garden'], wall: ['whitewash', 'clay'], roofs: [2] },
      { id: 'sweets-street', label: 'Sweets street', blurb: "Bakeries of ma'amoul and kahk, trays of dates and families visiting", fence: ['lattice', 'lowwall'], yard: ['courtyard', 'sand'], wall: ['clay', 'sandstone'], roofs: [3] },
    ],
    auto: ['lantern-souk', 'courtyard-homes', 'night-garden', 'sweets-street'],
    // Finished work is a fanous, the festival lantern, each kind of work its own shape. An open
    // PR's is not lit yet. The glyph is a white sun with rays, which none of the other themes'
    // glyphs (✿ ⚐ ✦ ☻ ❂ ♣ ❧ ✶ or the open issues' ⚑) is.
    finished: {
      one: 'lantern', many: 'lanterns', place: 'lantern bed', glyph: '\u263c', grow: 'Light lanterns for pull requests',
      names: {
        fix: 'Round fanous', feature: 'Tall fanous', refactor: 'Hexagonal fanous', docs: 'Paper lantern', test: 'Candle lantern',
        ui: 'Star lantern', infra: 'Brass lantern', data: 'Lattice lantern', perf: 'Teardrop lantern', review: 'Hanging lantern',
        research: 'Glass lantern', misc: 'Small fanous',
      },
    },
  },
  hanukkah: {
    label: 'Hanukkah',
    spotlights: [{ id: 'hanukkiah', label: 'Hanukkiah' }, { id: 'dreidel', label: 'Dreidel' }, { id: 'gelt', label: 'Gelt' }, { id: 'sufganiyah', label: 'Sufganiyah' }, { id: 'latke', label: 'Latkes' }],
    dims: {
      // Candle posts, a low whitewashed wall, a lattice screen and a string of blue-and-white bunting.
      fence: ['candleposts', 'lowwall', 'lattice', 'bunting'],
      // Blue-grey cobbles, a winter lawn, pale snow and blue-and-white tile.
      yard: ['cobbles', 'garden', 'snow', 'tiles'],
      wall: ['whitewash', 'limestone', 'tilework', 'brick', 'screen'],
      // Paint for the roofs, doors and awnings: blue, silver, sky and navy, in four families of
      // three (PAINT_FAMILIES in the pack's buildings).
      roofs: 4,
    },
    subthemes: [
      { id: 'window-lights', label: 'Window lights', blurb: 'Homes with a hanukkiah lit in every window facing the street', fence: ['lowwall', 'candleposts'], yard: ['cobbles', 'garden'], wall: ['whitewash', 'limestone'], roofs: [0] },
      { id: 'blue-silver-street', label: 'Blue and silver street', blurb: 'Blue-and-white bunting and lights, a large hanukkiah in the square', fence: ['bunting', 'lattice'], yard: ['tiles', 'snow'], wall: ['tilework', 'whitewash'], roofs: [2] },
      { id: 'bakery-row', label: 'Bakery row', blurb: 'Sufganiyot and latkes, warm windows over the counters', fence: ['lattice', 'lowwall'], yard: ['cobbles', 'tiles'], wall: ['brick', 'limestone'], roofs: [3] },
      { id: 'dreidel-courtyard', label: 'Dreidel courtyard', blurb: "Children's games, gelt and lanterns in a snowy courtyard", fence: ['candleposts', 'bunting'], yard: ['snow', 'garden'], wall: ['screen', 'whitewash'], roofs: [1] },
    ],
    auto: ['window-lights', 'blue-silver-street', 'bakery-row', 'dreidel-courtyard'],
    // Finished work is a candle, each kind of work its own shape, with a dreidel for tests. An
    // open PR's is not lit yet. The glyph is an eight-petalled snowflake, which none of the other themes'
    // glyphs (✿ ⚐ ✦ ☻ ❂ ♣ ❧ ✶ ☼ ★ or the open issues' ⚑) is.
    finished: {
      one: 'candle', many: 'candles', place: 'candle bed', glyph: '\u2742', grow: 'Light candles for pull requests',
      names: {
        fix: 'Tall candle', feature: 'Fat candle', refactor: 'Twisted candle', docs: 'Taper', test: 'Dreidel',
        ui: 'Blue candle', infra: 'Candle in a holder', data: 'Striped candle', perf: 'Slim candle', review: 'Shammash',
        research: 'Beeswax candle', misc: 'Little candle',
      },
    },
  },
  christmas: {
    label: 'Christmas',
    spotlights: [{ id: 'tree', label: 'Christmas tree' }, { id: 'present', label: 'Wrapped present' }, { id: 'candycane', label: 'Candy cane' }, { id: 'snowman', label: 'Snowman' }, { id: 'wreath', label: 'Wreath' }],
    dims: {
      // Pine-rail fences hung with lights, a snowed-over low wall, candy canes and a garland of
      // holly and baubles.
      fence: ['lights', 'snowwall', 'candycane', 'holly'],
      yard: ['snow', 'market', 'frost', 'ginger'],
      wall: ['planks', 'logs', 'gingerbread', 'icing', 'stone'],
      // Paint for the roofs, doors and awnings: red, green, gold and candy pink, in four families
      // of three (PAINT_FAMILIES in the pack's buildings).
      roofs: 4,
    },
    subthemes: [
      { id: 'christmas-market', label: 'Christmas market', blurb: 'Wooden stalls of mulled wine and gingerbread under strings of lights', fence: ['lights', 'holly'], yard: ['market', 'snow'], wall: ['planks'], roofs: [0] },
      { id: 'snowy-cottages', label: 'Snowy cottages', blurb: 'Deep snow, smoke from every chimney and a candle in each window', fence: ['snowwall', 'lights'], yard: ['snow', 'frost'], wall: ['logs', 'stone'], roofs: [1] },
      { id: 'santas-workshop', label: "Santa's workshop", blurb: 'Toymakers, a sleigh by the door and presents piled to the eaves', fence: ['lights', 'candycane'], yard: ['snow', 'market'], wall: ['planks', 'logs'], roofs: [2] },
      { id: 'gingerbread-lane', label: 'Gingerbread lane', blurb: 'Sweet-coloured houses behind candy-cane fences', fence: ['candycane', 'holly'], yard: ['ginger', 'frost'], wall: ['gingerbread', 'icing'], roofs: [3] },
      { id: 'carol-chapel', label: "Carol singers' chapel", blurb: 'A small church with a lit star over the door and a nativity in the yard', fence: ['holly', 'snowwall'], yard: ['frost', 'snow'], wall: ['stone', 'icing'], roofs: [1, 0] },
    ],
    auto: ['christmas-market', 'snowy-cottages', 'santas-workshop', 'gingerbread-lane', 'carol-chapel'],
    // Finished work is a wrapped present: a different shape for each kind of work, the ribbon in
    // the pull request's colour. An open PR's is still being wrapped. The glyph is a snowflake,
    // which none of the other themes' glyphs (✿ ⚐ ✦ ☻ ❂ ♣ ❧ ✶ ⚘ ✸ ★ ✺ ☼ or the open issues' ⚑) is.
    finished: {
      one: 'present', many: 'presents', place: 'present pile', glyph: '\u2744', grow: 'Wrap presents for pull requests',
      names: {
        fix: 'Ribboned box', feature: 'Tall box', refactor: 'Round tin', docs: 'Flat parcel', test: 'Spotted box',
        ui: 'Star-topped box', infra: 'Toy chest', data: 'Plaid box', perf: 'Streamer box', review: 'Stocking',
        research: 'Snow globe', misc: 'Gift sack',
      },
    },
  },
  'lunar-new-year': {
    label: 'Lunar New Year',
    spotlights: [{ id: 'lantern', label: 'Red lantern' }, { id: 'firecracker', label: 'Firecrackers' }, { id: 'envelope', label: 'Red envelope' }, { id: 'blossom', label: 'Plum blossom' }, { id: 'tangerine', label: 'Mandarins' }],
    dims: {
      // Red lantern posts, a low whitewashed wall banded in red and gold, a carved lattice, and a
      // garland of blossom and gold.
      fence: ['lanterns', 'lowwall', 'lattice', 'garland'],
      yard: ['flagstone', 'garden', 'brick', 'jadetile'],
      wall: ['whitewash', 'greybrick', 'lacquer', 'rammed', 'lattice'],
      // Paint for the roofs, doors and awnings: red, gold, jade and crimson, in four families of
      // three (PAINT_FAMILIES in the pack's buildings).
      roofs: 4,
    },
    subthemes: [
      { id: 'lantern-street', label: 'Lantern street', blurb: 'Rows of red lanterns strung over the lane, glowing after dark', fence: ['lanterns', 'garland'], yard: ['flagstone', 'brick'], wall: ['lacquer', 'whitewash'], roofs: [0] },
      { id: 'temple-fair', label: 'Temple fair', blurb: 'Stalls, snacks and a stage for the lion dance, gold on every awning', fence: ['lanterns', 'lattice'], yard: ['brick', 'flagstone'], wall: ['lattice', 'rammed'], roofs: [1] },
      { id: 'blossom-garden', label: 'Blossom garden', blurb: 'Plum blossom over green lawn, pale walls and jade-tile paths', fence: ['garland', 'lowwall'], yard: ['garden', 'jadetile'], wall: ['whitewash', 'greybrick'], roofs: [2] },
      { id: 'family-courtyard', label: 'Family courtyard', blurb: 'Homes round a courtyard with red couplets on every door', fence: ['lowwall', 'lattice'], yard: ['brick', 'jadetile'], wall: ['greybrick', 'lacquer'], roofs: [3] },
    ],
    auto: ['lantern-street', 'temple-fair', 'blossom-garden', 'family-courtyard'],
    // Finished work is a red lantern, each kind of work its own shape. An open PR's is not lit yet.
    // The glyph is a black diamond with a white cross, the shape of a fu pasted on a door, which none
    // of the other themes' glyphs (✿ ⚐ ✦ ☻ ❂ ♣ ❧ ⚘ ✶ ★ ☼ or the open issues' ⚑) is.
    finished: {
      one: 'lantern', many: 'lanterns', place: 'lantern bed', glyph: '\u2756', grow: 'Hang lanterns for pull requests',
      names: {
        fix: 'Round lantern', feature: 'Tall lantern', refactor: 'Hexagonal lantern', docs: 'Paper lantern', test: 'Candle lantern',
        ui: 'Star lantern', infra: 'Gold-bound lantern', data: 'Lattice lantern', perf: 'Teardrop lantern', review: 'Hanging lantern',
        research: 'Silk lantern', misc: 'Small lantern',
      },
    },
  },
  'neon-city': {
    label: 'Neon city',
    spotlights: [{ id: 'sign', label: 'Neon sign' }, { id: 'drone', label: 'Drone' }, { id: 'noodles', label: 'Noodle bowl' }, { id: 'hologram', label: 'Hologram' }, { id: 'umbrella', label: 'Umbrella' }],
    dims: {
      // Neon tube rails, chain-link, concrete barriers and a hologram fence of posts and light.
      fence: ['tubes', 'chainlink', 'barrier', 'hologram'],
      yard: ['wet-asphalt', 'concrete', 'paving', 'rooftop'],
      // The village's five, by name: its buildings and rooms are what draw them, so a name here
      // has to mean what it does there. The pack's dusk pass turns them all to indigo.
      wall: ['plaster', 'wood', 'stone', 'brick', 'timber'],
      // Paint for the roofs, awnings and signs, in four families of three: pink, cyan, violet, amber.
      roofs: 4,
    },
    subthemes: [
      { id: 'noodle-market', label: 'Noodle market', blurb: 'Steaming stalls under paper lanterns and pink neon, wet paving underfoot', fence: ['tubes', 'chainlink'], yard: ['wet-asphalt', 'paving'], wall: ['brick', 'timber'], roofs: [0] },
      { id: 'arcade-row', label: 'Arcade row', blurb: 'Flashing signs, cabinets in the windows and violet light on the glass', fence: ['tubes', 'hologram'], yard: ['wet-asphalt', 'concrete'], wall: ['plaster', 'wood'], roofs: [2] },
      { id: 'data-centre', label: 'Data centre', blurb: 'Windowless concrete, cooling vents and rows of cyan blinking lights', fence: ['barrier', 'chainlink'], yard: ['concrete'], wall: ['stone', 'plaster'], roofs: [1] },
      { id: 'rooftop-gardens', label: 'Rooftop gardens', blurb: 'Greenery on a concrete deck under strings of amber lights', fence: ['hologram', 'chainlink'], yard: ['rooftop'], wall: ['stone', 'brick'], roofs: [3] },
      { id: 'transit-hub', label: 'Transit hub', blurb: 'Steel and glass stations under rails, barriers and cyan signage', fence: ['barrier', 'tubes'], yard: ['concrete', 'paving'], wall: ['stone', 'plaster'], roofs: [1, 2] },
    ],
    auto: ['noodle-market', 'arcade-row', 'data-centre', 'rooftop-gardens', 'transit-hub'],
    // Finished work is a neon sign on a post, each kind of work its own shape. An open PR's tube
    // is not switched on yet. The glyph is a lozenge, which none of the other themes' glyphs
    // (✿ ⚐ ✦ ☻ ❂ ♣ ❧ ✶ ☼ ✺ or the open issues' ⚑) is.
    finished: {
      one: 'sign', many: 'signs', place: 'sign row', glyph: '\u25c8', grow: 'Light neon signs for pull requests',
      names: {
        fix: 'Warning sign', feature: 'Arrow sign', refactor: 'Loop sign', docs: 'Menu board', test: 'Check sign',
        ui: 'Star sign', infra: 'Gear sign', data: 'Grid sign', perf: 'Bolt sign', review: 'Eye sign',
        research: 'Question sign', misc: 'Small sign',
      },
    },
  },
  diwali: {
    label: 'Diwali',
    spotlights: [{ id: 'diya', label: 'Diya' }, { id: 'rangoli', label: 'Rangoli' }, { id: 'marigold', label: 'Marigold garland' }, { id: 'kandil', label: 'Akash kandil' }, { id: 'mithai', label: 'Mithai' }],
    dims: {
      // Posts hung with akash kandil lanterns, a low wall with a diya in every niche, a carved jali
      // screen, and a garland of marigolds.
      fence: ['lanterns', 'lowwall', 'lattice', 'garland'],
      yard: ['stone', 'garden', 'courtyard', 'indigo'],
      wall: ['whitewash', 'sandstone', 'tilework', 'clay', 'screen'],
      // Paint for the roofs, doors and awnings: magenta, marigold, blue and peacock, in four
      // families of three (PAINT_FAMILIES in the pack's buildings).
      roofs: 4,
    },
    subthemes: [
      { id: 'diya-homes', label: 'Diya-lit homes', blurb: 'Lamps along every ledge and step, glowing at dusk', fence: ['lowwall', 'lanterns'], yard: ['stone', 'courtyard'], wall: ['whitewash', 'clay'], roofs: [1] },
      { id: 'rangoli-courtyards', label: 'Rangoli courtyards', blurb: 'A rangoli in each yard, a different pattern for every folder', fence: ['lowwall', 'lattice'], yard: ['indigo', 'courtyard'], wall: ['whitewash', 'tilework'], roofs: [0] },
      { id: 'lantern-bazaar', label: 'Lantern bazaar', blurb: 'Stalls of lanterns, mithai and flowers under strings of lights', fence: ['lanterns', 'garland'], yard: ['stone', 'courtyard'], wall: ['sandstone', 'screen'], roofs: [3] },
      { id: 'marigold-haveli', label: 'Marigold haveli', blurb: 'Grand houses hung with marigold toran garlands', fence: ['garland', 'lattice'], yard: ['garden', 'stone'], wall: ['sandstone', 'whitewash'], roofs: [2] },
    ],
    auto: ['diya-homes', 'rangoli-courtyards', 'lantern-bazaar', 'marigold-haveli'],
    // Finished work is a diya, each kind of work its own lamp. An open PR's is not lit yet. The
    // glyph is a black sun, which none of the other themes' glyphs is.
    finished: {
      one: 'diya', many: 'diyas', place: 'diya bed', glyph: '\u2600', grow: 'Light diyas for pull requests',
      names: {
        fix: 'Clay diya', feature: 'Brass deepam', refactor: 'Pair of diyas', docs: 'Leaf boat', test: 'Small diya',
        ui: 'Rangoli diya', infra: 'Thali diya', data: 'Many-wick lamp', perf: 'Tall flame', review: 'Hanging lamp',
        research: 'Jar candle', misc: 'Diya and petal',
      },
    },
  },
  'labor-day': {
    label: 'Labor Day',
    spotlights: [{ id: 'banner', label: 'Banner' }, { id: 'hammer', label: 'Hammer' }, { id: 'loaf', label: 'Fresh loaf' }, { id: 'pail', label: 'Lunch pail' }, { id: 'gear', label: 'Gear' }],
    dims: {
      // Banner poles hung with plain cloth, sawhorses and planks, a rail of bunting, and stacked crates.
      fence: ['bannerposts', 'sawhorses', 'bunting', 'crates'],
      yard: ['picnic', 'meadow', 'gravel', 'cobbles'],
      wall: ['brick', 'clapboard', 'planks', 'plaster', 'sheet'],
      // Paint for the roofs, doors and awnings: navy, brick red, forest green, mustard, charcoal,
      // teal and rust, in four families of three (PAINT_FAMILIES in the pack's buildings).
      roofs: 4,
    },
    subthemes: [
      { id: 'parade-route', label: 'Parade route', blurb: 'Brick halls on a cobbled street, banners on poles and a procession of trades coming down it', fence: ['bannerposts', 'bunting'], yard: ['cobbles', 'meadow'], wall: ['brick', 'clapboard'], roofs: [0] },
      { id: 'picnic-green', label: 'Picnic green', blurb: 'Gingham blankets, trestle tables and a grill on a green at the end of summer', fence: ['bunting', 'crates'], yard: ['picnic', 'meadow'], wall: ['clapboard', 'plaster'], roofs: [1] },
      { id: 'builders-yard', label: "Builders' yard", blurb: 'Carpenters and bricklayers at rest: lumber stacks, sawhorses and a workshop with its doors open', fence: ['sawhorses', 'crates'], yard: ['gravel', 'cobbles'], wall: ['planks', 'sheet'], roofs: [2] },
      { id: 'bakers-row', label: "Bakers' row", blurb: 'Bakeries and market stalls on one street, bread cooling in every window', fence: ['crates', 'bannerposts'], yard: ['cobbles', 'picnic'], wall: ['plaster', 'brick', 'planks'], roofs: [3] },
    ],
    auto: ['parade-route', 'picnic-green', 'builders-yard', 'bakers-row'],
    // Finished work is a tool laid out on the bench, a different trade's for each kind of work: a
    // wrench, a hammer, a handsaw, a ledger, a spirit level, a paintbrush, a shovel, a sheaf of
    // wheat, a loaf, a stethoscope, a lunch pail. An open PR's is not in use yet: the same tool in
    // grey. The glyph is hammer and pick, which none of the other themes' glyphs (✿ ⚐ ✦ ☻ ❂ ♣ ❧
    // ✶ ★ ✺ ☼ or the open issues' ⚑) is.
    finished: {
      one: 'tool', many: 'tools', place: 'tool bench', glyph: '\u2692', grow: 'Lay out tools for pull requests',
      names: {
        fix: 'Wrench', feature: 'Hammer', refactor: 'Handsaw', docs: 'Ledger', test: 'Spirit level',
        ui: 'Paintbrush', infra: 'Shovel', data: 'Wheat sheaf', perf: 'Fresh loaf', review: 'Stethoscope',
        research: 'Lunch pail', misc: 'Iced tea',
      },
    },
  },
  'space-colony': {
    label: 'Space colony',
    spotlights: [{ id: 'dome', label: 'Habitat dome' }, { id: 'rover', label: 'Rover' }, { id: 'rocket', label: 'Rocket' }, { id: 'dish', label: 'Radar dish' }, { id: 'helmet', label: 'Spacesuit helmet' }],
    dims: {
      // Perimeter beacons, a hazard-striped guard rail, wire mesh and a row of solar panels.
      fence: ['beacons', 'rail', 'mesh', 'panels'],
      // Red regolith, landing-pad plating, dark basalt from the mine and a dome garden.
      yard: ['regolith', 'pad', 'ore', 'garden'],
      wall: ['hull', 'brick', 'plating', 'glass', 'greenhouse'],
      // Paint for the roofs, hatches and awnings: five families of three (PAINT_FAMILIES in the
      // pack's buildings).
      roofs: 5,
    },
    subthemes: [
      { id: 'habitat-domes', label: 'Habitat domes', blurb: 'Pressurised glass domes with gardens under them, ringed by solar panels', fence: ['panels', 'beacons'], yard: ['regolith', 'garden'], wall: ['hull', 'glass'], roofs: [0] },
      { id: 'mining-outpost', label: 'Mining outpost', blurb: 'Drill rigs, ore carts and cranes on dark basalt, behind a striped rail', fence: ['rail', 'mesh'], yard: ['ore', 'regolith'], wall: ['brick', 'plating'], roofs: [1] },
      { id: 'hydroponics-ring', label: 'Hydroponics ring', blurb: 'Greenhouses glowing green, racks of crops under grow lights', fence: ['mesh', 'beacons'], yard: ['garden'], wall: ['greenhouse', 'glass'], roofs: [2] },
      { id: 'launch-site', label: 'Launch site', blurb: 'Rockets on their pads between gantries and beacons', fence: ['rail', 'beacons'], yard: ['pad', 'regolith'], wall: ['plating', 'hull'], roofs: [3] },
      { id: 'research-station', label: 'Research station', blurb: 'Antennas, radar dishes and labs on a bare plateau', fence: ['panels', 'mesh'], yard: ['pad', 'ore'], wall: ['hull', 'plating'], roofs: [4] },
    ],
    auto: ['habitat-domes', 'mining-outpost', 'hydroponics-ring', 'launch-site', 'research-station'],
    // Finished work is a beacon or a crystal sample, each kind of work its own. An open PR's is
    // not lit yet. The glyph is a diamond within a diamond, a cut sample, which none of the other
    // themes' glyphs (✿ ⚐ ✦ ☻ ❂ ♣ ❧ ⚘ ✶ ★ ✺ ☼ or the open issues' ⚑) is.
    finished: {
      one: 'sample', many: 'samples', place: 'sample bay', glyph: '\u25c8', grow: 'Light beacons and collect samples for pull requests',
      names: {
        fix: 'Warning beacon', feature: 'Mast beacon', refactor: 'Crystal cluster', docs: 'Sample jar', test: 'Test shard',
        ui: 'Cut gem', infra: 'Relay mast', data: 'Core sample tray', perf: 'Spire crystal', review: 'Gantry beacon',
        research: 'Specimen dome', misc: 'Sample cube',
      },
    },
  },
  pride: {
    label: 'Pride',
    spotlights: [{ id: 'flag', label: 'Rainbow flag' }, { id: 'heart', label: 'Rainbow heart' }, { id: 'rainbow', label: 'Rainbow' }, { id: 'balloons', label: 'Balloons' }, { id: 'megaphone', label: 'Megaphone' }],
    dims: {
      // Flagpoles with a rope strung between, rails hung with rainbow bunting, a rail tied with
      // ribbons, and a white picket with a ribbon along its top.
      fence: ['flagposts', 'bunting', 'ribbons', 'picket'],
      yard: ['confetti', 'lawn', 'boardwalk', 'plaza'],
      wall: ['clapboard', 'brick', 'painted', 'stucco', 'fieldstone'],
      // Paint for the roofs, doors and awnings: one family per flag, so a folder's buildings are
      // painted in its own flag's colours and fly it (FLAGS in the pack's buildings, in this order).
      roofs: 8,
    },
    // One per flag: each folder flies its own, so the village is a whole community.
    subthemes: [
      { id: 'progress', label: 'Progress pride', blurb: 'The rainbow with the chevron at its hoist on every pole, and the parade coming down main street', fence: ['flagposts', 'bunting'], yard: ['plaza', 'confetti'], wall: ['brick', 'painted'], roofs: [0] },
      { id: 'transgender', label: 'Transgender', blurb: 'Light blue, pink and white on every porch, and a picnic on the lawn', fence: ['picket', 'ribbons'], yard: ['lawn', 'confetti'], wall: ['clapboard', 'stucco'], roofs: [1] },
      { id: 'bisexual', label: 'Bisexual', blurb: 'Magenta, lavender and blue bunting over brick fronts', fence: ['bunting', 'flagposts'], yard: ['plaza', 'lawn'], wall: ['brick', 'clapboard'], roofs: [2] },
      { id: 'lesbian', label: 'Lesbian', blurb: 'Orange, white and pink down a boardwalk by the water', fence: ['ribbons', 'bunting'], yard: ['boardwalk', 'confetti'], wall: ['painted', 'fieldstone'], roofs: [3] },
      { id: 'nonbinary', label: 'Nonbinary', blurb: 'Yellow, white, purple and black flying over stucco and stone', fence: ['flagposts', 'ribbons'], yard: ['confetti', 'plaza'], wall: ['stucco', 'fieldstone'], roofs: [4] },
      { id: 'pansexual', label: 'Pansexual', blurb: 'Pink, yellow and blue, the brightest street on the parade route', fence: ['bunting', 'picket'], yard: ['confetti', 'lawn'], wall: ['painted', 'clapboard'], roofs: [5] },
      { id: 'asexual', label: 'Asexual', blurb: 'Black, grey, white and purple over a quiet garden of stone and lawn', fence: ['picket', 'flagposts'], yard: ['lawn', 'boardwalk'], wall: ['fieldstone', 'stucco'], roofs: [6] },
      { id: 'intersex', label: 'Intersex', blurb: 'A purple ring on yellow at every door, on the plaza by the stage', fence: ['ribbons', 'picket'], yard: ['plaza', 'boardwalk'], wall: ['stucco', 'brick'], roofs: [7] },
    ],
    auto: ['progress', 'transgender', 'bisexual', 'lesbian', 'nonbinary', 'pansexual', 'asexual', 'intersex'],
    // Finished work is a small flag planted in rows, as the construction site plants survey flags:
    // each kind of work its own shape of flag, in the pull request's colour. An open PR's is still
    // furled: the same flag in grey. The glyph is a heart, which none of the other themes' glyphs
    // (✿ ⚐ ✦ ☻ ❂ ♣ ❧ ⚘ ✶ ★ ✺ ☼ ❂ ❄ ❖ ◈ ☀ ⚒ or the open issues' ⚑) is.
    finished: {
      one: 'flag', many: 'flags', place: 'flag row', glyph: '\u2665', grow: 'Plant pride flags for pull requests',
      names: {
        fix: 'Flag', feature: 'Swallowtail', refactor: 'Pennant', docs: 'Banner', test: 'Flag trio',
        ui: 'Bunting', infra: 'Windsock', data: 'Square flag', perf: 'Streamer', review: 'Heart flag',
        research: 'Balloon', misc: 'Pinwheel',
      },
    },
  },
}

export const THEME_IDS = Object.keys(THEMES)

/** A known theme's id: `id` itself, or the default for anything else. */
export const themeOf = (id) => (typeof id === 'string' && Object.hasOwn(THEMES, id) ? id : DEFAULT_THEME)

/** A theme's sub-theme by id, or null if it has none by that name. */
export function recipeOf(theme, sub) {
  return THEMES[themeOf(theme)].subthemes.find((s) => s.id === sub) || null
}

/**
 * A look: one sub-theme of one theme, `{ theme, sub }`, which is what a folder picks for itself.
 * True only for a look that exists, so a saved pick naming a theme that went away is ignored.
 */
export function isLook(l) {
  return Boolean(l && typeof l === 'object' && typeof l.theme === 'string' && Object.hasOwn(THEMES, l.theme) && recipeOf(l.theme, l.sub))
}

/**
 * The sub-theme a folder wears within `theme`: the first of `choices` that is one of its
 * sub-themes (the whole village's pick), else one handed out by a hash of its name.
 */
export function subthemeFor(name, theme, ...choices) {
  const t = themeOf(theme)
  for (const c of choices) if (typeof c === 'string' && recipeOf(t, c)) return c
  return pick(rngFor(`subtheme:${t}:${name}`), THEMES[t].auto)
}

/** How many markers every theme brings for spotlights, so each picker has a full row to choose from. */
export const SPOTLIGHT_MARKERS = 5

/** A theme's spotlight markers; see Theme. */
export const spotlightMarkers = (theme) => THEMES[themeOf(theme)].spotlights

/**
 * The marker a spotlight shows, `{ theme, id }`: the one picked, from any theme, if it still
 * exists, else the first marker of `plotTheme`, the theme the villager's own plot wears.
 */
export function markerFor(pick, plotTheme) {
  if (pick && typeof pick.theme === 'string' && Object.hasOwn(THEMES, pick.theme) && THEMES[pick.theme].spotlights.some((m) => m.id === pick.marker)) {
    return { theme: pick.theme, id: pick.marker }
  }
  const theme = themeOf(plotTheme)
  return { theme, id: THEMES[theme].spotlights[0].id }
}

/** The words for finished work in a theme; see Finished. */
export const finishedWords = (theme) => THEMES[themeOf(theme)].finished

/** What a theme calls its plots' landmarks, tier by tier: the village's words if it has none of its own. */
export const landmarkWords = (theme) => THEMES[themeOf(theme)].landmark ?? THEMES[DEFAULT_THEME].landmark

/** What one finished thread's flower (FLOWER_KINDS[kind]) is called in a theme: a daisy, a pennant. */
export function finishedName(theme, kind) {
  const k = FLOWER_KINDS[kind] || FLOWER_KINDS[0]
  return finishedWords(theme).names?.[k.work] ?? k.name
}

/**
 * Work clothes. A theme with an outfit puts every villager in it: the hat and top by name, and
 * `vest`, which of its colours, from the sub-theme or else from the villager's own shirt. Anything
 * else about the villager (face, hair, glasses) is left as it was.
 */
export function dress(look, theme, sub) {
  const t = THEMES[themeOf(theme)]
  const o = t.outfit
  if (!o) return look
  const own = recipeOf(theme, sub)?.outfit
  const out = { ...look }
  if (o.hat) out.hat = HATS.indexOf(o.hat)
  if (o.top) out.top = TOPS.indexOf(o.top)
  // The theme's first colour mostly, its second for one in three: everyone in one colour reads
  // as a uniform rather than a crew. A sub-theme that names one puts its whole plot in it.
  out.vest = own?.vest ?? (look.shirt % 3 === 2 ? 1 : 0)
  return out
}
