// The game always lies on its side. When a phone or tablet is held upright (or its screen is locked that way), the whole page is turned by a quarter, so it only has to be held sideways.
// Everything else in the game keeps thinking in the turned picture: its width and height, where a finger or the mouse is and where a thing stands on the page all come from here.
const Q = new URLSearchParams(location.search), root = document.documentElement, near = matchMedia('(pointer: coarse)');
export const coarse = () => near.matches || Q.has('touch');
// Small drawings (frames, lettering, the map) stay in the page's own memory on phones and tablets. Otherwise Safari puts every one of them into the process that also draws the game: a hundred of them, 80 MB, and all of them gone when that process ends.
// Who copies the running picture of the game in every frame says willReadFrequently: false (ui_talk.js)
if (coarse()) { const f = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (k, o) { return f.call(this, k, k === '2d' ? { willReadFrequently: true, ...o } : o); }; }
const own = k => { const d = Object.getOwnPropertyDescriptor(window, k); return d?.get ? d.get.bind(window) : () => k === 'innerWidth' ? root.clientWidth : root.clientHeight; }, W = own('innerWidth'), H = own('innerHeight');
export const SIDE = { on: false }; // on: the page is turned right now
// a point of the screen as a point of the picture, and back
export const inside = (x, y) => SIDE.on ? [y, W() - x] : [x, y];
const outside = (x, y) => SIDE.on ? [W() - y, x] : [x, y];
Object.defineProperty(window, 'innerWidth', { configurable: true, get: () => SIDE.on ? H() : W() }); Object.defineProperty(window, 'innerHeight', { configurable: true, get: () => SIDE.on ? W() : H() });
{ const P = MouseEvent.prototype, d = k => Object.getOwnPropertyDescriptor(P, k), x = d('clientX'), y = d('clientY'); if (x?.get && y?.get) { const at = (e, i) => inside(x.get.call(e), y.get.call(e))[i]; for (const [k, i] of [['clientX', 0], ['clientY', 1], ['x', 0], ['y', 1]]) Object.defineProperty(P, k, { configurable: true, enumerable: true, get() { return at(this, i); } }); } }
{ const f = Element.prototype.getBoundingClientRect; Element.prototype.getBoundingClientRect = function () { const r = f.call(this); return SIDE.on ? new DOMRect(r.top, W() - r.right, r.height, r.width) : r; }; }
{ const f = Document.prototype.elementFromPoint; Document.prototype.elementFromPoint = function (x, y) { return f.call(this, ...outside(x, y)); }; }
// small: a phone. The pages use the whole screen there and the letters stay as large as they can
export const look = () => { SIDE.on = coarse() && H() > W(); root.classList.toggle('side', SIDE.on); root.classList.toggle('small', innerHeight < 560 && coarse()); root.classList.toggle('tab', innerHeight >= 560 && coarse()); root.classList.toggle('bars', !SIDE.on && innerHeight < 560 && coarse() && H() < Math.min(screen.width, screen.height) - 40); root.classList.toggle('slim', root.classList.contains('small') && innerWidth / parseFloat(getComputedStyle(root).fontSize) < 68); }; // slim: a small phone, or large letters on any phone, so the pages have less room side by side. bars: the browser's own bars push the page down, so the camera of the phone sits beside the upper corner
look(); let t = 0; for (const [o, k] of [[window, 'resize'], [near, 'change'], [window, 'orientationchange']]) o.addEventListener(k, () => { look(); clearTimeout(t); t = setTimeout(look, 350); }); // Safari knows the new size a little later than it says
