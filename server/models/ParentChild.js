const mongoose = require("mongoose");

const parentChildSchema = new mongoose.Schema(
  {
    parentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      required: true,
    },

    childId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      required: true,
    },

    relationship: {
      type: String,
      enum: ["father", "mother", "guardian", "other"],
      default: "guardian",
    },

    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
    },
  },
  { timestamps: true }
);

// Prevent the same parent-child relationship from being duplicated
parentChildSchema.index(
  { parentId: 1, childId: 1 },
  { unique: true }
);

module.exports = mongoose.model("ParentChild", parentChildSchema);