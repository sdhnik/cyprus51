// Public home (Main / HomeMobile designs) with the Rules dialog (RulesDesktop / RulesMobile).
import { esc, icon, stravaMark } from '../ui.js';
import { asset, loadRaces, raceDate, formatRaceDate, stampImg } from '../data.js';
import { openRules } from '../rules.js';
import { STRAVA_CLUB_URL } from '../../config.js';

const STAMPS = ['nicosia', 'paphos', 'limassol', 'larnaka', 'ayia-napa', 'international'];
let TICKER = ['Six races', 'One passport', 'Every pace welcome'];   // replaced by race names and dates once races.json loads

export function home(root, { args } = {}) {
  root.innerHTML = `<div class="home">
    <header class="home__head">
      <a class="wordmark" href="#/">CYPRUS <span>5+1</span></a>
      <nav class="home__nav">
        <button type="button" class="c51-btn c51-btn--outline c51-btn--sm" data-open-rules="join">Rules</button>
        <a class="c51-btn c51-btn--dark c51-btn--sm" href="#/login">Log in</a>
      </nav>
    </header>
    <main class="home__main" id="main">
      <div class="home__photo">
        <img src="${asset('assets/img/runner-old-town.webp')}" alt="A runner in an orange shirt on a stone street in an old Cypriot town">
        <div class="home__fade" aria-hidden="true"></div>
        <p class="home__tag">FREE RUNNING PASSPORT · SEASON 2027</p>
      </div>
      <div class="home__copy">
        <p class="home__eyebrow">FREE RUNNING PASSPORT · SEASON 2027</p>
        <div>
          <h1 class="home__title"><span>Six races.</span> <span>One passport.</span></h1>
        </div>
        <p class="home__lead">Run the five Cyprus half marathons and one abroad. After each race, add your official result. Once it’s verified, the stamp is yours. Free, for every pace.</p>
        <div class="home__stamps" role="img" aria-label="The six stamps: Nicosia, Paphos, Limassol, Larnaka, Ayia Napa and one abroad">${STAMPS.map((c) => `<img src="${stampImg(c, true)}" alt="" width="68" height="68">`).join('')}</div>
        <div class="home__actions"><a class="c51-btn c51-btn--primary home__cta" href="#/join"><span>Start my passport</span>${icon('arrow')}</a><a class="c51-btn c51-btn--secondary home__strava" href="${STRAVA_CLUB_URL}" target="_blank" rel="noopener">${stravaMark()}<span>club</span>${icon('ext', 16)}</a></div>
        <p class="home__next" hidden></p>
      </div>
    </main>
    <div class="c51-ticker home__ticker" role="img" aria-label="${esc(TICKER.join(', '))}"><div class="c51-ticker__track" aria-hidden="true"></div></div>
  </div>`;

  const track = root.querySelector('.home__ticker .c51-ticker__track');
  fillTicker(track);
  showRaces(root, track);

  if (args?.[0] === 'rules') openRules({ joinCta: true });
}

// Next race line and the ticker come from races.json, so they follow date changes there.
async function showRaces(root, track) {
  let data;
  try { data = await loadRaces(); } catch { return; }
  if (!track.isConnected) return;
  const now = new Date();
  const next = data.races.find((r) => raceDate(r).end >= now);
  const line = root.querySelector('.home__next');
  if (next) {
    line.innerHTML = `Next stamp: <b>${esc(next.city)} Half Marathon</b> · ${esc(formatRaceDate(next))}`;
    line.hidden = false;
  }
  TICKER = [...data.races.map((r) => `${r.city} · ${raceDate(r).tbc ? formatRaceDate(r).replace(', date TBC', '') : formatRaceDate(r).replace(/^\w+ /, '')}`), '+1 half abroad'];
  track.closest('.home__ticker').setAttribute('aria-label', TICKER.join(', '));
  fillTicker(track);
}

// Endless ticker: one group of items is repeated until it is wider than the screen,
// then the group is doubled and the track moves by exactly one group (-50%).
// Speed stays the same on every screen width.
function fillTicker(track) {
  const item = (t) => `<span class="c51-ticker__item">${esc(t)}</span>`;
  const build = () => {
    track.innerHTML = TICKER.map(item).join('');
    const one = track.scrollWidth || 1;
    const reps = Math.max(1, Math.ceil((window.innerWidth + one) / one));
    const group = Array.from({ length: reps }, () => TICKER.map(item).join('')).join('');
    track.innerHTML = group + group;
    track.style.animationDuration = `${Math.round((one * reps) / 70)}s`;   // ~70 px per second
  };
  build();
  document.fonts?.ready.then(() => track.isConnected && build());   // re-measure with the real font
  let w = window.innerWidth;
  const onResize = () => {
    if (!track.isConnected) return window.removeEventListener('resize', onResize);
    if (window.innerWidth > w) { w = window.innerWidth; build(); }
  };
  window.addEventListener('resize', onResize);
}
