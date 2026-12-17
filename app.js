import {trucks, defaultTruckId} from './trucks.js';
import {regions, validRoute} from './routes.js';
const $ = selector => document.querySelector(selector);
const notice = $('.notice'), noticeTitle = $('#notice-title'), noticeText = $('.notice-card p');
const shop = $('.shop'), routeScreen = $('.route-screen'), controlsScreen = $('.controls-screen');
const openShop = $('#open-shop'), openRoute = $('#open-route');
const truckList = $('#truck-list'), from = $('#route-from'), to = $('#route-to');
const interiors = ['01-long-haul','02-silver','03-red','04-yellow','05-white','06-green','07-orange','08-graphite','09-teal','10-burgundy'];
let previousFocus, viewedId = defaultTruckId, showInterior = false;
function notify(title, text, focus) {
  previousFocus = focus || document.activeElement;
  noticeTitle.textContent = title; noticeText.textContent = text;
  notice.hidden = false; $('.close').focus();
}
function closeNotice() { notice.hidden = true; previousFocus?.focus(); }
$('.close').addEventListener('click', closeNotice);
notice.addEventListener('click', event => { if (event.target === notice) closeNotice(); });
document.querySelectorAll('[data-feature]').forEach(button => button.addEventListener('click', () => notify(button.dataset.feature + ' — Coming Soon', 'Yeh feature abhi tayyar nahi hai.', button)));
$('#open-controls').addEventListener('click', () => { controlsScreen.hidden = false; $('#back-controls').focus(); });
$('#back-controls').addEventListener('click', () => { controlsScreen.hidden = true; $('#open-controls').focus(); });
function closeShop() { shop.hidden = true; openShop.focus(); }
function closeRoute() { routeScreen.hidden = true; openRoute.focus(); }
openShop.addEventListener('click', () => { shop.hidden = false; renderTruck(); $('#back-home').focus(); });
$('#back-home').addEventListener('click', closeShop);
openRoute.addEventListener('click', () => { routeScreen.hidden = false; $('#back-route').focus(); });
$('#back-route').addEventListener('click', closeRoute);
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  if (!notice.hidden) closeNotice(); else if (!shop.hidden) closeShop(); else if (!routeScreen.hidden) closeRoute(); else if (!controlsScreen.hidden) { controlsScreen.hidden = true; $('#open-controls').focus(); }
});
function renderTruck() {
  const truck = trucks.find(item => item.id === viewedId);
  truckList.replaceChildren();
  for (const item of trucks) {
    const button = document.createElement('button');
    button.type = 'button'; button.className = 'store-entry';
    button.setAttribute('aria-pressed', item.id === viewedId ? 'true' : 'false');
    button.textContent = `${String(item.id).padStart(2,'0')}  ${item.name}${item.id === defaultTruckId ? ' · DEFAULT' : ''}`;
    button.addEventListener('click', () => { viewedId = item.id; showInterior = false; renderTruck(); truckList.querySelector('[aria-pressed="true"]').focus(); });
    truckList.appendChild(button);
  }
  $('#truck-number').textContent = 'TRUCK ' + String(truck.id).padStart(2,'0');
  $('#truck-name').textContent = truck.name;
  $('#truck-speed').textContent = truck.speed + ' km/h';
  const visual = $('#store-visual'); visual.replaceChildren();
  const path = showInterior ? `interior-options/${interiors[truck.id-1]}.png` : truck.image;
  if (path) { const img = document.createElement('img'); img.src = path; img.alt = showInterior ? truck.name + ' interior design concept' : truck.name + ' exterior design'; visual.appendChild(img); }
  else { const placeholder = document.createElement('p'); placeholder.className = 'image-pending'; placeholder.textContent = 'Trailer-free exterior image coming soon'; visual.appendChild(placeholder); }
  $('#interior-toggle').textContent = showInterior ? 'VIEW EXTERIOR' : 'VIEW INTERIOR CONCEPT';
  $('#visual-note').textContent = showInterior ? 'Selected interior artwork · not a working 3D cabin' : 'Exterior artwork · not a working 3D model';
  const action = $('#truck-action'); action.replaceChildren();
  const label = document.createElement('div'); label.className = 'action-label';
  label.textContent = truck.id === defaultTruckId ? 'DEFAULT · SELECTED' : `${truck.price.toLocaleString('en-IN')} COINS · PLANNED`;
  action.appendChild(label);
  if (truck.id !== defaultTruckId) { const button = document.createElement('button'); button.type = 'button'; button.textContent = 'BUY — COMING LATER'; button.disabled = true; action.appendChild(button); const hint = document.createElement('small'); hint.textContent = 'Purchase ke baad selection aayega'; action.appendChild(hint); }
}
$('#interior-toggle').addEventListener('click', () => { showInterior = !showInterior; renderTruck(); });
for (const region of regions) for (const select of [from,to]) { const option = document.createElement('option'); option.value = option.textContent = region; select.appendChild(option); }
from.value = 'Delhi'; to.value = 'Punjab';
function updateRoute() { const valid = validRoute(from.value,to.value); $('#route-summary').textContent = valid ? `${from.value} → ${to.value}` : 'Please choose two different places.'; $('.route-start').disabled = !valid; }
from.addEventListener('change',updateRoute); to.addEventListener('change',updateRoute); updateRoute();
$('#route-form').addEventListener('submit', event => { event.preventDefault(); if(validRoute(from.value,to.value)) notify('Job — Coming Soon', `${from.value} se ${to.value}: route choice ready hai, lekin driving aur real road network abhi nahi bane.`, $('.route-start')); });
renderTruck();
