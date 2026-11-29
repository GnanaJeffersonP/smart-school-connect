
const mongoose = require("mongoose");

// Schema for each timetable row
const rowSchema = new mongoose.Schema(
  {
    id: {
      type: Number,
      required: true
    },

    time: {
      type: String,
      required: true,
      trim: true
    },

    breakName: {
      type: String,
      default: undefined
    },

    icon: {
      type: String,
      default: undefined
    },

    subjects: {
      type: [String],
      default: undefined,
      validate: {
        validator: function(subjects) {
          // Class periods must contain 5 subjects
          return subjects === undefined || subjects.length === 5;
        },
        message: "A class period must contain 5 subjects."
      }
    }
  },
  {
    _id: false
  }
);

// Main timetable schema
const timetableSchema = new mongoose.Schema(
  {
    className: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },

    rows: {
      type: [rowSchema],
      default: []
    }
  },
  {
    timestamps: true
  }
);

// Export MongoDB model
const Timetable = mongoose.model("Timetable", timetableSchema);

module.exports = Timetable;
