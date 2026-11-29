
require("dotenv").config();

const mongoose = require("mongoose");

console.log("Node:", process.version);
console.log("OpenSSL:", process.versions.openssl);
console.log("Mongoose:", mongoose.version);
console.log("Starting MongoDB connection test...");

mongoose.connect(process.env.MONGO_URI, {
  serverSelectionTimeoutMS: 20000
})
.then(() => {
  console.log("SUCCESS: MongoDB connected!");
  return mongoose.disconnect();
})
.catch((error) => {
  console.error("CONNECTION FAILED:", error);
  process.exitCode = 1;
});
