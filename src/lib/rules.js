// Platform limits in ONE place. Verify against the latest official docs before relying on them.
export const LIMITS = {
  instagram: { photoMB: 8, videoMB: 300, reelSec: [3, 900], caption: 2200, hashtags: 30 },
  facebook: { photoMB: 10, videoMB: 500, reelSec: [3, 90], caption: 63000 },
  youtube: { videoMB: 500, title: 100, desc: 5000 },
};

export const readMeta = (file) => new Promise((resolve) => {
  const url = URL.createObjectURL(file);
  const isVideo = file.type.startsWith('video');
  const done = (x) => { URL.revokeObjectURL(url); resolve({ isVideo, size: file.size, mime: file.type, ...x }); };
  if (isVideo) {
    const v = document.createElement('video'); v.preload = 'metadata';
    v.onloadedmetadata = () => done({ duration: v.duration, width: v.videoWidth, height: v.videoHeight });
    v.onerror = () => done({}); v.src = url;
  } else {
    const i = new Image();
    i.onload = () => done({ width: i.naturalWidth, height: i.naturalHeight }); i.onerror = () => done({}); i.src = url;
  }
});

// Returns { instagram:{errors,warnings}, facebook:{...}, youtube:{...} }
export function checkMedia(m, type) {
  const out = { instagram: { errors: [], warnings: [] }, facebook: { errors: [], warnings: [] }, youtube: { errors: [], warnings: [] } };
  const mb = m.size / 1048576, ratio = m.width && m.height ? m.width / m.height : null;
  const { instagram: ig, facebook: fb, youtube: yt } = out, L = LIMITS;
  const fmt = (n) => `${Math.round(n)}s`;

  if (!m.isVideo) {
    if (m.mime !== 'image/jpeg') ig.errors.push('Instagram needs a JPG image (PNG is not supported)');
    if (mb > L.instagram.photoMB) ig.errors.push(`Image is ${mb.toFixed(1)} MB, Instagram max is ${L.instagram.photoMB} MB`);
    if (ratio && (ratio < 0.8 || ratio > 1.91)) ig.warnings.push('Ratio outside 4:5 to 1.91:1, Instagram may crop or reject it');
    if (mb > L.facebook.photoMB) fb.errors.push(`Image is ${mb.toFixed(1)} MB, max is ${L.facebook.photoMB} MB`);
    yt.errors.push('YouTube accepts videos only');
  } else {
    if (mb > L.instagram.videoMB) ig.errors.push(`Video is ${Math.round(mb)} MB, Instagram max is ${L.instagram.videoMB} MB`);
    if (m.duration && (m.duration < L.instagram.reelSec[0] || m.duration > L.instagram.reelSec[1]))
      ig.errors.push(`Reel length must be ${L.instagram.reelSec[0]}-${L.instagram.reelSec[1]}s (yours ${fmt(m.duration)})`);
    if (mb > L.facebook.videoMB) fb.errors.push(`Video is ${Math.round(mb)} MB, max is ${L.facebook.videoMB} MB`);
    if (type === 'reel' && m.duration && (m.duration < L.facebook.reelSec[0] || m.duration > L.facebook.reelSec[1]))
      fb.errors.push(`Facebook Reels must be ${L.facebook.reelSec[0]}-${L.facebook.reelSec[1]}s (yours ${fmt(m.duration)})`);
    if (mb > L.youtube.videoMB) yt.errors.push(`Video is ${Math.round(mb)} MB, max is ${L.youtube.videoMB} MB`);
    if (ratio && ratio >= 1) { ig.warnings.push('Reels look best vertical (9:16)'); if (type === 'reel') fb.warnings.push('Reels look best vertical (9:16)'); }
    if (type === 'reel' && ratio && ratio < 1 && m.duration <= 60) yt.warnings.push('YouTube decides if this counts as a Short');
  }
  return out;
}

export function captionIssues(p, text, tagCount, ytTitle) {
  const e = [], L = LIMITS[p];
  if (text.length > L.caption && L.caption) e.push(`Caption is ${text.length}/${L.caption} characters`);
  if (p === 'instagram' && tagCount > L.hashtags) e.push(`Instagram allows ${L.hashtags} hashtags max`);
  if (p === 'youtube' && text.length > L.desc) e.push(`Description is ${text.length}/${L.desc} characters`);
  return e;
}
