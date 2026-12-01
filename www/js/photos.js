// Real photos from Wikimedia Commons (freely licensed). Files live in www/img/photos/.
// Each entry: { file, artist, license, licenseUrl, source }. A missing entry falls back to the drawing.
// Entries with { painted: true } are illustrations made for this game: no outside credit needed.
// cut: the same animal with no background, used in battles. faces: which way it looks in the cut-out.
export const PHOTOS = Object.fromEntries([
  'amazonCentipede',
  'anole',
  'bigboy',
  'blueDauber',
  'caneToad',
  'crab',
  'desertCentipede',
  'fairyWren',
  'funnel',
  'gecko',
  'golden',
  'goliath',
  'gooty',
  'greenbottle',
  'huntsman',
  'kookaburra',
  'mockingbird',
  'mudDauber',
  'orb',
  'peacock',
  'recluse',
  'redheadCentipede',
  'redknee',
  'rose',
  'salmon',
  'skink',
  'spiderWasp',
  'tarantulaHawk',
  'toad',
  'tokayGecko',
  'treeIguana',
  'treepie',
  'wandering',
  'widow',
  'wolf',
  'wren',
  'zebra',
].map((id) => [id, { file: `${id}.webp`, cut: `${id}-cut.webp`, faces: 'left', painted: true }]));
export const CREDITED = Object.keys(PHOTOS).filter((id) => !PHOTOS[id].painted);

export function photoCredit(id, label = true) {
  const p = PHOTOS[id];
  if (!p || p.painted) return '';
  return `${label ? 'Photo: ' : ''}${p.artist || 'unknown'}, <a href="${p.licenseUrl || p.source}" target="_blank" rel="noopener">${p.license}</a>, via <a href="${p.source}" target="_blank" rel="noopener">Wikimedia Commons</a>`;
}
