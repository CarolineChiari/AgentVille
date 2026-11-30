// The one place colours live. Sprites, tints and plot accents all read from here, so a new
// season or theme is a palette swap rather than a code change.

export const TILE_PX = 16

/** A plot's lawn: fresh (the default), deep and golden. A repo's style picks one. */
const YARD_TONES = [
  ['#86c264', '#7dba5c', '#90ca6d'],
  ['#7cbe6c', '#73b564', '#88c878'],
  ['#9cc463', '#93bb5b', '#a7cc6e'],
]
/** Each lawn's greens in a sunny patch and a lush one, one for one; see src/render/ground.js. */
const YARD_SUNNY = [
  ['#92c860', '#89c058', '#9cd069'],
  ['#88c468', '#7fbb60', '#94ce74'],
  ['#a8ca5f', '#9fc157', '#b3d26a'],
]
const YARD_LUSH = [
  ['#78b662', '#6fae5a', '#82be6b'],
  ['#6eb26a', '#65a962', '#7abc76'],
  ['#8eb861', '#85af59', '#99c06c'],
]

export const PALETTE = {
  outline: '#2a2233',
  eye: '#221c2b',
  blush: '#f09a92',
  shoe: '#4a3428',
  shoes: ['#4a3428', '#2b2730', '#9a6f45'], // brown, black, tan
  skin: ['#f6d2b0', '#e2aa7c', '#b97a4f', '#7d4f33'],
  // The first five of each are the originals; the rest came later (see lookFor).
  hair: ['#3a2618', '#7a4424', '#d19b47', '#e8e0d0', '#b8433f', '#231c1f', '#d0763a', '#8a6fc0'],
  cloth: ['#4f7fbf', '#c3524a', '#5a9c52', '#d7b440', '#8a5cb4', '#dd7d45', '#3fa7a0', '#e07aa0', '#ece6d6', '#5b5f6b'],
  pants: ['#3f4a6b', '#5b4636', '#4b5a3c', '#8a7a62', '#2f3340'],
  hat: '#e6c36d',
  hatBand: '#b3453b',
  metal: '#a8aeb8',
  metalDark: '#6b7079',

  wood: '#9a6a3e',
  woodDark: '#6b4527',
  woodLight: '#bf8a55',
  plaster: '#efe3c8',
  plasterShade: '#d8c8a6',
  stone: '#a7a39c',
  stoneDark: '#7c7872',
  stoneLight: '#c8c4bb',
  thatch: '#d4ac52',
  thatchDark: '#a07a30',
  // Red, blue, green, brown, slate grey, terracotta, teal, plum. A plot's houses share a family
  // of three of them (ROOF_FAMILIES in buildings.js).
  roof: ['#c0503f', '#5d73a8', '#6f9450', '#8c6848', '#6a6570', '#c9773f', '#4f8a86', '#8a4d6b'],
  brick: '#b35a42',
  brickDark: '#8e4330',
  mortar: '#d6c2a2',
  slate: '#5d6574',
  glass: '#a8d8e0',
  glassLight: '#e0f4f6',
  barnGreen: '#6d8a5e',
  window: '#3d4e72',
  windowShine: '#8fa4c9',
  windowLit: '#ffd873',
  windowLitCore: '#fff4c2',
  door: '#7a4b2a',
  dirt: '#9b7652',
  dirtDark: '#7a5a3c',
  soil: '#6e4e34',
  crop: '#7cc050',
  cropDark: '#4f8f36',
  white: '#fbf8ef',

  grass: ['#78b857', '#6daf4f', '#83c262', '#62a347'],
  // The same four greens in a sunny patch and a lush one; see src/render/ground.js.
  grassSunny: ['#88c05a', '#7eb752', '#95ca68', '#70a94a'],
  grassLush: ['#68aa52', '#5ea04a', '#73b65d', '#529442'],
  yard: YARD_TONES[0],
  yardTones: YARD_TONES,
  yardSunny: YARD_SUNNY,
  yardLush: YARD_LUSH,
  path: '#d4b483',
  pathDark: '#b4925f',
  pathLight: '#e2c697',
  plaza: '#c9c2b4',
  plazaDark: '#a39c8f',
  plazaLight: '#ddd7cb',
  fence: '#c49a64',
  fenceDark: '#8c6a40',
  leaf: '#4f9a45',
  leafDark: '#357a33',
  leafLight: '#72b85d',
  pine: '#2f7050',
  pineDark: '#1f5139',
  fruit: '#e0503f',
  trunk: '#6f4a2d',
  flower: ['#f06a92', '#f5d94e', '#ffffff', '#9a7cf0', '#ff9f43', '#7fc8f0'],
  pebble: '#b8b2a6',
  trail: '#c4a06c', // earth worn bare by feet: softer and darker than the road
  trailDark: '#a88556',
  trailLight: '#d3b280',
  birch: '#ece6d6',
  birchMark: '#4a4545',
  birchLeaf: '#a3cf5c',
  birchLeafDark: '#7fb046',
  autumn: ['#e8913a', '#c7612c', '#f4b84c'], // leaf, shade, highlight
  willow: '#7cad49',
  willowDark: '#5a8a36',
  willowLight: '#9dc764',
  moss: '#6f9a3e',
  mushroom: ['#d9463b', '#b07a4a'], // a red cap, a brown one
  reed: '#7a9a3e',
  reedHead: '#6e4a2c',
  berry: '#5b6fd6',
  lampGlow: '#ffc86e', // the warm pool a lit window or lamp throws at night
  water: '#5a93cf',
  waterDeep: '#4677b4', // along the north bank, where the ground shades the pond
  waterLight: '#8cbde8', // ripples and shallows
  waterGlint: '#e8f5ff',
  shore: '#9a8659', // wet mud at the water's edge
  lily: '#5aa04a',
  lilyDark: '#3d7b36',

  bed: '#8b6445',
  bedDark: '#74523a',
  bedHole: '#5e412c',
  bedEdge: '#a57a4e',
  pollen: '#f7d64a',
  petalWhite: '#f7f5ee',
  glitter: '#fff3b0',
  paper: '#f6f0dc',
  pin: '#d9443a',
  seed: '#6b4426',
  cactus: '#5f9a4c',

  shadow: '#18122047', // 28% alpha
  interior: '#3a2a24',
  // Wear and tear (see weathering.js): what paint fades towards as a building ages, and the
  // grime that stains and streaks its walls.
  dust: '#a39a88',
  grime: '#5b5342',
  void: '#4e8a3c', // outside the map: more countryside

  // The arrival square: its portal, the runes that wake it, and the mosaic round its foot.
  portal: '#5fd8e8',
  portalDeep: '#3d6fd6',
  portalAbyss: '#231f6e', // the far end of the vortex
  crystal: '#8fe9f5',
  crystalDark: '#3f8fb8',
  portalCore: '#e8fdff',
  rune: '#6fa9b3', // carved into stone, unlit
  runeGlow: '#a8f6ff',
  sandstone: '#d9c7a0',
  sandstoneDark: '#b8a47c',
  cobbleSlate: '#7c8494',
  cobbleSlateDark: '#5f6676',
  inlay: '#e6c257', // the gold star at the portal's foot
  blossom: '#f4a6c1', // cherry blossom
  blossomDark: '#d97a9f',
  blossomLight: '#fcd6e3',
  pigeon: '#9a9fae',
  pigeonDark: '#6c7080',
  pigeonNeck: '#6fa89a', // the green-and-purple sheen on a pigeon's neck
  bird: '#3b3645',
  smoke: '#f2eff5',
  smokeShade: '#aaa5b4', // the underside of a puff, so smoke shows against pale paths too
  cloudShadow: '#6f86a8', // multiplied over the ground, so a blue-grey shade rather than grey
  rain: '#8fb4e8', // a streak of rain, drawn straight onto the canvas
  snow: '#f4f8ff', // a flake, and the white edge snow leaves
  leafGold: '#e0a23a', // the leaves that drift down in autumn
  leafRust: '#c4622d',
  leafRed: '#a8322a',
  dusk: '#ff9a5a', // the warm light at sunrise and sunset, multiplied over everything

  // Drawn straight onto the canvas by the renderer rather than into a sprite.
  highlight: '#ffffff', // under a hovered flower
  glitterGlow: '#ffe278', // the pulse under an open PR's bud
  failGlow: '#ff5a4a', // the same pulse when the PR's checks are failing
  labelInk: '#1c1624', // the halo round a plot's name
  // The arrow over a spotlit villager: a pink no status badge, flower or accent reads as, so it only ever means "this one".
  spotlight: '#ff4fc8',
  spotlightLight: '#ffb3ea',

  // ---------- the construction theme (src/render/themes/construction/) ----------
  // Work gear. Hard hats are yellow for most, then white, orange, blue and green. Hi-vis yellow is
  // a yellow-green, as the real thing is: a plain yellow vest read as a T-shirt.
  hardHat: ['#f4c20d', '#f2efe6', '#f07a1f', '#3f78c8', '#4fa14a'],
  hiVis: ['#d6ee2c', '#f4781c'], // yellow, orange
  reflective: '#e4eaee', // the silver bands round a vest
  // Site buildings and machines (construction/buildings.js).
  // Machine paint: yellow, amber, orange, burnt orange, red, maroon, blue, navy, sky blue. A plot's
  // machines, cabins and containers share a family of three (PAINT_FAMILIES there).
  sitePaint: ['#f2b62a', '#d9921c', '#ea7428', '#c4581f', '#cc4136', '#96302e', '#3b72bf', '#2b4d8a', '#6d9fd8'],
  cladWhite: '#dfe2dc', // a site cabin's white: greyer than paint, so it reads as sheet steel
  concrete: '#bab7ae',
  concreteDark: '#8f8c84',
  concreteLight: '#d6d3ca',
  steel: '#6f7c8c', // structural steel: bluer than the village's metal, so beams read as beams
  steelDark: '#4a5462',
  steelLight: '#9eabba',
  osb: '#d9ae66', // oriented strand board, the sheathing on a timber frame
  osbFleck: '#b3843f',
  houseWrap: '#eef0f1',
  wrapPrint: '#5f8fcc', // the maker's name printed along house-wrap
  rebar: '#8a4e2f',
  rust: '#a5552e',
  rustDark: '#7b3d21',
  tarp: '#3d7cc9',
  rubber: '#3c3b42', // tracks and tyres: a grey dark enough to be rubber, lighter than the outline
  // Site ground, roads and fences (construction/ground.js).
  // A plot's ground by its yard tone: gravel, dirt, sand, a poured slab. Each is its base, shade,
  // light and deepest colour; then the same in a dry patch and a damp one, one for one (see
  // src/render/ground.js). Only the ground is drawn in these, or the patches would recolour it too.
  siteGround: [
    ['#a9a397', '#8f897d', '#c2bcb0', '#76716a'],
    ['#a57a52', '#8c6443', '#b98f66', '#735037'],
    ['#dcc38c', '#c9ad76', '#e9d5a4', '#b39460'],
    ['#b8b7b0', '#a6a59e', '#c9c8c1', '#8e8d87'],
  ],
  siteGroundSunny: [
    ['#b0aca2', '#969288', '#c9c5bb', '#7f7a73'],
    ['#a98560', '#936f4e', '#ba9a77', '#7b5a41'],
    ['#dcca9e', '#cab587', '#e9dbb6', '#b49d71'],
    ['#c0bfba', '#aeada8', '#d1d0cb', '#969691'],
  ],
  siteGroundLush: [
    ['#a09889', '#857d71', '#b9b1a2', '#6a655f'],
    ['#996d47', '#805738', '#b68152', '#66432d'],
    ['#dbb976', '#c7a261', '#e9cc8d', '#af884d'],
    ['#aeaca3', '#9b9a92', '#bfbdb4', '#83827b'],
  ],
  asphalt: '#56585d',
  asphaltLight: '#6a6c71', // the aggregate showing through
  asphaltDark: '#48494e',
  tarSeal: '#313135', // a crack or a patch's seam, sealed with tar
  kerb: '#b1afa7',
  roadPaint: '#c7c3b4', // a white line, faded
  // Scaffold boards laid for a walkway: paler than the village's timber, and darker and redder
  // than building sand, or a walkway across sand all but vanished.
  plank: '#c2995c',
  plankDark: '#936c3e',
  plankLight: '#d8b476',
  heras: '#cfd5da', // galvanised tube
  herasDark: '#8d959d',
  hoarding: '#3f6fb4',
  hoardingDark: '#2d538c',
  hoardingLight: '#5a88c8',
  barrierRed: '#d8433a',
  barrierRedDark: '#a5302a',
  barrierRedLight: '#ee6d60',
  safetyOrange: '#f36b1c',
  safetyOrangeDark: '#c24e14',
  puddle: '#6f8ba3',
  puddleLight: '#a6bfd2', // the sky in it
  hose: '#e0b22e',
  hoseDark: '#b3861c',
  pipe: '#c8683a', // plastic drainage pipe
  pipeDark: '#9a4a26',
  pipeLight: '#e39264', // the shine along its top
  sack: '#d8cdb4',
  sackDark: '#b0a488',

  // ---------- the elvish theme (src/render/themes/elvish/) ----------
  // Elf-silver, for circlets, filigree railings and a lantern's frame. Not the village's `metal`,
  // a grey tool-steel: mithril has to read as bright work against pale stone and pale bark.
  mithril: '#d6dde6',
  mithrilDark: '#97a2b0',
  mithrilLight: '#f0f5fa',
  // Travelling cloaks: greenleaf and twilight, the two an elvish villager wears over its shirt.
  elfCloak: ['#5c7a63', '#67699c'],
  // Elvish buildings (elvish/buildings.js).
  // Living wood: a tree still growing, so warmer and greener than the village's felled `wood`.
  livewood: '#8a6a4a',
  livewoodDark: '#5a4330',
  livewoodLight: '#ad8a62',
  barkMoss: '#6d8a58', // the green in the bark's furrows
  // Carved white stone. Paler than the village's plaster, which read as a rendered cottage wall.
  paleStone: '#e4e1d5',
  paleStoneDark: '#b7b3a4',
  paleStoneLight: '#f5f3ec',
  carving: '#9ba49f', // the shadow inside a carved line, cool against the stone's warm white
  // Woven leaf-and-withy panels, the fifth wall material.
  weave: '#9ab86a',
  weaveDark: '#6e8c46',
  weaveLight: '#bdd68d',
  vine: '#4e7a3e', // the cord an elf makes of a living creeper: darker than a leaf, and woodier
  vineLight: '#79a85a',
  // Roofs and paint: leaf green, moonlit silver-blue, mallorn gold, twilight violet, then deep
  // green, pale silver, amber and dusk rose. A plot's buildings share a family of three.
  elfRoof: ['#4f8f52', '#6f8fc0', '#d9ae4a', '#8a6aa8', '#37684a', '#aebdd4', '#bf8434', '#c08298'],
  lanternGlow: '#ffeab0', // the light inside a lantern's glass, warmer than a lit window's
  // Elvish ground, ways and fences (elvish/ground.js).
  // A plot's ground by its yard tone: a flowering glade, deep moss, leaf loam, pale river sand.
  // Each is its base, shade, light and deepest; then the same dry and damp, one for one (see
  // src/render/ground.js). Only the ground is drawn in these, or the patches would recolour it.
  elfGround: [
    ['#7fb85c', '#6ca84b', '#95c972', '#5a8e42'],
    ['#5f9061', '#4e7d53', '#78a578', '#3d6544'],
    ['#b8935d', '#9f7b49', '#d0ac73', '#7e5f39'],
    ['#d9d7c9', '#c1beae', '#ebe9de', '#a29f90'],
  ],
  elfGroundSunny: [
    ['#8dc25f', '#7ab24e', '#a3d375', '#679845'],
    ['#6e9a60', '#5d8752', '#87af77', '#4c6f43'],
    ['#c4a067', '#ab8853', '#dcb97d', '#8a6c43'],
    ['#e2dfce', '#cac6b3', '#f2f0e3', '#aba795'],
  ],
  elfGroundLush: [
    ['#6fab58', '#5c9b47', '#85bc6e', '#4a813e'],
    ['#4f8563', '#3e7255', '#689a7a', '#2d5a46'],
    ['#a5875a', '#8c6f46', '#bda070', '#6b5336'],
    ['#c8c9c2', '#b0b0a7', '#dadbd7', '#919189'],
  ],
  // The paved way round a plot: pale stones fitted close, moss in the seams.
  wayStone: '#c8c4b6',
  wayStoneDark: '#a29e90',
  wayStoneLight: '#dedbd0',
  waySeam: '#8a8678',
  wayMoss: '#7f9a5e',
  // Stepping stones, for the footpaths inside a plot: cooler and lighter than the way's, so a
  // path reads as its own thing where it leaves the road.
  stepStone: '#cfd3cb',
  stepStoneDark: '#a3a79f',
  stepStoneLight: '#e7eae3',
  // Fences: a woven withy hurdle, a briar in flower, filigree, and low runestones.
  withy: '#c6a06a',
  withyDark: '#96754a',
  withyLight: '#dcbb87',
  briarThorn: '#7b5a3c',
  briarBloom: '#f2d3e0',
  runestone: '#9aa0a4',
  runestoneDark: '#70767b',
  runestoneLight: '#c2c7cb',
  // What lies about under the trees.
  fern: '#5d9a4a',
  fernDark: '#3f7334',
  glowCap: '#8fd8e8', // toadstools that glow faintly blue, even by day
  glowCapStem: '#e4ecd8',
  petalFall: '#f3d7e2',
  petalFallDark: '#d4a9be',
  shard: '#9fe0ea', // a splinter of the crystal the halls are glazed with
  shardDark: '#5fa3b8',
  acorn: '#a9743f',

  // ---------- the Halloween theme (src/render/themes/halloween/) ----------
  // Costume. A witch's hat is felt-black whoever wears it: a villager's own hat colour on it read
  // as a party hat rather than a witch's. The capes come in two, so a plot reads as one party.
  felt: '#2c2438',
  feltLight: '#473b5c',
  feltBand: '#e2892b', // the ribbon round the crown
  cape: ['#58306e', '#8c2233'], // a witch's purple, a vampire's crimson
  // Halloween buildings (halloween/buildings.js).
  // Dark weatherboard, blue-violet in the moonlight rather than grey: a neutral grey house read
  // as unpainted rather than as a house the night has got into.
  clapboard: '#4a4257',
  clapboardDark: '#332d43',
  clapboardLight: '#615873',
  // Churchyard granite: cooler and bluer than the village's `stone`, which reads as a warm cottage.
  graveStone: '#8d8a93',
  graveStoneDark: '#63616b',
  graveStoneLight: '#b0adb6',
  sootBrick: '#6e3f40',
  sootBrickDark: '#4d2b2d',
  sootMortar: '#5b5560',
  daub: '#cfc3a8', // the pale plaster between a hovel's crooked timbers
  daubShade: '#a99d84',
  hovelBeam: '#3e3128',
  scallop: '#5c4a52', // fish-scale shingles, the thing that says gabled manor at a glance
  scallopDark: '#40323a',
  scallopLight: '#77626c',
  // Roofs and paint: pumpkin orange, witch's purple, poison green, bone, blood red, midnight
  // blue, candy pink, moon yellow. A plot's buildings share a family of three (ROOF_FAMILIES).
  hallowRoof: ['#e07a26', '#6a3c94', '#57a83f', '#ded4bb', '#9c2f33', '#39406e', '#e07ba8', '#f0c64a'],
  // Pumpkins, of which there is no shortage.
  pumpkin: '#e2751f',
  pumpkinDark: '#b4520f',
  pumpkinLight: '#f59a3c',
  pumpkinRib: '#c3621a',
  gourd: '#e9d9a8', // the pale gourds and turnips among them
  jackGlow: '#ffd05e', // candlelight behind a carved face
  jackCore: '#fff2c4',
  stalk: '#5f7a33',
  stalkDark: '#425524',
  bine: '#7a8f3c', // the vine a pumpkin grows on, drier and yellower than a leaf
  straw: '#d9b567',
  strawDark: '#a8863f',
  strawLight: '#eed497',
  husk: '#c2a15e', // dried corn leaves
  huskDark: '#8e7238',
  web: '#e6e3ee',
  webDim: '#a7a3b5',
  // Wrought iron: blacker than the village's tool-steel `metal`, so railings read as iron at 1x.
  ironBar: '#3c3a46',
  ironBarLight: '#5d5a6a',
  boneWhite: '#e3dac2',
  boneShade: '#b4a98d',
  candleFlame: '#ffbb46',
  // The green that means something is brewing: a cauldron, a kiln, the gap in a boarded window.
  // Never a window's own light, which stays the village's warm yellow: a lit window has to mean
  // the same thing in every theme.
  poison: '#7ce05a',
  poisonDeep: '#3f8a32',
  batWing: '#2b2733',
  batWingLight: '#464055',
  crow: '#241f2c',
  crowBeak: '#c9a13a',
  // Halloween ground, lanes and fences (halloween/ground.js).
  // A plot's ground by its yard tone: frosted grass, leaf mould, turf with fog lying on it, and
  // the old flags of a forecourt. Each is its base, shade, light and deepest; then the same in a
  // dry patch and a damp one, one for one (see src/render/ground.js). Only the ground is drawn in
  // these, or the patches would repaint whatever else used them.
  hallowGround: [
    ['#6f8069', '#5e6e5a', '#879680', '#4b5849'],
    ['#6b4f3a', '#56402f', '#856450', '#40301f'],
    ['#7d8a86', '#6a7773', '#96a29d', '#57625f'],
    ['#6a6570', '#575360', '#837e8b', '#454250'],
  ],
  hallowGroundSunny: [
    ['#7a8a6a', '#69785b', '#93a082', '#55624a'],
    ['#78583e', '#624833', '#916e55', '#4a3623'],
    ['#8a948a', '#768077', '#a3ada1', '#636c63'],
    ['#75707a', '#615d69', '#8e8994', '#4f4b59'],
  ],
  hallowGroundLush: [
    ['#5f7562', '#506553', '#768a77', '#3f5044'],
    ['#5c4636', '#48372b', '#735949', '#35291c'],
    ['#6e817e', '#5c6e6b', '#879992', '#4b5957'],
    ['#5e5c68', '#4c4a58', '#767384', '#3c3a48'],
  ],
  // The lane round a plot: old setts, dark and damp, with the leaves blown into their seams. Well
  // darker than the flagstone forecourt a plot can be paved in, or the two ran together and a
  // plot looked like more lane.
  cobble: '#494653',
  cobbleDark: '#37343f',
  cobbleLight: '#65616f',
  cobbleSeam: '#2b2932',
  // Fallen leaves, which are everywhere in this theme: russet, rust, gold and dun.
  fallen: ['#c9662a', '#a8452a', '#d99a3a', '#8a5a2a'],
  // Bare autumn wood: a dead bough is greyer and colder than the village's living `trunk`.
  deadBark: '#4e4239',
  deadBarkDark: '#362d27',
  deadBarkLight: '#6d5c4e',
  candyRed: '#e0464f',
  candyGreen: '#57b06a',
  wrapper: '#f0eadc',

  // ---------- the seaside theme (src/render/themes/seaside/) ----------
  // Costume. A sou'wester is the same oiled cloth as the coat under it, so both take the crew's
  // colour rather than the villager's own hat colour: a sou'wester in somebody's favourite blue
  // read as a bonnet. Yellow for most crews, navy for the boatyard's.
  oilskin: ['#e3a832', '#2f5379'],
  // Seaside buildings (seaside/buildings.js).
  // Clinker boarding: overlapping planks painted against the salt, each board's lip in shadow.
  clinker: '#9db9c4',
  clinkerDark: '#71909d',
  clinkerLight: '#c6d8de',
  limewash: '#f2ece0', // whitewashed walls, lime over rubble stone
  limewashShade: '#d3cabb',
  tarboard: '#3b3a42', // boarding tarred black, which is what a net loft is
  tarboardLight: '#55545f',
  seastone: '#9a9384', // rough shore stone, warmer and coarser than the village's `stone`
  seastoneDark: '#736d61',
  seastoneLight: '#bdb7a8',
  corrugated: '#8d9aa0', // galvanised sheet on a boat shed, going at the edges
  corrugatedDark: '#616e74',
  corrugatedLight: '#b2bfc4',
  // Paint: cobalt, harbour red, buoy yellow, mint, gull white, coral, slate blue, teal. A plot's
  // buildings share a family of three of them (PAINT_FAMILIES in seaside/buildings.js).
  harbourPaint: ['#2f6fae', '#c4483d', '#edb63c', '#5fb79c', '#eceee8', '#e4806b', '#46586e', '#2f8b8a'],
  // Timber that has been in the weather: bleached driftwood, and the tarred stuff below the tide.
  driftwood: '#b6a892',
  driftwoodDark: '#8a7d6a',
  driftwoodLight: '#d3c8b6',
  pitch: '#2b282e', // tar on a hull's bottom and on a groyne's baulks
  rope: '#cbab6f',
  ropeDark: '#9e8149',
  ropeLight: '#e3ca97',
  netTwine: '#d9d2bd', // net drying on a fence, paler and finer than the rope that hangs it
  netTwineDark: '#a89f88',
  sailCloth: '#eee8d8', // sails, awnings and the tarpaulin over a hull
  sailClothShade: '#cbc3ae',
  brass: '#c9a24a', // lamp fittings, a bell, the ring on a mooring post
  brassDark: '#96742d',
  // Buoys and floats: red, orange, white and blue, as a harbour's really are.
  buoy: ['#d2483a', '#e8792c', '#eceee8', '#2f7fae'],
  // Shells, on the fences, in the ground and on the strand.
  shellWhite: '#f3ece0',
  shellShade: '#d1c4af',
  shellPink: '#e8c3b4',
  shellGrit: '#e8dbc2', // broken shell in the sand, which is half of what sand is here
  // Weed: green wrack still wet, and the brown stuff dried along the tide line.
  seaweed: '#4f6136',
  seaweedDark: '#36452a',
  wrack: '#7d6534',
  wrackDark: '#57451f',
  // A gull, which is the bird here: white with a grey mantle and black wingtips.
  gull: '#f0f0ea',
  gullGrey: '#a9b2b8',
  gullDark: '#3a3f44',
  gullBeak: '#e8a83c',
  // Port and starboard, on the harbour light and on a hull's bow.
  lampGreen: '#3fb05f',
  lampRed: '#e0453f',
  // A lighthouse's lamp, and the beam it throws: the beam is drawn at a third alpha, so the sea
  // and the sky still show through it rather than it reading as a solid white wedge.
  lens: '#ffe9a8',
  lensCore: '#fffae6',
  beamGlow: '#fff2c055',
  // Seaside ground, ways and fences (seaside/ground.js).
  // A plot's ground by its yard tone: dry sand, shingle, boardwalk decking, and the wet flags of
  // a quay. Each is its base, shade, light and deepest; then the same in a dry patch and a damp
  // one, one for one (see src/render/ground.js). Only the ground is drawn in these, or the
  // patches would repaint whatever else used them.
  seaGround: [
    ['#e0cb9a', '#cbb37f', '#f1e3bb', '#b09667'],
    ['#a8a49a', '#8e8a80', '#c4c0b6', '#6f6c64'],
    ['#b39a76', '#94795a', '#cbb494', '#70593f'],
    ['#7f8a8c', '#6a7476', '#9aa4a5', '#525b5d'],
  ],
  seaGroundSunny: [
    ['#ead7a6', '#d5c08b', '#f8eec8', '#bca473'],
    ['#b4b0a4', '#9a968a', '#d0ccc0', '#7a776e'],
    ['#c0a782', '#a08665', '#d8c1a0', '#7c654a'],
    ['#8c9698', '#767f81', '#a7b0b1', '#5d6668'],
  ],
  seaGroundLush: [
    ['#cbb789', '#b6a06f', '#dccfa9', '#9c8459'],
    ['#94908a', '#7c7872', '#adaaa4', '#605d58'],
    ['#9d886a', '#806851', '#b49f83', '#604c37'],
    ['#6d7a7d', '#5a6568', '#879293', '#444e51'],
  ],
  // The way round a plot: sea-rounded cobbles set in sand, always a little wet. Rounder and
  // darker than the quay flags a plot can be paved in, or the two ran together and a plot looked
  // like more quay.
  quayCobble: '#6e7678',
  quayCobbleDark: '#555c5e',
  quayCobbleLight: '#8b9394',
  quaySeam: '#3c4243',
  // Standing seawater, in the hollows of the cobbles and in the rock pools.
  tidePool: '#5f8f92',
  tidePoolLight: '#93c2c3',
  // The strand's marks: a mooring ring's iron, and the lichen that gets onto everything ashore.
  seaIron: '#4a4d52',
  seaIronLight: '#6b6e75',
  shoreLichen: '#c2c46e',

  // ---------- the farm theme (src/render/themes/farm/) ----------
  // Work clothes. Dungarees come in denim for most crews and brown duck canvas for the market
  // garden's; the flat cap is tweed to match, so a crew reads as a crew. A cap in a villager's own
  // hat colour read as the everyday cap with its peak rather than as a flat cap.
  denim: ['#4f73a3', '#8d6b45'],
  tweed: ['#6f6454', '#5c634f'],
  // Farm buildings (farm/buildings.js).
  // Paint: barn red, tractor green, harvest yellow, sky blue, trim white, tractor orange, slate
  // and oxide. A plot's buildings share a family of three (PAINT_FAMILIES in farm/buildings.js).
  farmPaint: ['#b5413a', '#3f7d44', '#e2b43a', '#6b9ec7', '#f1ede4', '#d9722e', '#5b6472', '#8a4a36'],
  // Weatherboard left bare until it has gone silver, which is what an old farm shed is.
  weatherboard: '#a39c8c',
  weatherboardDark: '#7d7768',
  weatherboardLight: '#c2bcac',
  // Fieldstone: what came up out of the fields, warmer and rounder than the village's `stone`.
  fieldstone: '#a08f78',
  fieldstoneDark: '#77695a',
  fieldstoneLight: '#c1b29a',
  whitewash: '#f1ede2', // a byre's walls, whitewashed every spring
  whitewashShade: '#d6cfbf',
  // Corrugated tin on a grain store or a machine shed, galvanised and going at the foot.
  tin: '#9aa3a6',
  tinDark: '#6d7679',
  tinLight: '#c3cbcd',
  tinRust: '#a8683f',
  // Sawn timber for posts, frames, doors and rails: browner than the village's `wood`.
  barnTimber: '#8f6a45',
  barnTimberDark: '#664a30',
  barnTimberLight: '#b38b60',
  // Hay and straw, in bales and loose.
  hay: '#e3c46a',
  hayDark: '#b8973f',
  hayLight: '#f3de94',
  farmIron: '#4d4a47', // a pump, a tractor's works, a gate's hinges
  farmIronLight: '#716d68',
  // Polytunnel sheeting: milky rather than clear, so it is never mistaken for a window's glass.
  polythene: '#d8e4df',
  polytheneShade: '#b6c6c0',
  // The stock: white hens and brown ones with a red comb, a cow's black patches, a sheep's fleece.
  hen: '#f3ede0',
  henBrown: '#a8603a',
  henComb: '#d8453a',
  henBeak: '#e8b03c',
  cowBlack: '#2e2b2e',
  fleece: '#ece8dc',
  fleeceShade: '#c9c3b3',
  // What grows: the leaves of every crop, and an apple.
  vegLeaf: '#5f9a3e',
  vegLeafDark: '#3f7428',
  vegLeafLight: '#86bd5a',
  apple: '#c8423a',
  appleGreen: '#9cc24a',
  // Farm ground, lanes and fences (farm/ground.js).
  // A plot's ground by its yard tone: pasture, golden stubble, fresh-turned furrows and a trodden
  // farmyard. Each is its base, shade, light and deepest; then the same in a dry patch and a
  // lush one, one for one (see src/render/ground.js). Only the ground is drawn in these, or the
  // patches would repaint whatever else used them.
  farmGround: [
    ['#7fb356', '#6fa24a', '#94c46a', '#5a8c3c'],
    ['#d2b56a', '#b99a52', '#e6cd88', '#9c7f3e'],
    ['#86603f', '#6d4c31', '#a07852', '#553a25'],
    ['#a58f6c', '#8b7657', '#bca786', '#6f5d44'],
  ],
  farmGroundSunny: [
    ['#90bb58', '#80ab4c', '#a5cc6c', '#6b943e'],
    ['#dcc078', '#c4a560', '#eed796', '#a78a4b'],
    ['#936b48', '#79573a', '#ad835b', '#61442e'],
    ['#b09a77', '#968162', '#c7b291', '#7a684f'],
  ],
  farmGroundLush: [
    ['#70a852', '#619746', '#85b966', '#4c8138'],
    ['#c4a85f', '#ab8d47', '#d8c07d', '#8e7233'],
    ['#795638', '#61432b', '#936e4b', '#4a321f'],
    ['#978263', '#7d6a4e', '#ae9a7d', '#62513b'],
  ],
  // The lane round a plot: rolled hoggin, paler and yellower than any ground a plot is laid in,
  // with grit in its ruts. A darker lane ran into the furrows and a plot looked like more lane.
  farmLane: '#c2ad84',
  farmLaneDark: '#a38e66',
  farmLaneLight: '#d8c7a2',
  farmLaneEdge: '#86724f',
  // Tilth: the kitchen garden's soil, dug fine and darker than any field, so the crops stand out.
  tilth: '#6b4a31',
  tilthDark: '#573a26',
  tilthLight: '#83603f',
  tilthDeep: '#46301f',
  fenceWire: '#8f9496', // wire strands, and the barbs on them
  fenceWireDark: '#5f6466',

  // ---------- the Thanksgiving theme (src/render/themes/thanksgiving/) ----------
  // Paint and cloth for the harvest table and the houses: cranberry, burnt orange, mustard, sage,
  // cream, chestnut, plum and slate teal. A plot's buildings share a family of three (PAINT_FAMILIES
  // in thanksgiving/buildings.js).
  harvestPaint: ['#9c2f3a', '#c8621f', '#d9a02b', '#6f7f3f', '#f2e6c8', '#7a4a2e', '#6b3a52', '#4d6b6a'],
  // Clapboard siding in cream, and barn boards gone brown-red, the two walls that aren't the
  // farm's or the village's.
  clapCream: '#eadcb8',
  clapCreamDark: '#c9b98f',
  clapCreamLight: '#f6ecd0',
  barnwood: '#8a4a34',
  barnwoodDark: '#6a3324',
  barnwoodLight: '#a8664a',
  // Leaves: maple red, birch gold, oak brown. (The village's `autumn` is the orange between them.)
  mapleRed: '#b5432a',
  mapleRedDark: '#8a2f1e',
  birchGold: '#e0a32e',
  oakBrown: '#7a4e2b',
  // The harvest: cranberries, the kernels of Indian corn, a pie's crust and the fillings in it.
  cranberry: '#a3243b',
  cranberryLight: '#cf4a5e',
  kernelGold: '#f0c93c',
  kernelRed: '#8e2f2f',
  kernelPlum: '#5b3a6b',
  crust: '#d9a25e',
  crustDark: '#b47a3a',
  crustLight: '#eec37f',
  pieFilling: '#c87a24',
  squash: '#d99a45', // butternut and acorn squash: paler than a pumpkin
  squashDark: '#b0742a',
  linen: '#f3ead6', // the long table's cloth
  linenShade: '#d8ccb0',
  // Ground by yard tone: fallen leaves over grass, a golden lawn gone to hay, turned russet earth
  // and old flagstones. Each is base, shade, light and deepest; then the same in a dry patch and in
  // a lush one, one for one (see src/render/ground.js). Only the ground is drawn in these.
  harvestGround: [
    ['#a06f36', '#875a2a', '#b98a4c', '#6d4720'],
    ['#b8ab4f', '#9f9440', '#cdc366', '#857b31'],
    ['#805538', '#69442b', '#976a48', '#553622'],
    ['#aa9c88', '#918471', '#c0b39f', '#786c5c'],
  ],
  harvestGroundSunny: [
    ['#aa7732', '#916226', '#c39248', '#774f1c'],
    ['#c2b34b', '#a99c3c', '#d7cb62', '#8f832d'],
    ['#8a5d34', '#734c27', '#a17244', '#5f3e1e'],
    ['#b4a484', '#9b8c6d', '#cabb9b', '#827458'],
  ],
  harvestGroundLush: [
    ['#966b30', '#7d5624', '#af8646', '#63431a'],
    ['#aea749', '#95903a', '#c3bf60', '#7b772b'],
    ['#765132', '#5f4025', '#8d6642', '#4b321c'],
    ['#a09882', '#87806b', '#b6af99', '#6e6856'],
  ],
  // The lane round a plot: packed leaf-strewn earth, paler than the ground so the plots read.
  harvestLane: '#c9a678',
  harvestLaneDark: '#ab8a5e',
  harvestLaneLight: '#dcc194',
  harvestLaneEdge: '#8e6f47',
  // The pumpkin patch: mulched soil under straw, darker than the plot's ground so the harvest stands out.
  patchSoil: '#5e4030',
  patchSoilDark: '#4a3225',
  patchSoilLight: '#775540',
  patchSoilDeep: '#3b271c',

  // ---------- the Easter theme (src/render/themes/easter/) ----------
  // Paint and cloth for the houses and the egg basket: lilac, butter yellow, mint and rose, cream,
  // sky, peach, and a deeper violet for doors. A plot's buildings share a family of three
  // (PAINT_FAMILIES in easter/buildings.js).
  springPaint: ['#b9a2dc', '#f2dc7a', '#9fd8b8', '#f0a6b8', '#fbf3e0', '#8fc3e8', '#f6b98f', '#7f6fb0'],
  // Pastel board siding in sky blue, the one wall that isn't the village's or another theme's.
  board: '#a9cde8',
  boardDark: '#86aecd',
  boardLight: '#c6e0f3',
  // Daffodils, and the twigs a nest is made of; blossom is the village's.
  daffodil: '#f6d54a',
  twig: '#8a6a45',
  springLeaf: ['#8fcf7a', '#6fb85f', '#f9d6e0'],
  // Dyes: rose, butter, coral, lilac, mint and peach, for eggs and what lies about the grass.
  eggRose: '#e8798f',
  eggRoseLight: '#f6a9ba',
  eggYellow: '#f7e07a',
  eggCoral: '#f08a6a',
  eggLilac: '#b79be0',
  eggMint: '#8fd9b6',
  eggMintDark: '#62b58f',
  eggPeach: '#f7b88f',
  eggPeachLight: '#fcd8bd',
  eggPeachDark: '#d98f66',
  // Hot cross buns, and their icing cross.
  bun: '#c98a4a',
  bunDark: '#a0642e',
  bunLight: '#e2ad6e',
  icing: '#f6efe2',
  // Ground by yard tone: blossom-strewn grass, a fresh meadow, turned spring earth and pale
  // flagstones. Each is base, shade, light and deepest; then the same in a dry patch and in a
  // lush one, one for one (see src/render/ground.js). Only the ground is drawn in these.
  springGround: [
    ['#9fd18a', '#86bb73', '#b6e2a2', '#6ba15b'],
    ['#c3da7f', '#aac566', '#d6eb98', '#8ea84f'],
    ['#a7835f', '#8f6e4d', '#be9a75', '#745639'],
    ['#c9c4d6', '#b0aac0', '#ded9ea', '#938ca6'],
  ],
  springGroundSunny: [
    ['#a9d884', '#90c26d', '#bfe99c', '#74a954'],
    ['#cde075', '#b4cb5c', '#e0f08e', '#98b146'],
    ['#b18c58', '#997748', '#c7a46f', '#7c5e33'],
    ['#d1c9d0', '#b8aeba', '#e5deea', '#9b90a0'],
  ],
  springGroundLush: [
    ['#92c97f', '#7ab367', '#a8da96', '#609a50'],
    ['#b8d476', '#9fbe5c', '#cbe48c', '#84a046'],
    ['#9e7c5a', '#876848', '#b39069', '#6c4f33'],
    ['#bfbbcf', '#a6a2b7', '#d3cfe3', '#8a869d'],
  ],
  // The lane round a plot: pale pink-cream gravel, lighter than the grass so the plots read.
  springLane: '#ead9c4',
  springLaneDark: '#cfbca4',
  springLaneLight: '#f6ead9',
  springLaneEdge: '#b49f86',
  // The egg bed: dark loam under straw, darker than the plot's ground so the eggs stand out.
  eggBed: '#6a5240',
  eggBedDark: '#54402f',
  eggBedLight: '#826652',
  eggBedDeep: '#40301f',

  // ---------- the New Year's Eve theme (src/render/themes/new-years-eve/) ----------
  // Paint and cloth for the party: magenta, gold, teal, violet, champagne, coral, midnight blue and
  // silver. A plot's buildings share a family of three (PAINT_FAMILIES in new-years-eve/buildings.js).
  nyePaint: ['#c2287f', '#e6b030', '#1f9a9a', '#6a3fa0', '#f1e3b8', '#e0554a', '#2a3a78', '#c9d2dc'],
  // The bulbs of every string of party lights, and the wire they hang on. Bright, since they are
  // the one thing in the village that is meant to glow at night.
  nyeBulb: ['#ff4fa3', '#ffd447', '#3fe0d0', '#ff7a4d', '#8f6bff'],
  nyeWire: '#222a40',
  // Walls: midnight-blue plaster, champagne stucco and white marble. (Brick is the village's soot
  // brick and logs the farm's timber.)
  nyePlaster: '#2e3a63',
  nyePlasterDark: '#232c4d',
  nyePlasterLight: '#3e4d7e',
  nyeStucco: '#e8dcc0',
  nyeStuccoDark: '#c7b998',
  nyeStuccoLight: '#f5ecd6',
  nyeMarble: '#e9e9ef',
  nyeMarbleDark: '#b9bccb',
  nyeMarbleLight: '#fafafd',
  nyeMarbleVein: '#9aa0b8',
  // Snow on a cabin's roof and its yard, and the sparks of a sparkler, a firework and a popper.
  nyeSnow: '#eef4fb',
  nyeSnowShade: '#b9c9de',
  nyeSpark: ['#fffbe8', '#ffd54a', '#ff9a3c'],
  nyeWand: '#8b8f99', // a sparkler's steel wire, and the cone of a popper's rim
  nyeWandDark: '#5a5e6b',
  nyeFuse: '#d9c9a0',
  nyeClockFace: '#f6f0dc', // a clock face by lamplight
  nyeSky: '#141a38', // the night behind a window, and the dark between the lights
  // Ground by yard tone: confetti-strewn pavement, a night lawn, a dance floor and snow. Each is
  // base, shade, light and deepest; then the same in a dry patch and in a lush one, one for one
  // (see src/render/ground.js). Only the ground is drawn in these.
  nyeGround: [
    ['#34406e', '#2b3560', '#44527f', '#222a4c'],
    ['#2f6b5c', '#275a4d', '#3c7f6e', '#1e4a3f'],
    ['#472a6b', '#38215a', '#5d3a85', '#2c1a48'],
    ['#dfe9f4', '#c3d3e6', '#f4f9ff', '#a4b8d0'],
  ],
  nyeGroundSunny: [
    ['#3a4776', '#303c68', '#4b5a88', '#27305a'],
    ['#37735a', '#2d6249', '#458a6b', '#245240'],
    ['#4f2d72', '#3f2463', '#664091', '#321d52'],
    ['#e6eef7', '#cbdaea', '#f9fcff', '#aebfd4'],
  ],
  nyeGroundLush: [
    ['#2e3a66', '#26315a', '#3d4a78', '#1d2644'],
    ['#2a6458', '#225349', '#36766a', '#1a4339'],
    ['#412765', '#33204f', '#563680', '#291944'],
    ['#d6e2f0', '#bacbe0', '#eaf3fc', '#9bb0ca'],
  ],
  // The lane round a plot: slate-violet asphalt with silver grit, lighter than the ground so the
  // plots read at night.
  nyeLane: '#6b6fa0',
  nyeLaneDark: '#585c8a',
  nyeLaneLight: '#8286b8',
  nyeLaneEdge: '#40436a',
  // The field finished work stands in: dark violet soil, rowed.
  nyeBed: '#2a1f44',
  nyeBedDark: '#1f1633',
  nyeBedLight: '#3a2d5c',
  nyeBedDeep: '#150e26',

  // ---------- the Independence Day theme (src/render/themes/independence-day/) ----------
  // Paint for the roofs, doors and awnings: Old Glory red, navy, sky blue, gold, white, deep navy,
  // brick and straw. A plot's buildings share a family of three (PAINT_FAMILIES in
  // independence-day/buildings.js).
  paradePaint: ['#b22234', '#3c3b6e', '#4f7fb8', '#e0b03a', '#f6f2e8', '#2b2a52', '#8f2431', '#c9b27a'],
  // White clapboard, the porch rail, and the red barn: the walls that aren't the village's.
  porchWhite: '#f1efe8',
  porchWhiteDark: '#cfcabd',
  porchWhiteLight: '#fbfaf6',
  barnRed: '#a8322e',
  barnRedDark: '#7e2322',
  barnRedLight: '#c4504a',
  // The flag: its red, its blue, its white and the gold of its stars and of a sparkler.
  flagRed: '#c0262f',
  flagRedDark: '#8e1b24',
  flagBlue: '#2f4a96',
  flagBlueDark: '#223670',
  flagBlueLight: '#5b7bc4',
  flagWhite: '#f6f3ea',
  starGold: '#f2c53d',
  // A slice of watermelon on the picnic blanket.
  melonRind: '#2f7a3a',
  melonRindLight: '#7bbf5a',
  melonFlesh: '#e0414f',
  melonSeed: '#2a1d1d',
  // Ground by yard tone: a lawn trodden with confetti, a mown park lawn, lakeside shingle and
  // sidewalk slabs. Each is base, shade, light and deepest; then the same in a dry patch and in a
  // lush one, one for one (see src/render/ground.js). Only the ground is drawn in these.
  paradeGround: [
    ['#6fa04a', '#5b8a3a', '#86b862', '#477030'],
    ['#7dbb55', '#6aa844', '#93cf6c', '#538f36'],
    ['#b3a58a', '#9a8d73', '#c9bca2', '#80745c'],
    ['#b9b8b0', '#9f9e96', '#d0cfc7', '#85847d'],
  ],
  paradeGroundSunny: [
    ['#7ba84a', '#669437', '#94c25f', '#4f7a2c'],
    ['#8cc552', '#76b240', '#a3d968', '#5c9a33'],
    ['#bdae88', '#a49670', '#d3c59f', '#897c58'],
    ['#c3c1b0', '#a9a794', '#d9d7c6', '#8e8c7a'],
  ],
  paradeGroundLush: [
    ['#62984a', '#4f8338', '#77ad60', '#3d6a2f'],
    ['#6fb257', '#5d9e45', '#85c56e', '#49863a'],
    ['#a99f8a', '#908673', '#bfb5a2', '#766d5c'],
    ['#adb2ae', '#939894', '#c3c8c4', '#7a7f7b'],
  ],
  // The street round a plot: pale worn concrete, lighter than the ground so the plots read.
  paradeLane: '#c9c6bd',
  paradeLaneDark: '#aeaba2',
  paradeLaneLight: '#dedbd2',
  paradeLaneEdge: '#8d8a81',
  // The flag bed: dark mulch under straw, darker than the plot's ground so the flags stand out.
  lawnSoil: '#5a4632',
  lawnSoilDark: '#473726',
  lawnSoilLight: '#6e5740',
  lawnSoilDeep: '#392b1e',

  // ---------- the Holi theme (src/render/themes/holi/) ----------
  // Paint and cloth for the houses: magenta, green, marigold, blue, white, saffron, violet and
  // terracotta. A plot's buildings share a family of three (PAINT_FAMILIES in holi/buildings.js).
  holiPaint: ['#d6336c', '#2fa35a', '#f2a81d', '#2f6fd0', '#f7f2e6', '#ef7d22', '#7d3fb4', '#b9633f'],
  // Gulal, the coloured powder: pink, green, yellow, blue, orange and violet. It is thrown over
  // walls and lanes, heaped in pots and worn on the white of a villager's tunic.
  holiGulal: ['#ff4f9a', '#3fc46a', '#ffd23a', '#3f8cff', '#ff7a2e', '#9a5cf0'],
  // Walls: whitewash, and limewash tinted pink, yellow and blue, and warm sandstone.
  holiWhite: '#f4efe3',
  holiWhiteDark: '#d6cdb9',
  holiWhiteLight: '#fffaf0',
  holiPink: '#f3a9c4',
  holiPinkDark: '#d68aa8',
  holiPinkLight: '#fcc9dc',
  holiYellow: '#f4d56b',
  holiYellowDark: '#d4b247',
  holiYellowLight: '#fbe699',
  holiBlue: '#8db4ea',
  holiBlueDark: '#6b93cb',
  holiBlueLight: '#b2cdf4',
  holiSandstone: '#d9a779',
  holiSandstoneDark: '#b88557',
  holiSandstoneLight: '#ecc39a',
  // Marigold garlands and rose petals, and the green they are strung on.
  marigold: '#f59a1a',
  marigoldDark: '#c9700e',
  marigoldLight: '#ffc247',
  roseRed: '#d9264f',
  roseRedDark: '#a31a3a',
  // Bamboo poles, for fences and the pichkari's barrel.
  bamboo: '#b9b25a',
  bambooDark: '#8f8a3e',
  bambooLight: '#d6d07c',
  // Terracotta, for the pots gulal and water stand in.
  matka: '#c4673a',
  matkaDark: '#9c4a27',
  matkaLight: '#e08a5c',
  // Ground by yard tone: powder-dusted stone, petal-strewn earth, terracotta courtyard flags and
  // the swept ash of the bonfire square. Each is base, shade, light and deepest; then the same in
  // a dry patch and in a lush one, one for one (see src/render/ground.js). Only the ground is
  // drawn in these.
  holiGround: [
    ['#d8cdc2', '#c0b3a6', '#e9dfd5', '#a89a8d'],
    ['#c7a68f', '#ae8a74', '#dcc0aa', '#8f6f5c'],
    ['#c98b63', '#ae7249', '#dca47c', '#8c5a37'],
    ['#8d7b6c', '#75645a', '#a6958a', '#5a4b43'],
  ],
  holiGroundSunny: [
    ['#dbd1c6', '#c4b8ac', '#ebe1d8', '#aea195'],
    ['#cbac97', '#b4927e', '#dec4b0', '#977967'],
    ['#cd936e', '#b47c56', '#deaa85', '#946645'],
    ['#958476', '#7f6f66', '#ac9c92', '#665850'],
  ],
  holiGroundLush: [
    ['#c9bfb4', '#b3a69a', '#d9cfc6', '#9c8f83'],
    ['#b99a85', '#a2806c', '#cdb39e', '#856756'],
    ['#bb815c', '#a26a44', '#cd9973', '#825433'],
    ['#837264', '#6d5d54', '#9a8b80', '#54463e'],
  ],
  // The lane round a plot: pale lime-dusted earth, lighter than the ground so the plots read.
  holiLane: '#e3d3c1',
  holiLaneDark: '#c9b6a1',
  holiLaneLight: '#f1e6d8',
  holiLaneEdge: '#a58f7a',
  // The field finished work stands in: dark soil strewn with petals.
  holiBed: '#7a4a3a',
  holiBedDark: '#633a2d',
  holiBedLight: '#93604b',
  holiBedDeep: '#4d2c22',

  // ---------- the Eid theme (src/render/themes/eid/) ----------
  // Paint and cloth for the festival: teal, gold, deep blue, rose, cream, walnut, plum and palm
  // green. A plot's buildings share a family of three (PAINT_FAMILIES in eid/buildings.js).
  eidPaint: ['#1f7a6b', '#c8962e', '#2b5a8a', '#b04a62', '#f3ead2', '#6f4a2e', '#5c3a7a', '#3f8f4a'],
  // Walls: whitewash, warm sandstone, glazed tilework in blue, sun-dried clay and a carved wooden
  // screen. (The screen's wood is the farm's timber.)
  eidWhitewash: '#f1ece0',
  eidWhitewashDark: '#cfc6b2',
  eidWhitewashLight: '#faf6ec',
  eidSandstone: '#d4b68a',
  eidSandstoneDark: '#b4936a',
  eidSandstoneLight: '#e6cfa6',
  glazeBlue: '#2f6fa8',
  glazeBlueDark: '#1f4f80',
  glazeTeal: '#2a9a96',
  glazeWhite: '#e9f1ee',
  clay: '#c58a5c',
  clayDark: '#a06a42',
  clayLight: '#dba577',
  // The lanterns (fanous): brass frames and the coloured glass in them, and the candle inside.
  eidBrass: '#c79a3a',
  eidBrassDark: '#8e6a22',
  eidBrassLight: '#ecc96a',
  glowCandle: '#ffe9a0',
  // Sweets and dates: ma'amoul dusted with sugar, dates, pistachio and honey syrup.
  sugarDust: '#f6efe0',
  dateBrown: '#6b3a24',
  pistachio: '#9fb56a',
  honey: '#dea03b',
  palmGreen: '#4f8f45',
  palmGreenDark: '#366b34',
  // Ground by yard tone: pale desert sand, a garden lawn, terracotta courtyard pavers and blue
  // mosaic. Each is base, shade, light and deepest; then the same in a dry patch and in a lush
  // one, one for one (see src/render/ground.js). Only the ground is drawn in these.
  eidGround: [
    ['#dcc592', '#c3aa75', '#ecd8ab', '#a48c5c'],
    ['#7da651', '#678e40', '#92bb66', '#527530'],
    ['#c27a52', '#a8643f', '#d68f66', '#8a4f2f'],
    ['#4d86b0', '#3b6e96', '#68a0c6', '#2c5578'],
  ],
  eidGroundSunny: [
    ['#e4cb8a', '#cbb06d', '#f2dea1', '#ac9352'],
    ['#8dab4c', '#76943b', '#a3c161', '#5e7c2b'],
    ['#cc8250', '#b26b3a', '#e09762', '#945529'],
    ['#5990ae', '#467a97', '#73aac4', '#35607a'],
  ],
  eidGroundLush: [
    ['#d2c08d', '#b9a570', '#e2d3a5', '#9a8757'],
    ['#6f9f55', '#5a8745', '#85b46b', '#46702f'],
    ['#b87454', '#9e5e40', '#cc8a69', '#80492f'],
    ['#437fa8', '#336890', '#5d99be', '#255070'],
  ],
  // The lane round a plot: pale beaten sand, paler than the ground so the plots read.
  eidLane: '#e8d9b4',
  eidLaneDark: '#cdbb92',
  eidLaneLight: '#f5ead0',
  eidLaneEdge: '#a8946a',
  // The lantern bed: dark, watered soil so the glowing lanterns stand out from the plot's ground.
  patchSoilNight: '#3d3a52',
  patchSoilNightDark: '#2e2c42',
  patchSoilNightLight: '#53506c',
  patchSoilNightDeep: '#222036',

  // ---------- the Hanukkah theme (src/render/themes/hanukkah/) ----------
  // Paint and cloth: blue and white with silver. A plot's buildings share a family of three
  // (PAINT_FAMILIES in hanukkah/buildings.js): royal blue, silver, navy, sky, white, walnut,
  // indigo and gold (the gold is for gelt and the shammash's flame, not for walls).
  hkPaint: ['#2a5aa8', '#b9c2d0', '#16356b', '#6fa3dc', '#f4f6fa', '#5a4a3a', '#3a4f8f', '#e0b93a'],
  // Walls: white plaster, pale limestone, glazed blue tilework, brick and a lattice screen.
  hkWhitewash: '#f2f4f8',
  hkWhitewashDark: '#c9cfdc',
  hkWhitewashLight: '#fbfcfe',
  hkSandstone: '#d9d2c0',
  hkSandstoneDark: '#b7af9a',
  hkSandstoneLight: '#ece6d6',
  // The hanukkiah and its fittings: silver, with the flame of the candles (the village's flame
  // colours) above. Named for the metal rather than the lantern it replaces.
  hkBrass: '#a9b3c4',
  hkBrassDark: '#6f7a90',
  hkBrassLight: '#dfe6f2',
  // Dreidels and gelt: a spinning top's blue and the foil of a chocolate coin.
  dreidelBlue: '#2f62b8',
  geltGold: '#e3b93c',
  geltGoldDark: '#a78420',
  // Ground by yard tone: blue-grey cobbles, a winter lawn, pale snow and blue-and-white tile.
  // Each is base, shade, light and deepest; then the same in a dry patch and in a lush one.
  hkGround: [
    ['#8c97aa', '#76829a', '#a3adbf', '#5f6a80'],
    ['#6f9a62', '#5b834e', '#85b078', '#466b3a'],
    ['#dbe4ef', '#c1ccdc', '#edf2f8', '#a3b0c4'],
    ['#4b78b8', '#3a63a0', '#6a92cc', '#2b4b82'],
  ],
  hkGroundSunny: [
    ['#98a0aa', '#818a96', '#aeb6c0', '#68707c'],
    ['#7da45a', '#688d48', '#93b970', '#50702f'],
    ['#e4e9ef', '#cbd2dc', '#f4f7fa', '#acb6c2'],
    ['#5683b0', '#436e9a', '#72a0c8', '#33577c'],
  ],
  hkGroundLush: [
    ['#828fa6', '#6c7a94', '#97a5bb', '#56637c'],
    ['#62915f', '#4f7a4c', '#78a876', '#3c6038'],
    ['#d2dcea', '#b8c4d6', '#e4ebf5', '#9aa8be'],
    ['#4170b6', '#315a9c', '#5e8ac8', '#244478'],
  ],
  // The lane round a plot: pale frosted stone, paler than the ground so the plots read.
  hkLane: '#d8e0ec',
  hkLaneDark: '#bbc6d8',
  hkLaneLight: '#ecf1f8',
  hkLaneEdge: '#8e9bb2',

  // ---------- the Christmas theme (src/render/themes/christmas/) ----------
  // Paint and cloth: holly red, pine green, gold, candy pink, cream, gingerbread, midnight blue and
  // frost. A plot's buildings share a family of three (PAINT_FAMILIES in christmas/buildings.js).
  xmasPaint: ['#b8283a', '#2f7a45', '#d4a437', '#e58aa5', '#f3ead8', '#8a5230', '#2c4a7a', '#cfe3f0'],
  // Snow, as it lies on roofs, fences and walls: light, shaded in the blue of its shadow, and deep.
  xmasSnow: '#f6faff',
  xmasSnowShade: '#cddbed',
  xmasSnowDeep: '#a4b8d4',
  // Walls: market planks, snowed-in logs, gingerbread, white icing and cold grey stone.
  xmasPlank: '#a8703c',
  xmasPlankDark: '#7e5028',
  xmasPlankLight: '#c48c52',
  xmasLog: '#7a4e2e',
  xmasLogDark: '#573520',
  xmasLogLight: '#97663e',
  xmasGinger: '#b8743a',
  xmasGingerDark: '#8f5426',
  xmasGingerLight: '#d08e52',
  xmasIcing: '#fbf5ea',
  xmasIcingDark: '#e3d6c2',
  xmasStone: '#9aa3ae',
  xmasStoneDark: '#737c88',
  xmasStoneLight: '#bcc4cd',
  // Candy: the sweets on gingerbread eaves, in stripes and gumdrops.
  xmasCandyRed: '#d63a4a',
  xmasCandyGreen: '#4aa35c',
  xmasMint: '#b9e3cf',
  xmasGumdrop: '#f2a43a',
  // Fir, holly and mistletoe; and the bulbs and tinsel the evergreen is hung with.
  xmasFir: '#2d6a3e',
  xmasFirDark: '#1f4a2c',
  xmasFirLight: '#4a9158',
  xmasHolly: '#c92a2f',
  xmasBulbBlue: '#3d7fd0',
  xmasBulbYellow: '#ffd75e',
  xmasTinsel: '#e8c25a',
  xmasWax: '#f7efd9',
  xmasToyWood: '#d9a15a',
  // Ground by yard tone: deep snow, market cobbles under snow, frosted lawn and a gingerbread
  // floor. Each is base, shade, light and deepest; then the same in a dry patch and in a lush
  // one, one for one (see src/render/ground.js). Only the ground is drawn in these.
  xmasGround: [
    ['#eef3fa', '#d3deec', '#fbfdff', '#b2c3da'],
    ['#c9d0da', '#aab3c1', '#e0e5ec', '#8892a3'],
    ['#b8d2b6', '#9bbb9b', '#d2e6cf', '#7fa082'],
    ['#c98d58', '#ad7343', '#dca572', '#8f5b32'],
  ],
  xmasGroundSunny: [
    ['#f3f2ee', '#dbdbd8', '#fffefa', '#bdbfc4'],
    ['#d2d0d2', '#b5b4ba', '#e8e6e8', '#95949f'],
    ['#c2d6b0', '#a5c096', '#d9e8c6', '#87a47b'],
    ['#d2915a', '#b6783f', '#e5a972', '#975d2f'],
  ],
  xmasGroundLush: [
    ['#e8f0f8', '#cbd9ea', '#f6fbff', '#abbfd8'],
    ['#c2cdd9', '#a3b0c0', '#d9e2eb', '#8291a6'],
    ['#acd0b8', '#90b8a0', '#c6e4d0', '#76a086'],
    ['#c08a5e', '#a67048', '#d4a37a', '#88583a'],
  ],
  // The lane round a plot: trodden slush, greyer than the snowy ground so the plots read.
  xmasLane: '#d9dfe6',
  xmasLaneDark: '#bcc4cf',
  xmasLaneLight: '#eceff3',
  xmasLaneEdge: '#97a1b0',
  // The present bed: a tree skirt of dark green felt so wrapped presents stand out from the snow.
  xmasBed: '#2a4a3a',
  xmasBedDark: '#1e3629',
  xmasBedLight: '#3d6350',
  xmasBedDeep: '#142619',

  // ---------- the Lunar New Year theme (src/render/themes/lunar-new-year/) ----------
  // Paint and cloth for the new year: red, gold, crimson, jade, cream, dark wood, blossom pink and
  // mandarin orange. A plot's buildings share a family of three (PAINT_FAMILIES in the pack's buildings).
  lnyPaint: ['#c4262e', '#e2a72e', '#8d1f2a', '#2f7a62', '#f4e8cc', '#5e3220', '#e07a96', '#d9661f'],
  // Walls: whitewash, blue-grey brick, and (in the pack) red lacquer, rammed earth and a lattice.
  // (The lattice's wood is the farm's timber, the rammed earth the clay of the Eid pack.)
  lnyWhitewash: '#f3efe6',
  lnyWhitewashDark: '#d2cbbb',
  lnyWhitewashLight: '#fbf8f0',
  lnyBrick: '#8f9aa0',
  lnyBrickDark: '#6e7a82',
  lnyBrickLight: '#b0babf',
  // Gold leaf on lanterns, finials and door studs.
  lnyGold: '#d6a02c',
  lnyGoldDark: '#9a6c1c',
  lnyGoldLight: '#f6d56a',
  // Ground by yard tone: pale flagstone, a blossom garden lawn, red brick pavers and jade tile.
  // Each is base, shade, light and deepest; then the same in a dry patch and in a lush one, one for
  // one (see src/render/ground.js). Only the ground is drawn in these.
  lnyGround: [
    ['#cfcbc0', '#b4b0a4', '#e1ddd2', '#97938a'],
    ['#79a85a', '#648f47', '#8ec06c', '#4f7637'],
    ['#b5563f', '#9a4430', '#c9694f', '#7d3524'],
    ['#3f8a76', '#2f7261', '#58a38d', '#245a4c'],
  ],
  lnyGroundSunny: [
    ['#d6d0bd', '#bcb6a2', '#e8e2cf', '#9f9984'],
    ['#89ae55', '#729843', '#a0c764', '#5a7d33'],
    ['#be5b3d', '#a34830', '#d27049', '#843a22'],
    ['#4a927a', '#397a64', '#64ab90', '#2c614d'],
  ],
  lnyGroundLush: [
    ['#c4c6b8', '#aaac9e', '#d7d9cb', '#8d8f82'],
    ['#6ba360', '#568b4b', '#80b975', '#437337'],
    ['#ab5242', '#904032', '#bf6655', '#733226'],
    ['#37846f', '#276d5a', '#4f9d86', '#1e5545'],
  ],
  // The lane round a plot: swept pale stone, paler than the ground so the plots read.
  lnyLane: '#e9e4d4',
  lnyLaneDark: '#cdc7b2',
  lnyLaneLight: '#f6f2e6',
  lnyLaneEdge: '#a39d88',

  // ---------- the Diwali theme (src/render/themes/diwali/) ----------
  // Paint and cloth for the festival: magenta, marigold orange, saffron, deep blue, cream, maroon,
  // peacock teal and leaf green. A plot's buildings share a family of three (PAINT_FAMILIES in
  // diwali/buildings.js). Walls reuse the Eid block's clay, tilework and timber; limewash and
  // pink sandstone are its own.
  diwaliPaint: ['#c2185b', '#e8731a', '#e8b020', '#2b3a8a', '#f6ecd6', '#7a1f2b', '#1f7a7a', '#4a8f3f'],
  diwaliWhitewash: '#f4eadb',
  diwaliWhitewashDark: '#d6c6ae',
  diwaliWhitewashLight: '#fdf6ea',
  diwaliSandstone: '#d99a8a',
  diwaliSandstoneDark: '#b87a6c',
  diwaliSandstoneLight: '#ecb8a8',
  // Marigold garlands and petals, and the clay of the diyas.
  marigoldDeep: '#c9600f',
  diyaClay: '#b8643a',
  diyaClayLight: '#d58253',
  diyaClayDark: '#8a4527',
  // A burnt wick, a spent sparkler's tip.
  cinder: '#2e2a30',
  // Brass of the deepams and thalis.
  diwaliBrass: '#d49a2a',
  diwaliBrassDark: '#8e611a',
  diwaliBrassLight: '#f2c75c',
  // Ground by yard tone: swept stone, a garden lawn, terracotta courtyard pavers and a deep indigo
  // floor for rangoli. Each is base, shade, light and deepest; then the same in a dry patch and in
  // a lush one, one for one (see src/render/ground.js). Only the ground is drawn in these.
  diwaliGround: [
    ['#d8c3a0', '#bfa985', '#e8d6b6', '#9e8a68'],
    ['#78a24e', '#628a3d', '#8fb862', '#4e7330'],
    ['#bf6f4a', '#a55a38', '#d4865f', '#86452a'],
    ['#3d3f78', '#2e3060', '#55589a', '#212348'],
  ],
  diwaliGroundSunny: [
    ['#e0c898', '#c7ae7d', '#f0dcb0', '#a68f60'],
    ['#8aa84a', '#74903a', '#a0be5e', '#5c7a2a'],
    ['#c97848', '#af6236', '#dd8f5c', '#8f4c28'],
    ['#47477f', '#363668', '#5f60a2', '#272852'],
  ],
  diwaliGroundLush: [
    ['#cdbc9c', '#b4a380', '#ddcfb0', '#948360'],
    ['#6a9c52', '#568546', '#80b26a', '#42702f'],
    ['#b56a4c', '#9b563a', '#c9805f', '#7c422b'],
    ['#383b72', '#2a2c5a', '#4e5193', '#1d1f42'],
  ],
  diwaliLane: '#ead7ae',
  diwaliLaneDark: '#cfba8e',
  diwaliLaneLight: '#f7ebc8',
  diwaliLaneEdge: '#a8946a',

  // ---------- the Labor Day theme (src/render/themes/labor-day/) ----------
  // Paint for the roofs, doors and awnings, and the plain cloth of a banner: navy, brick red, forest
  // green, mustard, cream, charcoal, teal and rust. A plot's buildings share a family of three
  // (PAINT_FAMILIES in labor-day/buildings.js). Plain colours only; no organisation's own.
  laborPaint: ['#2d4373', '#a8402f', '#33704a', '#d9a53a', '#f3ecda', '#2f3441', '#3a7f8e', '#b4622f'],
  laborBanner: ['#2d4373', '#a8402f', '#33704a', '#d9a53a', '#f3ecda'],
  laborBannerDark: '#1f2f54',
  laborBannerLight: '#4f6aa3',
  laborRedDark: '#7c2d21',
  laborGoldDark: '#a77c22',
  // Cream clapboard, whitewashed bakery plaster and corrugated sheet steel: the walls that aren't the village's.
  laborCream: '#efe6cf',
  laborCreamDark: '#cdc2a4',
  laborCreamLight: '#faf4e2',
  laborPlaster: '#f0dcc0',
  laborPlasterDark: '#cfb48f',
  laborPlasterLight: '#fbeed8',
  laborSheet: '#8d9aa5',
  laborSheetDark: '#667683',
  laborSheetLight: '#b4c0c9',
  // A picnic blanket in red gingham, and the tools: steel, a brass fitting, a painter's bristles.
  laborGingham: '#c4503f',
  laborGinghamDark: '#9b3a2d',
  laborSteel: '#aab4bd',
  laborSteelDark: '#7a8590',
  laborBrass: '#c9a043',
  laborBristle: '#e8d9a8',
  // Ground by yard tone: a picnic green, a mown meadow, packed gravel of a builders' yard and the
  // cobbles of a parade route. Each is base, shade, light and deepest; then the same in a dry patch
  // and in a lush one, one for one (see src/render/ground.js). Only the ground is drawn in these.
  laborGround: [
    ['#72a24c', '#5f8d3c', '#8ab964', '#4a7231'],
    ['#82b858', '#6ea545', '#98cc6f', '#58903a'],
    ['#b6a68a', '#9d8e72', '#cdbfa3', '#827557'],
    ['#a9a091', '#8f8678', '#c1b8a8', '#756d60'],
  ],
  laborGroundSunny: [
    ['#7ea84b', '#699438', '#97c25f', '#517a2d'],
    ['#8ec553', '#79b241', '#a6d86a', '#5e9b34'],
    ['#c0ad86', '#a79770', '#d6c69d', '#8b7c55'],
    ['#b4aa90', '#9a9077', '#cbc1a6', '#7d7460'],
  ],
  laborGroundLush: [
    ['#65994b', '#528439', '#7aae62', '#3f6b30'],
    ['#72b358', '#60a046', '#88c670', '#4b883b'],
    ['#ac9f89', '#938772', '#c2b6a1', '#786d5a'],
    ['#9ea39b', '#848a82', '#b5bab2', '#6b716a'],
  ],
  // The street round a plot: pale warm cobble, lighter than the ground so the plots read.
  laborLane: '#cbbfa8',
  laborLaneDark: '#b0a48c',
  laborLaneLight: '#e0d5bf',
  laborLaneEdge: '#8a7e68',
  // The tool bench: sawdust and wood chips swept into rows, darker than the plot's ground so the tools stand out.
  laborChips: '#c8995f',
  laborChipsDark: '#a97b45',
  laborChipsLight: '#deb87e',
  laborChipsDeep: '#7d5830',

  // ---------- the Space colony theme (src/render/themes/space-colony/) ----------
  // Paint for hulls, hatches and roofs: blue, orange, green, red, hull white, slate, violet and
  // yellow. A plot's buildings share a family (PAINT_FAMILIES in space-colony/buildings.js).
  spacePaint: ['#3a78c0', '#e07a35', '#3fa56a', '#c4483f', '#e6eaf0', '#76829a', '#7b5ec0', '#d9b43a'],
  // Walls: painted hull panels, sintered regolith brick, dark steel plating, dome glass and the
  // green-lit panels of a greenhouse.
  spaceHull: '#e3e8ef',
  spaceHullDark: '#b7c0cf',
  spaceHullLight: '#f6f9fc',
  spaceBrick: '#b2623f',
  spaceBrickDark: '#8a4630',
  spaceBrickLight: '#cc7d55',
  spacePlate: '#5d6878',
  spacePlateDark: '#3f4857',
  spacePlateLight: '#8793a6',
  spaceGlass: '#9fd4ea',
  spaceGlassDark: '#5f9cc0',
  spaceGlassLight: '#d6f1fb',
  spaceGreenGlow: '#8ee69a',
  spaceGreenPanel: '#3f9a5c',
  spaceGreenDark: '#2a6e42',
  spaceLeaf: '#58b865',
  spaceLeafDark: '#357d46',
  // Solar cells, hazard stripes, the lamp inside a beacon and the ore in a cart.
  spaceSolar: '#24408a',
  spaceSolarLight: '#3f64b8',
  spaceSolarGrid: '#8fa8dc',
  spaceHazard: '#e8b923',
  spaceGlow: '#fff2b0',
  spaceOre: '#6a5a74',
  spaceOreLight: '#9a86a8',
  // Ground by yard tone: red regolith, landing-pad plating, dark basalt and a dome garden. Each is
  // base, shade, light and deepest; then the same in a dry patch and in a lush one, one for one
  // (see src/render/ground.js). Only the ground is drawn in these.
  spaceGround: [
    ['#b8714f', '#9f5c3d', '#cf8a66', '#83482f'],
    ['#8b929e', '#767d89', '#a2a9b5', '#5d646f'],
    ['#4f4a5c', '#403c4c', '#645e74', '#322f3c'],
    ['#5fb06a', '#4c9657', '#78c682', '#397a44'],
  ],
  spaceGroundSunny: [
    ['#c27a4a', '#a8653a', '#d89560', '#8c5128'],
    ['#949a94', '#7f857f', '#abb1ab', '#666c66'],
    ['#575049', '#474139', '#6d665c', '#38332c'],
    ['#72b062', '#5e964f', '#8cc67a', '#487a3c'],
  ],
  spaceGroundLush: [
    ['#ad6e57', '#945941', '#c4846c', '#7a4533'],
    ['#858e9c', '#70798a', '#9ca5b4', '#586070'],
    ['#484a5e', '#3a3c4e', '#5c5e74', '#2c2e3d'],
    ['#52ab76', '#40915f', '#6bc28d', '#2f7549'],
  ],
  // The lane round a plot: packed pale dust, lighter than the red ground so the plots read.
  spaceLane: '#c9a58f',
  spaceLaneDark: '#ae8a75',
  spaceLaneLight: '#dcbfab',
  spaceLaneEdge: '#8f6e5b',
  // The sample bay: dark basalt, so the beacons and crystals stand out from the plot's ground.
  spaceBed: '#2d2a3d',
  spaceBedDark: '#221f30',
  spaceBedLight: '#403c58',
  spaceBedDeep: '#181625',

  // ---------- landmarks (src/render/sprites/landmarks.js) ----------
  // A campfire's flame, outside in to its white-hot heart, and the embers left when nobody is in.
  flame: '#f0662a',
  flameTip: '#ffa53a',
  flameCore: '#ffe07a',
  ember: '#b8402a',
  ash: '#8a8078',
  gilt: '#e9bb3f', // finials, weathervanes, a clock's hands and a bell
  giltDark: '#b58a24',

  // ---------- the Neon city theme (src/render/themes/neon-city/) ----------
  // The plot ground: wet asphalt, poured concrete, paving and a rooftop deck, each as
  // [base, shade, light, deepest], with the dry and the lush partner of each for the tint pass
  // (see src/render/ground.js). Only the ground is drawn in these, or the patches would repaint
  // whatever else used them.
  neonGround: [
    ['#262a3a', '#1f2331', '#30364a', '#171a26'],
    ['#4a4f60', '#40455a', '#5a6076', '#32364a'],
    ['#3a3347', '#322b3e', '#4a4059', '#272134'],
    ['#2c3b3a', '#243230', '#3a4b49', '#1b2625'],
  ],
  neonGroundSunny: [
    ['#2b3042', '#242839', '#383f55', '#1b1e2c'],
    ['#525869', '#484e63', '#636a80', '#393e53'],
    ['#423a51', '#3a3248', '#524766', '#2d263c'],
    ['#33443f', '#2a3a37', '#42564f', '#202c29'],
  ],
  neonGroundLush: [
    ['#232f3a', '#1c2630', '#2c3a47', '#141c25'],
    ['#444f60', '#3a4659', '#546178', '#2d384a'],
    ['#363a47', '#2e323e', '#464b5a', '#242833'],
    ['#2a423a', '#223630', '#38544a', '#192a25'],
  ],
  neonKerb: '#6a708a', // the lip where the road meets anything, and the planters' edging
  neonRoad: '#1c1f2c',
  neonRoadDark: '#14161f',
  neonRoadLight: '#2a2e40',
  neonRoadEdge: '#0f1118',
  neonLine: '#d9c85a', // the painted line on the road
  neonSlab: '#565c74', // the footpath's pavers
  neonSlabDark: '#454a60',
  neonSlabLight: '#6b7290',
  neonPuddle: '#1a2a4a',
  neonPuddleLight: '#2c4a78',
  neonSteel: '#8d94ad',
  neonSteelDark: '#5d6480',
  neonConcrete: '#9aa0b4',
  neonConcreteDark: '#6f758c',
  neonSoil: '#2a2430', // the planters finished work stands in
  neonSoilLight: '#3a3242',
  neonSoilDark: '#1a1620',
  // The tubes: lit, and the same tube switched off.
  neonPink: '#ff4fb8',
  neonPinkDim: '#6a2150',
  neonCyan: '#3de6ff',
  neonCyanDim: '#17505e',
  neonViolet: '#9b6bff',
  neonVioletDim: '#3d2a70',
  neonAmber: '#ffb02e',
  neonAmberDim: '#6a4710',
  neonLime: '#9bff4f',
  neonLimeDim: '#355a1c',
  neonRed: '#ff4a4a',
  neonRedDim: '#6a1f1f',
  neonGlass: '#16203a',

  // ---------- the Pride theme (src/render/themes/pride/) ----------
  // The flags, in their own colours and stripe order. The rainbow (six stripes, red at the top)
  // and the progress chevron at its hoist (white, pink, light blue, brown, black, from the hoist out).
  prideRed: '#e40303',
  prideOrange: '#ff8c00',
  prideYellow: '#ffed00',
  prideGreen: '#008026',
  prideBlue: '#24408e',
  prideViolet: '#732982',
  prideWhite: '#ffffff',
  prideBlack: '#1a1a1a',
  chevronBrown: '#613915',
  // Transgender: light blue, pink, white, pink, light blue.
  transBlue: '#5bcefa',
  transPink: '#f5a9b8',
  // Bisexual: magenta, lavender, royal blue, the outer two twice as deep as the middle.
  biMagenta: '#d60270',
  biLavender: '#9b4f96',
  biBlue: '#0038a8',
  // Lesbian (the five-stripe community flag): dark orange, orange, white, pink, raspberry.
  lesbianOrange: '#d52d00',
  lesbianTangerine: '#ff9a56',
  lesbianPink: '#d362a4',
  lesbianRaspberry: '#a30262',
  // Nonbinary: yellow, white, purple, black.
  nbYellow: '#fcf434',
  nbPurple: '#9c59d1',
  nbBlack: '#2c2c2c',
  // Pansexual: pink, yellow, blue.
  panPink: '#ff218c',
  panYellow: '#ffd800',
  panBlue: '#21b1ff',
  // Asexual: black, grey, white, purple.
  aceGrey: '#a3a3a3',
  acePurple: '#800080',
  // Intersex: a purple ring on yellow.
  intersexYellow: '#ffd700',
  intersexPurple: '#7902aa',
  // Paint for the roofs, doors and awnings, one family of three per flag and so per sub-theme, in
  // the flag's colours softened to paint (PAINT_FAMILIES in pride/buildings.js indexes these).
  pridePaint: [
    '#b8433a', '#3d5a9e', '#7a4a8c', // progress pride: rainbow red, blue, violet
    '#6fb9dc', '#e59aaa', '#4f9cc4', // transgender
    '#b0306e', '#7f4f86', '#2f4f9a', // bisexual
    '#c0502a', '#e08a5a', '#b05a8e', // lesbian
    '#d8cc3a', '#8a5cb8', '#3a3a40', // nonbinary
    '#e0408a', '#e6c43a', '#3a9ed8', // pansexual
    '#3a3a3e', '#8e8e94', '#6e2a72', // asexual
    '#e0be2e', '#6c1e94', '#b89a22', // intersex
  ],
  // The cream every trim, sill and window frame is painted.
  prideTrim: '#f6f2ea',
  prideTrimDark: '#d4cec2',
  // Stucco walls, washed pale.
  stucco: '#ead9c6',
  stuccoDark: '#cdbba6',
  stuccoLight: '#f6ebdd',
  // Ground by yard tone: a lawn trodden with confetti, a mown park lawn, a boardwalk by the water
  // and plaza paving. Each is base, shade, light and deepest; then the same in a dry patch and in a
  // lush one, one for one (see src/render/ground.js). Only the ground is drawn in these.
  prideGround: [
    ['#6b9e4c', '#58893c', '#83b663', '#456d31'],
    ['#79b957', '#66a646', '#8fcd6e', '#518d38'],
    ['#b59a72', '#9c825d', '#cab188', '#816a48'],
    ['#c4bfb6', '#aaa59c', '#d9d4cb', '#8f8a82'],
  ],
  prideGroundSunny: [
    ['#79a74b', '#649338', '#91c05f', '#4e792d'],
    ['#88c354', '#73b041', '#a0d769', '#5b9834'],
    ['#bfa371', '#a68b5c', '#d4ba87', '#8a7247'],
    ['#ccc6b3', '#b2ac99', '#e1dbc8', '#97917f'],
  ],
  prideGroundLush: [
    ['#5f964b', '#4c8139', '#74ab61', '#3b6830'],
    ['#6cb059', '#5a9c47', '#82c370', '#47843c'],
    ['#ab9a7b', '#928266', '#c0af90', '#786953'],
    ['#b7bcb5', '#9da29b', '#ccd1ca', '#828780'],
  ],
}

