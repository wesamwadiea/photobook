// 1) Paste YOUR Firebase web config here (Firebase console > Project settings > Your apps)
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  projectId: "YOUR_PROJECT",
  storageBucket: "YOUR_PROJECT.appspot.com",
  messagingSenderId: "000000000000",
  appId: "YOUR_APP_ID"
};
// 2) Gmail addresses allowed into the admin pages (also put them in firestore.rules)
export const ADMIN_EMAILS = ["admin@gmail.com"];

const isPlaceholder = Object.values(firebaseConfig).some(v => v.includes("YOUR_") || v.includes("000000000000"));
export const DEMO_MODE = isPlaceholder;

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore, doc, getDoc, setDoc, collection, getDocs, query, orderBy } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { getStorage, ref, uploadBytes, getDownloadURL } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-storage.js";

let app, auth, db, storage;
if (!DEMO_MODE) {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
  storage = getStorage(app);
} else {
  // Demo mode: in-memory stand-ins so the UI is usable without Firebase credentials.
  auth = {
    currentUser: null,
    onAuthStateChanged: cb => { setTimeout(() => cb(null), 100); return { unsubscribe: () => {} }; },
    signOut: () => Promise.resolve()
  };
  db = {
    doc: () => ({ get: () => Promise.resolve({ exists: () => false, data: () => null }), set: () => Promise.resolve() }),
    collection: () => ({ get: () => Promise.resolve({ empty: true, docs: [], forEach: () => {} }) })
  };
  storage = { ref: () => ({}) };
}
export { auth, db, storage };
export { doc, getDoc, setDoc, collection, getDocs, query, orderBy, ref, uploadBytes, getDownloadURL };

export const isAdmin = u => ADMIN_EMAILS.includes((u.email || "").toLowerCase());

const demoUser = { uid: "demo-user-1", displayName: "Demo User", email: "demo@gmail.com" };

export async function login() {
  if (DEMO_MODE) {
    // Simulate Google sign-in so the flow is testable without Firebase config.
    auth.currentUser = demoUser;
    location.href = isAdmin(demoUser) ? "admin.html" : "dashboard.html";
    return demoUser;
  }
  const r = await signInWithPopup(auth, new GoogleAuthProvider());
  location.href = isAdmin(r.user) ? "admin.html" : "dashboard.html";
  return r.user;
}
export const logout = () => signOut(auth).then(() => { auth.currentUser = null; location.href = "index.html"; });
// Page guard: redirects to sign-in if not logged in (and away from admin pages if not admin)
export function requireUser(cb, { admin = false } = {}) {
  const unsub = onAuthStateChanged(auth, u => {
    if (!u) return location.href = "signin.html";
    if (admin && !isAdmin(u)) return location.href = "dashboard.html";
    cb(u);
  });
  return unsub;
}
export const emailFolder = e => (e || "user").split("@")[0].replace(/[^\w.-]+/g, "_");
