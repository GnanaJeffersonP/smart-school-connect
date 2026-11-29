
const { initializeApp, cert } = require("firebase-admin/app");
const { getAuth } = require("firebase-admin/auth");

const serviceAccount = require("../serviceAccountKey.json");

// Initialize Firebase Admin
const app = initializeApp({
  credential: cert(serviceAccount)
});

// Initialize Firebase Authentication
const auth = getAuth(app);

console.log("Firebase Admin connected successfully!");

module.exports = { adminApp: app, auth };
