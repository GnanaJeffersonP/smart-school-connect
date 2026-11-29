const mongoose = require("mongoose");

const attendanceSchema = new mongoose.Schema(
  {
    className: {
      type: String,
      required: true,
      default: "Grade XII",
    },

    date: {
      type: String,
      required: true,
    },

    records: [
      {
        studentId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Student",
          required: true,
        },

        firebaseUid: {
          type: String,
          required: true,
        },

        studentName: {
          type: String,
          required: true,
        },

        status: {
          type: String,
          enum: ["present", "absent"],
          required: true,
        },
      },
    ],

    markedBy: {
      type: String,
      required: true,
    },
  },
  { timestamps: true }
);

// One attendance document per class per date
attendanceSchema.index(
  { className: 1, date: 1 },
  { unique: true }
);

module.exports = mongoose.model("Attendance", attendanceSchema);