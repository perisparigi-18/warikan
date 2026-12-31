// Everything that talks to Firebase. The rest of the app only uses what is exported here.
import * as F from './vendor/firebase.js';
import { firebaseConfig, authEmulator } from './settings.js';

const app = F.initializeApp(firebaseConfig);
const auth = F.initializeAuth(app, { persistence: [F.indexedDBLocalPersistence, F.browserLocalPersistence] });
if (authEmulator) F.connectAuthEmulator(auth, authEmulator, { disableWarnings: true });
// Keeps a full copy on the device, so the app works offline and sends changes later.
const fs = F.initializeFirestore(app, { localCache: F.persistentLocalCache({ tabManager: F.persistentMultipleTabManager() }) });

let writeFailed = () => {};
export const onWriteError = f => { writeFailed = f; };
// A Firestore write is stored on the device at once; its promise only settles when the server answers,
// which can be days later when offline. So writes are never awaited, only watched for refusals.
const write = p => { p.catch(e => { console.error(e); writeFailed(e); }); };
const ref = path => F.doc(fs, path);
const both = { includeMetadataChanges: true };

export const db = {
  doc: path => ({
    update: data => write(F.setDoc(ref(path), data, { merge: true })),
    set: data => write(F.setDoc(ref(path), data)),
    delete: () => write(F.deleteDoc(ref(path))),
    onSnapshot: (next, err) => F.onSnapshot(ref(path), both, s => next({ id: s.id, exists: s.exists(), data: () => s.data(), metadata: s.metadata }), err)
  }),
  collection: path => ({ onSnapshot: (next, err) => F.onSnapshot(F.collection(fs, path), both, next, err) })
};

export const onUser = f => F.onAuthStateChanged(auth, f);
export const signIn = (email, password) => F.signInWithEmailAndPassword(auth, email, password);
export const signUp = (email, password) => F.createUserWithEmailAndPassword(auth, email, password);
// Awaited on purpose: the group can only be opened once the server has accepted the invite.
export const joinGroup = (group, uid, token) => F.setDoc(ref(`groups/${group}/members/${uid}`), { t: token });
export const resetPassword = email => F.sendPasswordResetEmail(auth, email);
export async function signOut() {
  await F.signOut(auth);
  try { await F.terminate(fs); await F.clearIndexedDbPersistence(fs); } catch (e) { console.error(e); }
}
