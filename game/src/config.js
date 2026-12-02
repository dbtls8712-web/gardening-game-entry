// Bloomvale: every tuning number, crop, season and layout rect in one place.
// The playfield is a fixed 1280x800 logical area; the renderer scales it to the
// window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 800 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

export const START_COINS = 40;
export const START_SEEDS = 4;

/** Crops. `days` is how many watered days a crop needs to reach ready;
 * in its favoured season it needs one day less (never less than one) and
 * sells for 2 coins more. `season: -1` means no favoured season. */
export const CROPS = [
  {
    id: 'carrot', name: 'Carrot', key: '1', season: 0, seasonName: 'Spring',
    price: 4, sell: 9, days: 2,
    leaf: '#5da24a', fruit: '#e8821e', flower: '#ffffff',
    blurb: 'Quick spring crop',
  },
  {
    id: 'strawberry', name: 'Strawberry', key: '2', season: 1, seasonName: 'Summer',
    price: 7, sell: 16, days: 3,
    leaf: '#4d8f3e', fruit: '#e23b4e', flower: '#ffffff',
    blurb: 'Sweet summer berries',
  },
  {
    id: 'tomato', name: 'Tomato', key: '3', season: 1, seasonName: 'Summer',
    price: 6, sell: 15, days: 3,
    leaf: '#4d8f3e', fruit: '#d9382b', flower: '#f7d54d',
    blurb: 'Summer vine classic',
  },
  {
    id: 'pumpkin', name: 'Pumpkin', key: '4', season: 2, seasonName: 'Autumn',
    price: 8, sell: 22, days: 4,
    leaf: '#4a7d33', fruit: '#e07b1f', flower: '#f7c948',
    blurb: 'Big autumn earner',
  },
  {
    id: 'sunflower', name: 'Sunflower', key: '5', season: -1, seasonName: 'Any season',
    price: 10, sell: 30, days: 5,
    leaf: '#5da24a', fruit: '#f2b134', flower: '#f2b134',
    blurb: 'Slow, worth the wait',
  },
];

export const CROP_BY_ID = Object.fromEntries(CROPS.map((c) => [c.id, c]));

export const SEASONS = [
  { name: 'Spring', short: 'SPR', color: '#7ec850', sky: '#a8d8a0', soil: '#8a5a3b' },
  { name: 'Summer', short: 'SUM', color: '#f2b134', sky: '#ffe9a8', soil: '#8a5a3b' },
  { name: 'Autumn', short: 'AUT', color: '#e07b39', sky: '#f2c184', soil: '#7d4e2d' },
  { name: 'Winter', short: 'WIN', color: '#7fb3d5', sky: '#dfe9f2', soil: '#6e4a33' },
];

export const DAYS_PER_SEASON = 7;
export const TOTAL_DAYS = 28;

/** Coins earned from selling during a season to meet that season's goal. */
export const SEASON_GOALS = [100, 160, 220, 280];
export const GOAL_BONUS = 25;

/** Weather roll weights, out of 100. Rain waters every bed for free. */
export const WEATHER = [
  { id: 'sunny', label: 'Sunny', icon: '☀', weight: 60 },
  { id: 'rain', label: 'Rain', icon: '🌧', weight: 25 },
  { id: 'cloudy', label: 'Cloudy', icon: '☁', weight: 15 },
];

/** Garden bed grid. */
export const GRID = {
  cols: 6, rows: 4,
  bedW: 170, bedH: 96, gapX: 12, gapY: 10,
  x: 100, y: 122,
};

/** Fixed layout rects, shared by the renderer and the input hit-testing. */
export const LAYOUT = {
  topBar: { x: 0, y: 0, w: 1280, h: 60 },
  endDay: { x: 1116, y: 10, w: 148, h: 40 },
  sound: { x: 1072, y: 10, w: 36, h: 40 },
  calendar: { x: 190, y: 82, w: 34, h: 26, gap: 2 },
  calendarLabel: { x: 16, y: 64, w: 170, h: 44 },
  seedsPanel: { x: 12, y: 552, w: 636, h: 184 },
  harvestPanel: { x: 656, y: 552, w: 612, h: 184 },
  seedSlot: { x: 24, y: 584, w: 116, h: 140, gap: 6 },
  harvestSlot: { x: 668, y: 584, w: 104, h: 140, gap: 6 },
  sellAll: { x: 1112, y: 556, w: 144, h: 26 },
  waterTool: { x: 496, y: 556, w: 140, h: 26 },
  message: { x: 16, y: 744, w: 1248, h: 48 },
  titlePanel: { x: 340, y: 170, w: 600, h: 440 },
  titleStart: { x: 540, y: 520, w: 200, h: 56 },
  summaryPanel: { x: 340, y: 170, w: 600, h: 440 },
  summaryRestart: { x: 540, y: 520, w: 200, h: 56 },
};

export const PALETTE = {
  topBar: '#2f5233',
  topBarText: '#f2f5e9',
  panel: '#f7f3e3',
  panelEdge: '#c9b98a',
  panelTitle: '#4a3b28',
  text: '#2e2a22',
  muted: '#7a6f5c',
  bedFrame: '#9c6b3f',
  soil: '#6b4a2f',
  soilWet: '#4e3421',
  soilTop: '#8a5a3b',
  grass: '#79b264',
  grassDark: '#5f9c4e',
  button: '#e8821e',
  buttonText: '#ffffff',
  buttonGreen: '#4d8f3e',
  gold: '#f2b134',
  red: '#d9382b',
  waterBlue: '#3f8fd2',
  readyGlow: '#ffe066',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best season earnings are kept between visits (this browser only). */
export const BEST_KEY = 'bloomvale.best';