/** One per plot, picked by a hash of its name with collisions stepped past. */
export const ACCENTS = [
  '#e0584f', '#f09a3a', '#e8c93a', '#7bc34f', '#3fb59c',
  '#46a6e0', '#5f79e6', '#9b6ce0', '#dd6bb8', '#a8845a',
]

export const BADGE = {
  waiting: '#ffc93c',
  blocked: '#ef4f4f',
  working: '#5cc4f2',
  done: '#4fcf6f', // finished, ready for review
  party: '#f7b733', // a merged PR
}

/**
 * Petal colours. A flower's colour is a hash of its id into this list. White is deliberately
 * missing: a white flower always means a PR nobody labelled.
 */
export const PETALS = [
  '#f06a92', '#f5d94e', '#9a7cf0', '#ef5a4a', '#ff9f43', '#5cc4f2',
  '#e87fd4', '#c93f6b', '#ffd1dc', '#7ad0b0', '#b8e05a', '#6f7cf0', '#ffb3a0',
]

export const CONFETTI = ['#ef4f4f', '#ffc93c', '#6fdb8a', '#5cc4f2', '#b27cf0', '#ff8fc8']

/** Butterfly wings: brimstone, cabbage white, orange tip, blue, pink. */
export const BUTTERFLIES = ['#f5d94e', '#fbf8ef', '#f09a3a', '#8fd0f5', '#e87fd4']

