
const mongoose = require("mongoose");

const teacherInvitationSchema = new mongoose.Schema(
  {
    codeHash: {
      type: String,
      required: true,
      unique: true
    },

    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true
    },

    expiresAt: {
      type: Date,
      required: true
    },

    used: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model(
  "TeacherInvitation",
  teacherInvitationSchema
);
