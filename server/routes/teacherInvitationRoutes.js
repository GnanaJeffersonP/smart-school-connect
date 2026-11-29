
const express = require("express");
const crypto = require("crypto");
const TeacherInvitation = require("../models/TeacherInvitation");

const router = express.Router();

// ADMIN: Generate teacher invitation
router.post("/create", function (req, res) {
  const adminSecret = req.headers["x-admin-secret"];

  if (
    !process.env.ADMIN_INVITE_SECRET ||
    adminSecret !== process.env.ADMIN_INVITE_SECRET
  ) {
    return res.status(403).json({
      message: "Admin access denied."
    });
  }

  const email = req.body.email?.trim().toLowerCase();

  if (!email) {
    return res.status(400).json({
      message: "Teacher email is required."
    });
  }

  // Generate a unique invitation code
  const invitationCode = crypto
    .randomBytes(16)
    .toString("hex");

  // Store only its SHA-256 hash
  const codeHash = crypto
    .createHash("sha256")
    .update(invitationCode)
    .digest("hex");

  // Invitation expires after 48 hours
  const expiresAt = new Date(
    Date.now() + 48 * 60 * 60 * 1000
  );

  TeacherInvitation.create({
    codeHash: codeHash,
    email: email,
    expiresAt: expiresAt,
    used: false
  })
    .then(function () {
      return res.status(201).json({
        message: "Teacher invitation created successfully!",
        email: email,
        invitationCode: invitationCode,
        expiresAt: expiresAt
      });
    })
    .catch(function (error) {
      console.log("Invitation Creation Error:", error);

      return res.status(500).json({
        message: "Failed to create teacher invitation."
      });
    });
});

module.exports = router;
