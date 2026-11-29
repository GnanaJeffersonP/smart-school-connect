const express = require("express");
const router = express.Router();

const Attendance = require("../models/Attendance");
const Student = require("../models/Student");

const authMiddleware = require("../middleware/authMiddleware");
const teacherMiddleware = require("../middleware/teacherMiddleware");
const ParentChild = require("../models/ParentChild");

// Grade XII only for our current implementation
const CLASS_NAME = "Grade XII";

/* ---------------------------------
   GET: Fetch Grade XII students
---------------------------------- */
router.get(
  "/students",
  authMiddleware,
  teacherMiddleware,
  (req, res) => {
    Student.find({ role: "student" })
      .select("_id firebaseUid username email")
      .then((students) => {
        res.status(200).json({
          className: CLASS_NAME,
          students,
        });
      })
      .catch((error) => {
        console.log("Fetch students error:", error);
        res.status(500).json({ message: "Failed to fetch students" });
      });
  }
);
/* ---------------------------------
   GET: Fetch attendance for the
   currently logged-in student
---------------------------------- */
router.get(
  "/student",
  authMiddleware,
  (req, res) => {
    const firebaseUid = req.user.uid;

    Attendance.find({
      "records.firebaseUid": firebaseUid,
    })
      .then((attendanceDocuments) => {
        const records = [];

        attendanceDocuments.forEach((attendance) => {
          const studentRecord = attendance.records.find(
            (record) => record.firebaseUid === firebaseUid
          );

          if (studentRecord) {
            records.push({
              date: attendance.date,
              className: attendance.className,
              studentName: studentRecord.studentName,
              status: studentRecord.status,
            });
          }
        });

        records.sort((a, b) => a.date.localeCompare(b.date));

        res.status(200).json({
          studentUid: firebaseUid,
          records,
        });
      })
      .catch((error) => {
        console.log("Fetch student attendance error:", error);
        res.status(500).json({
          message: "Failed to fetch student attendance",
        });
      });
  }
);

/* ---------------------------------
   GET: Fetch attendance for the
   currently logged-in Parent's child
---------------------------------- */
router.get(
  "/parent",
  authMiddleware,
  async (req, res) => {
    try {
      // 1. Find the authenticated Parent's MongoDB profile
      const parent = await Student.findOne({
        firebaseUid: req.user.uid,
        role: "parent",
      });

      if (!parent) {
        return res.status(403).json({
          message: "Parent account required.",
        });
      }

      // 2. Find the specific active Parent–Student relationship
      const relationship = await ParentChild.findOne({
        parentId: parent._id,
        status: "active",
      });

      if (!relationship) {
        return res.status(404).json({
          message: "No child linked to this parent.",
        });
      }

      const childId = relationship.childId;

      // 3. Fetch only attendance documents containing this child
      const attendanceDocuments = await Attendance.find({
        "records.studentId": childId,
      }).lean();

      // 4. Extract only this child's attendance record
      const records = [];

      attendanceDocuments.forEach((attendance) => {
        const studentRecord = attendance.records.find(
          (record) => record.studentId.toString() === childId.toString()
        );

        if (studentRecord) {
          records.push({
            date: attendance.date,
            className: attendance.className,
            studentName: studentRecord.studentName,
            status: studentRecord.status,
          });
        }
      });

      // 5. Sort by date
      records.sort((a, b) => a.date.localeCompare(b.date));

      // 6. Return attendance data
      return res.status(200).json({
        message: "Parent attendance fetched successfully.",
        records,
      });
    } catch (error) {
      console.error("Fetch parent attendance error:", error);

      return res.status(500).json({
        message: "Failed to fetch parent attendance.",
      });
    }
  }
);

/* ---------------------------------
   GET: Fetch attendance for a date
---------------------------------- */
router.get(
  "/:date",
  authMiddleware,
  teacherMiddleware,
  (req, res) => {
    Attendance.findOne({
      className: CLASS_NAME,
      date: req.params.date,
    })
      .then((attendance) => {
        if (!attendance) {
          return res.status(200).json({
            className: CLASS_NAME,
            date: req.params.date,
            records: [],
          });
        }

        res.status(200).json(attendance);
      })
      .catch((error) => {
        console.log("Fetch attendance error:", error);
        res.status(500).json({ message: "Failed to fetch attendance" });
      });
  }
);

/* ---------------------------------
   POST: Save attendance
---------------------------------- */
router.post(
  "/",
  authMiddleware,
  teacherMiddleware,
  (req, res) => {
    const { date, records } = req.body;

    if (!date || !Array.isArray(records)) {
      return res.status(400).json({
        message: "Date and attendance records are required",
      });
    }

    const validStatuses = ["present", "absent"];

    const invalidRecord = records.some(
      (record) =>
        !record.studentId ||
        !record.firebaseUid ||
        !record.studentName ||
        !validStatuses.includes(record.status)
    );

    if (invalidRecord) {
      return res.status(400).json({
        message: "Invalid attendance records",
      });
    }

    Attendance.findOneAndUpdate(
      {
        className: CLASS_NAME,
        date,
      },
      {
        className: CLASS_NAME,
        date,
        records,
        markedBy: req.user.uid,
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
      }
    )
      .then((attendance) => {
        res.status(200).json({
          message: "Attendance saved successfully",
          attendance,
        });
      })
      .catch((error) => {
        console.log("Save attendance error:", error);
        res.status(500).json({ message: "Failed to save attendance" });
      });
  }
);

module.exports = router;