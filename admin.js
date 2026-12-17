import {firebaseConfig} from './firebase-config.js';
const $=s=>document.querySelector(s), msg=$('#admin-message'), login=$('#admin-login'), grant=$('#admin-grant');
let api;
if(firebaseConfig?.apiKey && firebaseConfig?.projectId){
  import('./vendor/firebase-client.js').then(({connectFirebase})=>{api=connectFirebase(firebaseConfig);$('#admin-login-submit').disabled=false;msg.textContent='Sign in with an admin account.'}).catch(()=>{msg.textContent='Firebase service could not load.'});
}else msg.textContent='Firebase is not configured. No grants can be made.';
login.addEventListener('submit',async e=>{
  e.preventDefault();if(!api)return;const password=login.elements.password.value;$('#admin-login-submit').disabled=true;
  try{await api.adminLogin(login.elements.email.value.trim(),password);login.reset();login.hidden=true;grant.hidden=false;msg.textContent='Admin signed in.';}
  catch{login.elements.password.value='';msg.textContent='Sign-in failed or this account is not an admin.';}
  finally{$('#admin-login-submit').disabled=false;}
});
grant.addEventListener('submit',async e=>{
  e.preventDefault();const email=grant.elements.target.value.trim(),value=grant.elements.coins.value,all=grant.elements.all.checked;
  if(!value&&!all){msg.textContent='Choose a balance or grant all trucks.';return;}
  if(!window.confirm('Apply this change to the specified player account?'))return;
  const submit=grant.querySelector('button[type="submit"],button:not([type])');submit.disabled=true;
  try{await api.grant(email,value===''?undefined:Number(value),all);grant.reset();msg.textContent='Grant applied and audited.'}
  catch{msg.textContent='Grant failed. Check permissions, account and Firebase deployment.'}
  finally{submit.disabled=false}
});
$('#admin-logout').addEventListener('click',async()=>{await api?.logout();grant.reset();grant.hidden=true;login.hidden=false;msg.textContent='Signed out.'});
