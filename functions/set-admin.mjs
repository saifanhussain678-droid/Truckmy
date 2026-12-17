// Run locally only with Google Application Default Credentials and a trusted project owner account.
import {initializeApp,applicationDefault} from 'firebase-admin/app';
import {getAuth} from 'firebase-admin/auth';
const uid=process.argv[2], projectId=process.env.GOOGLE_CLOUD_PROJECT;
if(!uid || !projectId) throw new Error('Set GOOGLE_CLOUD_PROJECT and pass an existing Firebase Auth UID.');
initializeApp({credential:applicationDefault(),projectId});
const user=await getAuth().getUser(uid);
await getAuth().setCustomUserClaims(uid,{...(user.customClaims||{}),admin:true});
console.log('Admin claim granted. The user must sign in again to refresh their token.');
