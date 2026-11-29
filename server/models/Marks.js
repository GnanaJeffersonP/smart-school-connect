const mongoose = require("mongoose");

const subjectMarkSchema = new mongoose.Schema(
  {
    subject: {
      type: String,
      required: true,
    },
    score: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  { _id: false }
);

const marksSchema = new mongoose.Schema(
  {
    examination: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Examination",
      required: true,
    },

    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      required: true,
    },

    scores: [subjectMarkSchema],
  },
  { timestamps: true }
);

// One marks record per student per examination
marksSchema.index(
  { examination: 1, student: 1 },
  { unique: true }
);

module.exports = mongoose.model("Marks", marksSchema);