/**
 * Hollywood hacker mode's phosphor set (src/ui/hacker.js). Not village paint: the show breaks with
 * the pixel art on purpose, to look like a film's idea of a real screen. Kept in step with the
 * `--hk-*` variables in styles.css.
 */
export const HACKER = {
  ink: '#030806', // near-black with a little green in it, so the glow reads as phosphor
  panel: '#07120c',
  green: '#39ff7a',
  greenDim: '#1d7a41',
  amber: '#ffb33a',
  red: '#ff3b47',
  cyan: '#46e3ff',
  pink: '#ff5ad1',
  white: '#e8fff0',
}

/** Night is a multiply towards this colour; lights are then added back on top. */
// The desktop window's backdrop before the page paints; the same as `--bg` in styles.css.
export const APP_BG = '#12111a'

export const NIGHT = { r: 52, g: 60, b: 128 }

export function hexToRgb(hex) {
  const h = hex.replace('#', '')
  return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16) }
}

/** A palette colour at some opacity, for canvas fills that fade in and out. */
export function rgba(hex, a) {
  const { r, g, b } = hexToRgb(hex)
  return `rgba(${r}, ${g}, ${b}, ${a})`
}

/** Lighten (f > 0) or darken (f < 0) a hex colour. */
export function shade(hex, f) {
  const { r, g, b } = hexToRgb(hex)
  const t = f < 0 ? 0 : 255
  const p = Math.abs(f)
  const c = (v) => Math.round((t - v) * p + v).toString(16).padStart(2, '0')
  return `#${c(r)}${c(g)}${c(b)}`
}
