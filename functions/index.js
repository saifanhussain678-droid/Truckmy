import {onCall,HttpsError} from 'firebase-functions/v2/https';
import {initializeApp} from 'firebase-admin/app';
import {getAuth} from 'firebase-admin/auth';
import {getFirestore,FieldValue} from 'firebase-admin/firestore';
import {purchasePlan,canSelect} from './domain.js';
initializeApp();
const db=getFirestore();
const opts={region:'asia-south1'};
// A user may initialize only their own player; clients cannot write any balance or inventory.
export const ensurePlayer=onCall(opts,async request=>{
  if(!request.auth) throw new HttpsError('unauthenticated','Sign in first.');
  const {uid,token}=request.auth;
  const ref=db.collection('players').doc(uid);
  await db.runTransaction(async tx=>{
    const snap=await tx.get(ref);
    if(!snap.exists) tx.create(ref,{name:typeof token.name==='string'?token.name.slice(0,100):'',email:token.email||'',coins:0,ownedTrucks:[1],selectedTruck:1,createdAt:FieldValue.serverTimestamp()});
  });
  return {ok:true};
});
// Requires a server-issued custom admin claim; knowing an email is never authorization.
export const adminGrant=onCall(opts,async request=>{
  if(!request.auth || (request.auth.token.admin!==true || request.auth.token.email_verified!==true)) throw new HttpsError('permission-denied','Admin access required.');
  const {email,coins,grantAll}=request.data||{};
  if(typeof email!=='string'||email.length>254||!email.includes('@')) throw new HttpsError('invalid-argument','Valid account email required.');
  if(coins===undefined&&grantAll!==true) throw new HttpsError('invalid-argument','Choose a grant.');
  if(coins!==undefined&&(!Number.isSafeInteger(coins)||coins<0||coins>100000000)) throw new HttpsError('invalid-argument','Invalid coin balance.');
  let user; try { user=await getAuth().getUserByEmail(email.trim()); } catch { throw new HttpsError('not-found','Account not found.'); }
  const ref=db.collection('players').doc(user.uid), audit=db.collection('adminAudit').doc();
  await db.runTransaction(async tx=>{
    const player=await tx.get(ref);
    const data=player.exists?player.data():{name:user.displayName||'',email:user.email||'',coins:0,ownedTrucks:[1],selectedTruck:1,createdAt:FieldValue.serverTimestamp()};
    if(coins!==undefined) data.coins=coins;
    if(grantAll===true) data.ownedTrucks=Array.from({length:10},(_,i)=>i+1);
    tx.set(ref,data);
    tx.create(audit,{actor:request.auth.uid,target:user.uid,coins:coins??null,grantAll:grantAll===true,createdAt:FieldValue.serverTimestamp()});
  });
  return {ok:true};
});

// Prices and ownership decisions are authoritative on the server, never supplied by the client.
export const purchaseTruck=onCall(opts,async request=>{
  if(!request.auth) throw new HttpsError('unauthenticated','Sign in first.');
  const id=request.data?.truckId;
  if(!Number.isInteger(id)||id<2||id>10) throw new HttpsError('invalid-argument','Unknown truck.');
  const ref=db.collection('players').doc(request.auth.uid);
  return db.runTransaction(async tx=>{
    const snap=await tx.get(ref);
    if(!snap.exists) throw new HttpsError('failed-precondition','Initialize account first.');
    const plan=purchasePlan(snap.data(),id);
    if(plan.error==='owned') throw new HttpsError('already-exists','Truck already owned.');
    if(plan.error) throw new HttpsError('failed-precondition','Insufficient funds or invalid account.');
    tx.update(ref,plan);
    return {ok:true};
  });
});
export const selectTruck=onCall(opts,async request=>{
  if(!request.auth) throw new HttpsError('unauthenticated','Sign in first.');
  const id=request.data?.truckId;
  if(!Number.isInteger(id)||id<1||id>10) throw new HttpsError('invalid-argument','Unknown truck.');
  const ref=db.collection('players').doc(request.auth.uid);
  return db.runTransaction(async tx=>{
    const snap=await tx.get(ref);
    if(!snap.exists||!canSelect(snap.data(),id)) throw new HttpsError('permission-denied','Truck not owned.');
    tx.update(ref,{selectedTruck:id});return {ok:true};
  });
});
