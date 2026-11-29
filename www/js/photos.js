// Real photos from Wikimedia Commons (freely licensed). Files live in www/img/photos/.
// Each entry: { file, artist, license, licenseUrl, source }. A missing entry falls back to the drawing.
export const PHOTOS = {};

export function photoCredit(id, label = true) {
  const p = PHOTOS[id];
  if (!p) return '';
  return `${label ? 'Photo: ' : ''}${p.artist || 'unknown'}, <a href="${p.licenseUrl || p.source}" target="_blank" rel="noopener">${p.license}</a>, via <a href="${p.source}" target="_blank" rel="noopener">Wikimedia Commons</a>`;
}
