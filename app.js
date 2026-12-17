import {firebaseConfig} from './firebase-config.js';
import {startDrive} from './drive.js';
import {trucks, defaultTruckId} from './trucks.js';
import {regions, validRoute} from './routes.js';
const $ = selector => document.querySelector(selector);
const notice = $('.notice'), noticeTitle = $('#notice-title'), noticeText = $('.notice-card p');
const shop = $('.shop'), routeScreen = $('.route-screen'), controlsScreen = $('.controls-screen');
const openShop = $('#open-shop'), openRoute = $('#open-route');
const truckList = $('#truck-list'), from = $('#route-from'), to = $('#route-to');
const interiors = ['01-long-haul','02-silver','03-red','04-yellow','05-white','06-green','07-orange','08-graphite','09-teal','10-burgundy'];
let previousFocus, viewedId = defaultTruckId, showInterior = false, player = null, stopPlayerWatch = null;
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
    button.textContent = `${String(item.id).padStart(2,'0')}  ${item.name}${item.id === (player?.selectedTruck || defaultTruckId) ? ' · SELECTED' : ''}`;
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
  const owned = player ? (player.ownedTrucks || []).includes(truck.id) : truck.id === defaultTruckId;
  label.textContent = owned ? (truck.id === (player?.selectedTruck || defaultTruckId) ? 'SELECTED' : 'OWNED') : `${truck.price.toLocaleString('en-IN')} COINS`;
  action.appendChild(label);
  if (player && owned && truck.id !== player.selectedTruck) {
    const button=document.createElement('button');button.type='button';button.textContent='SELECT TRUCK';
    button.addEventListener('click',async()=>{button.disabled=true;try{await accountApi.select(truck.id)}catch{notify('Selection failed','Truck select nahi hua. Internet aur account check karein.',button)}finally{button.disabled=false}});action.appendChild(button);
  } else if(!owned) {
    const button=document.createElement('button');button.type='button';button.textContent=player?'BUY TRUCK':'SIGN IN TO BUY';button.disabled=!player;
    button.addEventListener('click',async()=>{button.disabled=true;try{await accountApi.purchase(truck.id)}catch{notify('Purchase failed','Coins kam ho sakte hain ya account service unavailable hai.',button)}finally{button.disabled=false}});action.appendChild(button);
  }
  $('.shop-status').textContent=player ? `${Number(player.coins||0).toLocaleString('en-IN')} COINS` : 'GUEST · COIN SYSTEM OFFLINE';

}
$('#interior-toggle').addEventListener('click', () => { showInterior = !showInterior; renderTruck(); });
for (const region of regions) for (const select of [from,to]) { const option = document.createElement('option'); option.value = option.textContent = region; select.appendChild(option); }
from.value = 'Delhi'; to.value = 'Punjab';
function updateRoute() { const valid = validRoute(from.value,to.value); $('#route-summary').textContent = valid ? `${from.value} → ${to.value}` : 'Please choose two different places.'; $('.route-start').disabled = !valid; }
from.addEventListener('change',updateRoute); to.addEventListener('change',updateRoute); updateRoute();
$('#route-form').addEventListener('submit', event => { event.preventDefault(); if(validRoute(from.value,to.value)) { routeScreen.hidden=true; startDrive(from.value,to.value); } });
renderTruck();

// Never store or transmit passwords without a configured Firebase service.
const account = $('.account-screen'), accountForm = $('#account-form'), accountMessage = $('#account-message');
const accountSubmit = $('#account-submit'), accountSwitch = $('#account-switch');
let accountApi = null, accountMode = 'register';
function accountModeView() {
  const register = accountMode === 'register';
  $('#account-title').textContent = register ? 'CREATE ACCOUNT' : 'LOG IN';
  $('#name-label').hidden = !register; $('#confirm-label').hidden = !register;
  accountForm.elements.fullName.required = register; accountForm.elements.confirm.required = register;
  accountForm.elements.password.autocomplete = register ? 'new-password' : 'current-password';
  accountForm.elements.password.minLength = register ? 8 : 1;
  accountSubmit.textContent = register ? 'REGISTER' : 'LOG IN';
  accountSwitch.textContent = register ? 'Already have an account? Log in' : 'Need an account? Register';
}
accountSwitch.addEventListener('click', () => {accountMode=accountMode==='register'?'login':'register';accountForm.reset();accountModeView()});
$('#guest-enter').addEventListener('click', () => {accountForm.reset();account.hidden=true;openRoute.focus()});
$('#open-account').addEventListener('click',()=>{account.hidden=false;$('#account-title').focus()});
$('#account-signout').addEventListener('click',async()=>{await accountApi?.logout();if(stopPlayerWatch)stopPlayerWatch();stopPlayerWatch=null;player=null;renderTruck();$('#account-signout').hidden=true;accountMessage.textContent='Signed out.'});
accountForm.addEventListener('submit', async event => {
  event.preventDefault();
  if(!accountApi) return;
  const name=accountForm.elements.fullName.value.trim(),email=accountForm.elements.email.value.trim();
  const password=accountForm.elements.password.value,confirm=accountForm.elements.confirm.value;
  if(accountMode==='register' && (!name || password!==confirm)) {accountMessage.textContent='Full name aur matching passwords zaroori hain.';return;}
  accountSubmit.disabled=true;accountMessage.textContent='Please wait…';
  try {
    const user = accountMode==='register' ? await accountApi.register(name,email,password) : await accountApi.login(email,password);
    if(stopPlayerWatch) stopPlayerWatch();
    stopPlayerWatch=accountApi.watchPlayer(user.uid,data=>{player=data;renderTruck()},()=>{player=null;renderTruck()});
    $('#account-signout').hidden=false;
    accountForm.reset(); account.hidden=true; openRoute.focus();
  } catch(error) {
    accountForm.elements.password.value='';accountForm.elements.confirm.value='';
    const code=error?.code||'';
    accountMessage.textContent = code==='auth/email-already-in-use'?'Email already registered. Log in karein.':code==='auth/weak-password'?'Stronger password use karein.':code==='auth/invalid-credential'?'Email ya password galat hai.':'Account service se connection ya setup error. Dobara try karein.';
  } finally {accountSubmit.disabled=!accountApi;}
});
if(firebaseConfig && firebaseConfig.apiKey && firebaseConfig.projectId) {
  import('./vendor/firebase-client.js').then(({connectFirebase})=>{
    accountApi=connectFirebase(firebaseConfig);accountMessage.textContent='Register ya log in karein.';accountSubmit.disabled=false;
    for(const field of accountForm.elements) if(field.tagName==='INPUT')field.disabled=false;
  }).catch(()=>{accountMessage.textContent='Account service load nahi hua. Guest preview use karein.'});
} else {
  accountMessage.textContent='Firebase abhi connect nahi hai. Real registration unavailable hai.';
  for(const field of accountForm.elements) if(field.tagName==='INPUT')field.disabled=true;
}
accountModeView();
