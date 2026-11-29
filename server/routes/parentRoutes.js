const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const teacherMiddleware = require("../middleware/teacherMiddleware");

const Student = require("../models/Student");
const ParentChild = require("../models/ParentChild");
const Examination = require("../models/Examination");
const Marks = require("../models/Marks");


// =====================================================
// REGISTER PARENT PROFILE
// POST /api/parents/register
// =====================================================

router.post("/register", authMiddleware, async (req, res) => {
  try {
    const { username, phone } = req.body;

    const uid = req.user.uid;
    const email = req.user.email;

    if (!req.user.email_verified) {
  return res.status(403).json({
    message: "Please verify your email before registering as a parent.",
  });
}

    if (!email) {
      return res.status(400).json({
        message: "Verified email is required.",
      });
    }

    if (!username || !username.trim()) {
      return res.status(400).json({
        message: "Parent name is required.",
      });
    }

    const existingProfile = await Student.findOne({
      firebaseUid: uid,
    });

    if (existingProfile) {
      if (existingProfile.role === "parent") {
        return res.status(409).json({
          message: "Parent profile already exists.",
          parent: existingProfile,
        });
      }

      return res.status(403).json({
        message: "An existing account profile is already registered with this UID.",
      });
    }

    const existingEmail = await Student.findOne({
      email: email.toLowerCase(),
    });

    if (existingEmail) {
      return res.status(409).json({
        message: "This email already has a school profile.",
      });
    }

    const parent = await Student.create({
      firebaseUid: uid,
      username: username.trim(),
      email: email.toLowerCase(),
      phone: phone || "",
      role: "parent",
      profileImage: req.user.picture || "",
    });

    return res.status(201).json({
      message: "Parent profile created successfully.",
      parent,
    });
  } catch (error) {
    console.error("Parent registration error:", error);

    return res.status(500).json({
      message: "Failed to create parent profile.",
    });
  }
});

// =====================================================
// TEACHER: LINK A PARENT TO A STUDENT
// POST /api/parents/link
// =====================================================

router.post("/link", authMiddleware, teacherMiddleware, async (req, res) => {
  try {
    const { parentEmail, childEmail, relationship } = req.body;

    if (!parentEmail || !childEmail) {
      return res.status(400).json({
        message: "Parent email and child email are required.",
      });
    }

    const parent = await Student.findOne({
      email: parentEmail.toLowerCase().trim(),
      role: "parent",
    });

    if (!parent) {
      return res.status(404).json({
        message: "Parent account not found.",
      });
    }

    const child = await Student.findOne({
      email: childEmail.toLowerCase().trim(),
      role: "student",
    });

    if (!child) {
      return res.status(404).json({
        message: "Student account not found.",
      });
    }

    const existingLink = await ParentChild.findOne({
      parentId: parent._id,
      childId: child._id,
    });

    if (existingLink) {
      return res.status(409).json({
        message: "This parent is already linked to this student.",
      });
    }

    const relationshipData = await ParentChild.create({
      parentId: parent._id,
      childId: child._id,
      relationship: relationship || "guardian",
      status: "active",
    });

    return res.status(201).json({
      message: "Parent successfully linked to student.",
      relationship: relationshipData,
    });
  } catch (error) {
    console.error("Parent-child linking error:", error);

    return res.status(500).json({
      message: "Failed to create parent-child relationship.",
    });
  }
});

// =====================================================
// PARENT: GET THEIR LINKED CHILD
// GET /api/parents/my-child
// =====================================================

router.get("/my-child", authMiddleware, async (req, res) => {
  try {
    const parent = await Student.findOne({
      firebaseUid: req.user.uid,
      role: "parent",
    });

    if (!parent) {
      return res.status(403).json({
        message: "Parent account required.",
      });
    }

    const relationship = await ParentChild.findOne({
      parentId: parent._id,
      status: "active",
    }).populate("childId", "username email profileImage role");

    if (!relationship || !relationship.childId) {
      return res.status(404).json({
        message: "No child is linked to your account yet.",
      });
    }

    return res.status(200).json({
      message: "Linked child fetched successfully.",
      child: relationship.childId,
      relationship: relationship.relationship,
    });
  } catch (error) {
    console.error("Fetch linked child error:", error);

    return res.status(500).json({
      message: "Failed to fetch linked child.",
    });
  }
});

// =====================================================
// PARENT: GET LINKED CHILD'S EXAMINATIONS & RESULTS
// GET /api/parents/exams
// =====================================================

router.get("/exams", authMiddleware, async (req, res) => {
  try {
    // 1. Find the authenticated parent
    const parent = await Student.findOne({
      firebaseUid: req.user.uid,
      role: "parent",
    });

    if (!parent) {
      return res.status(403).json({
        message: "Parent account required.",
      });
    }

    // 2. Find the parent's active child relationship
    const relationship = await ParentChild.findOne({
      parentId: parent._id,
      status: "active",
    }).populate("childId");

    if (!relationship || !relationship.childId) {
      return res.status(404).json({
        message: "No child is linked to your account.",
      });
    }

    const child = relationship.childId;

    // 3. Make sure the child has a class assigned
    if (!child.className) {
      return res.status(400).json({
        message: "The linked child has not been assigned a class.",
      });
    }

    // 4. Find examinations for the child's class
    const examinations = await Examination.find({
      className: child.className,
    }).sort({ startDate: 1 });

    // 5. Only fetch marks for published examinations
    const publishedExams = examinations.filter(
      (exam) => exam.published
    );

    const marksRecords = await Marks.find({
      examination: { $in: publishedExams.map((exam) => exam._id) },
      student: child._id,
    });

    // 6. Format marks into the shape used by ExamViews
    const marksByExam = {};

    marksRecords.forEach((record) => {
      const examId = record.examination.toString();

      marksByExam[examId] = {};

      record.scores.forEach((score) => {
        marksByExam[examId][score.subject] = score.score;
      });
    });

    // 7. Format examinations for the frontend
    const formattedExams = examinations.map((exam) => {
      const examId = exam._id.toString();

      return {
        ...exam.toObject(),
        id: examId,

        papers: exam.papers.map((paper) => ({
          ...paper.toObject(),
          id: paper._id.toString(),
        })),

        studentMode: true,

        // Marks are returned ONLY when results are published
        marks: exam.published
          ? marksByExam[examId] || {}
          : {},
      };
    });

    return res.status(200).json({
      message: "Child examinations fetched successfully.",
      child: {
        id: child._id,
        username: child.username,
        email: child.email,
        className: child.className,
        section: child.section,
      },
      exams: formattedExams,
    });
  } catch (error) {
    console.error("Parent examinations error:", error);

    return res.status(500).json({
      message: "Failed to fetch child examinations.",
    });
  }
});

module.exports = router;