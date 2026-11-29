
const express = require("express");
const crypto = require("crypto");

const router = express.Router();

const Student = require("../models/Student");
const TeacherInvitation = require("../models/TeacherInvitation");
const authMiddleware = require("../middleware/authMiddleware");

// REGISTER TEACHER USING INVITATION
router.post("/register", authMiddleware, function (req, res) {
  const name = req.body.username?.trim();
  const phone = req.body.phone;
  const email = req.user.email?.toLowerCase().trim();
  const uid = req.user.uid;
  const invitationCode = req.body.invitationCode?.trim();

  if (!name || !email || !invitationCode) {
    return res.status(400).json({
      message: "Name, email and invitation code are required."
    });
  }

  const codeHash = crypto
    .createHash("sha256")
    .update(invitationCode)
    .digest("hex");

  TeacherInvitation.findOne({
    codeHash: codeHash,
    email: email,
    used: false,
    expiresAt: { $gt: new Date() }
  })
    .then(function (invitation) {
      if (!invitation) {
        return res.status(403).json({
          message: "Invalid, expired or already used invitation."
        });
      }

      return Student.findOne({
        $or: [
          { firebaseUid: uid },
          { email: email }
        ]
      }).then(function (existingUser) {
        if (existingUser) {
          return res.status(409).json({
            message: "An account already exists for this user."
          });
        }

        // Create teacher profile
        return Student.create({
          firebaseUid: uid,
          username: name,
          email: email,
          phone: phone,
          role: "teacher"
        }).then(function (teacher) {

          // Mark invitation as used
          invitation.used = true;

          return invitation.save().then(function () {
            return res.status(201).json({
              message: "Teacher registered successfully!",
              teacher: {
                username: teacher.username,
                email: teacher.email,
                role: teacher.role
              }
            });
          });
        });
      });
    })
    .catch(function (error) {
      console.log("Teacher Registration Error:", error);

      return res.status(500).json({
        message: "Failed to register teacher."
      });
    });
});

module.exports = router;
