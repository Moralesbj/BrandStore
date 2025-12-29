// firebase-config.js
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { getStorage } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-storage.js";

const firebaseConfig = {
  apiKey: "AIzaSyBLyY_sn3ABpyDux0wm3j7LGAf3bDlfRpk",
  authDomain: "landingpageweb-jm.firebaseapp.com",
  projectId: "landingpageweb-jm",
  storageBucket: "landingpageweb-jm.appspot.com", // Fixed bucket
  messagingSenderId: "902552255486",
  appId: "1:902552255486:web:b7716526f06b5ed1151eaf",
  measurementId: "G-DCN1PS5D45"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Services
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

console.log("Firebase Initialized:", app.name);

export { app, auth, db, storage };
