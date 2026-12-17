// Built into vendor/firebase-client.js. No secrets or Admin SDK in the app.
import {initializeApp} from 'firebase/app';
import {getAuth, onAuthStateChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile, sendEmailVerification, signOut} from 'firebase/auth';
import {getFunctions, httpsCallable} from 'firebase/functions';
import {getFirestore, doc, onSnapshot} from 'firebase/firestore';
export function connectFirebase(config) {
  const app=initializeApp(config);
  const auth=getAuth(app);
  const ensure=httpsCallable(getFunctions(app, 'asia-south1'),'ensurePlayer');
  return {
    onAuth: callback => onAuthStateChanged(auth,callback),
    async register(name,email,password) {
      const result=await createUserWithEmailAndPassword(auth,email,password);
      await updateProfile(result.user,{displayName:name});
      await result.user.getIdToken(true);
      await ensure();
      await sendEmailVerification(result.user);
      return result.user;
    },
    async login(email,password) {
      const result=await signInWithEmailAndPassword(auth,email,password);
      await ensure();
      return result.user;
    },
    watchPlayer(uid,onChange,onError) { return onSnapshot(doc(getFirestore(app),'players',uid), snap=>onChange(snap.exists()?snap.data():null), onError); },
    async purchase(truckId) { return httpsCallable(getFunctions(app,'asia-south1'),'purchaseTruck')({truckId}); },
    async select(truckId) { return httpsCallable(getFunctions(app,'asia-south1'),'selectTruck')({truckId}); },
    async adminLogin(email,password) {
      const result=await signInWithEmailAndPassword(auth,email,password);
      const token=await result.user.getIdTokenResult(true);
      if(token.claims.admin!==true || token.claims.email_verified!==true) { await signOut(auth); throw new Error('Admin access required'); }
    },
    async grant(email,coins,grantAll) { return httpsCallable(getFunctions(app,'asia-south1'),'adminGrant')({email,coins,grantAll}); },
    logout: () => signOut(auth)
  };
}
