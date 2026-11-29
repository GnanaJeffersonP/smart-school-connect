
const express = require("express");
const Timetable = require("../models/Timetable");
const requireTeacher = require("../middleware/requireTeacher");

const router = express.Router();

// Validate timetable rows
function checkRows(rows) {
  if (!Array.isArray(rows) || rows.length > 30) {
    return "Rows must be a list of up to 30 rows.";
  }

  for (const row of rows) {
    if (typeof row.id !== "number") {
      return "Each row needs a numeric id.";
    }

    if (typeof row.time !== "string" || !row.time.trim()) {
      return "Each row needs a time.";
    }

    if (row.breakName === undefined) {
      const validSubjects =
        Array.isArray(row.subjects) &&
        row.subjects.length === 5 &&
        row.subjects.every((subject) => typeof subject === "string");

      if (!validSubjects) {
        return "Each class row needs 5 subjects (Monday to Friday).";
      }
    }
  }

  return null;
}


// GET: Fetch timetable for a class
// Example: GET /api/timetable/Grade%20XII
router.get("/:className", function(req, res) {
  Timetable.findOne({ className: req.params.className })
    .lean()
    .then(function(doc) {
      res.json({
        className: req.params.className,
        rows: doc ? doc.rows : null,
        updatedAt: doc ? doc.updatedAt : null
      });
    })
    .catch(function(error) {
      console.error("Timetable Fetch Error:", error);

      res.status(500).json({
        error: "Could not load the timetable."
      });
    });
});


// PUT: Save or update timetable (Teachers only)
router.put("/:className", requireTeacher, function(req, res) {
  const problem = checkRows(req.body.rows);

  if (problem) {
    return res.status(400).json({ error: problem });
  }

  const rows = req.body.rows.map(function(row) {
    if (row.breakName !== undefined) {
      return {
        id: row.id,
        time: row.time.trim(),
        breakName: row.breakName,
        icon: row.icon
      };
    }

    return {
      id: row.id,
      time: row.time.trim(),
      subjects: row.subjects
    };
  });

  Timetable.findOneAndUpdate(
    { className: req.params.className },
    { $set: { rows: rows } },
    {
      upsert: true,
      new: true,
      runValidators: true,
      setDefaultsOnInsert: true
    }
  )
    .lean()
    .then(function(doc) {
      res.json({
        className: doc.className,
        rows: doc.rows,
        updatedAt: doc.updatedAt
      });
    })
    .catch(function(error) {
      console.error("Timetable Save Error:", error);

      res.status(500).json({
        error: "Could not save the timetable."
      });
    });
});


// DELETE: Reset timetable to default (Teachers only)
router.delete("/:className", requireTeacher, function(req, res) {
  Timetable.deleteOne({ className: req.params.className })
    .then(function() {
      res.json({ ok: true });
    })
    .catch(function(error) {
      console.error("Timetable Reset Error:", error);

      res.status(500).json({
        error: "Could not reset the timetable."
      });
    });
});

module.exports = router;
