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
// For testing in demo mode, add "demo@gmail.com" here to see the admin side.
export const ADMIN_EMAILS = ["admin@gmail.com"];

export const DEMO_MODE = Object.values(firebaseConfig).some(v => v.includes("YOUR_") || v.includes("000000000000"));

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import * as A from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import * as F from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import * as S from "https://www.gstatic.com/firebasejs/10.12.2/firebase-storage.js";

const ls = { get: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set: (k, v) => localStorage.setItem(k, JSON.stringify(v)) };
const demoUser = { uid: "demo-user-1", displayName: "Demo User", email: "demo@gmail.com" };

export let auth = null, db = null, storage = null;
let watchAuth, login, logout, doc, getDoc, setDoc, collection, getDocs, query, orderBy, ref, uploadBytes, getDownloadURL;

if (!DEMO_MODE) {
  const app = initializeApp(firebaseConfig);
  auth = A.getAuth(app); db = F.getFirestore(app); storage = S.getStorage(app);
  ({ doc, getDoc, setDoc, collection, getDocs, query, orderBy } = F);
  ({ ref, uploadBytes, getDownloadURL } = S);
  watchAuth = cb => A.onAuthStateChanged(auth, cb);
  login = async () => { const r = await A.signInWithPopup(auth, new A.GoogleAuthProvider()); location.href = isAdmin(r.user) ? "admin.html" : "dashboard.html"; };
  logout = () => A.signOut(auth).then(() => location.href = "index.html");
} else {
  // Demo mode: everything is kept in this browser's localStorage so you can test the whole flow.
  watchAuth = cb => { setTimeout(() => cb(ls.get("demoUser", null)), 50); return () => {}; };
  login = async () => { ls.set("demoUser", demoUser); location.href = isAdmin(demoUser) ? "admin.html" : "dashboard.html"; };
  logout = async () => { localStorage.removeItem("demoUser"); location.href = "index.html"; };
  doc = (_d, col, id) => ({ col, id });
  collection = (_d, col) => ({ col });
  query = c => c; orderBy = () => null;
  getDoc = async r => { const v = ls.get("demoBooks", {})[r.id]; return { exists: () => !!v, data: () => v, id: r.id }; };
  setDoc = async (r, v) => { const all = ls.get("demoBooks", {}); all[r.id] = v; ls.set("demoBooks", all); };
  getDocs = async () => {
    const all = ls.get("demoBooks", {}), docs = Object.entries(all).map(([id, v]) => ({ id, data: () => v })).sort((a, b) => b.data().updated - a.data().updated);
    return { empty: !docs.length, docs, forEach: f => docs.forEach(f) };
  };
  ref = () => ({}); uploadBytes = async () => {}; getDownloadURL = async () => "";
}
export { watchAuth, login, logout, doc, getDoc, setDoc, collection, getDocs, query, orderBy, ref, uploadBytes, getDownloadURL };

export const isAdmin = u => ADMIN_EMAILS.includes((u.email || "").toLowerCase());
// Page guard: goes to sign-in if not logged in (and away from admin pages if not admin)
export function requireUser(cb, { admin = false } = {}) {
  return watchAuth(u => {
    if (!u) return location.href = "signin.html";
    if (admin && !isAdmin(u)) return location.href = "dashboard.html";
    cb(u);
  });
}
export const emailFolder = e => (e || "user").split("@")[0].replace(/[^\w.-]+/g, "_");
