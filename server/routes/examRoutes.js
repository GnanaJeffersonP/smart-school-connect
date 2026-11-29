
const express = require("express");
const router = express.Router();

const Student = require("../models/Student");
const Examination = require("../models/Examination");
const Marks = require("../models/Marks");

const authMiddleware = require("../middleware/authMiddleware");
const teacherMiddleware = require("../middleware/teacherMiddleware");
const studentMiddleware = require("../middleware/studentMiddleware");

// ==================================================
// STUDENT: GET EXAMINATIONS FOR THEIR OWN CLASS
// GET /api/exams/student/exams
// ==================================================

router.get(
  "/student/exams",
  authMiddleware,
  studentMiddleware,
  async (req, res) => {
    try {
      const studentClass = req.student.className;

      if (!studentClass) {
        return res.status(400).json({
          message: "Student class has not been assigned yet.",
        });
      }

      const examinations = await Examination.find({
        className: studentClass,
      }).sort({ startDate: -1 });

      const formattedExams = await Promise.all(
        examinations.map(async (examination) => {
          const marks = {};

          // Marks are visible only after the teacher publishes results
          if (examination.published) {
            const marksRecord = await Marks.findOne({
              examination: examination._id,
              student: req.student._id,
            });

            if (marksRecord) {
              marksRecord.scores.forEach((item) => {
                marks[item.subject] = item.score;
              });
            }
          }

          return {
            id: examination._id,
            name: examination.name,
            type: examination.type,
            className: examination.className,
            startDate: examination.startDate,
            endDate: examination.endDate,
            published: examination.published,
            papers: examination.papers,
            marks,
          };
        })
      );

      return res.status(200).json({
        className: studentClass,
        count: formattedExams.length,
        exams: formattedExams,
      });
    } catch (error) {
      console.error("Student fetch examinations error:", error);

      return res.status(500).json({
        message: "Failed to fetch examinations.",
      });
    }
  }
);

// ==================================================
// STUDENT: GET PUBLISHED RESULTS FOR THEMSELVES ONLY
// GET /api/exams/student/:id/results
// ==================================================

router.get(
  "/student/:id/results",
  authMiddleware,
  studentMiddleware,
  async (req, res) => {
    try {
      const examination = await Examination.findById(req.params.id);

      if (!examination) {
        return res.status(404).json({
          message: "Examination not found.",
        });
      }

      // Student can access only examinations belonging to their class
      if (examination.className !== req.student.className) {
        return res.status(403).json({
          message: "You cannot access this examination.",
        });
      }

      // Results must be published
      if (!examination.published) {
        return res.status(403).json({
          message: "Results have not been published yet.",
        });
      }

      // Fetch only the logged-in student's marks
      const marksRecord = await Marks.findOne({
        examination: examination._id,
        student: req.student._id,
      });

      const scores = {};

      if (marksRecord) {
        for (const item of marksRecord.scores) {
          scores[item.subject] = item.score;
        }
      }

      return res.status(200).json({
        examination: {
          id: examination._id,
          name: examination.name,
          type: examination.type,
          className: examination.className,
          startDate: examination.startDate,
          endDate: examination.endDate,
          published: examination.published,
          papers: examination.papers,
        },

        student: {
          id: req.student._id,
          name: req.student.username,
          className: req.student.className,
          section: req.student.section,
        },

        marks: scores,
      });
    } catch (error) {
      console.error("Student results fetch error:", error);

      return res.status(500).json({
        message: "Failed to fetch student results.",
      });
    }
  }
);

// ==================================================
// ALL ROUTES BELOW REQUIRE TEACHER AUTHENTICATION
// ==================================================

router.use(authMiddleware, teacherMiddleware);

// ==================================================
// TEACHER: GET STUDENTS BELONGING TO A SELECTED CLASS
// GET /api/exams/students?className=Grade%20XII
// ==================================================

router.get("/students", async (req, res) => {
  try {
    const className = req.query.className;

    if (!className) {
      return res.status(400).json({
        message: "Class name is required.",
      });
    }

    const students = await Student.find({
      role: "student",
      className,
    })
      .select("_id username className section profileImage")
      .sort({ username: 1 });

    const formattedStudents = students.map((student) => ({
      id: student._id.toString(),
      name: student.username,
      className: student.className,
      section: student.section,
      profileImage: student.profileImage,
    }));

    return res.status(200).json({
      className,
      count: formattedStudents.length,
      students: formattedStudents,
    });
  } catch (error) {
    console.error("Exam students fetch error:", error);

    return res.status(500).json({
      message: "Failed to fetch students.",
    });
  }
});

// ==================================================
// TEACHER: GET THEIR OWN EXAMINATIONS
// GET /api/exams?className=Grade%20XII
// ==================================================

router.get("/", async (req, res) => {
  try {
    const filter = {
      createdBy: req.teacher._id,
    };

    if (req.query.className) {
      filter.className = req.query.className;
    }

    const exams = await Examination.find(filter).sort({
      startDate: -1,
    });

    return res.status(200).json({
      count: exams.length,
      exams,
    });
  } catch (error) {
    console.error("Fetch examinations error:", error);

    return res.status(500).json({
      message: "Failed to fetch examinations.",
    });
  }
});

// ==================================================
// TEACHER: CREATE AN EXAMINATION
// POST /api/exams
// ==================================================

router.post("/", async (req, res) => {
  try {
    const {
      name,
      type,
      className,
      startDate,
      endDate,
    } = req.body;

    if (
      !name ||
      !type ||
      !className ||
      !startDate ||
      !endDate
    ) {
      return res.status(400).json({
        message: "Please provide all examination details.",
      });
    }

    if (!["Term", "Unit", "Model"].includes(type)) {
      return res.status(400).json({
        message: "Invalid examination type.",
      });
    }

    if (startDate > endDate) {
      return res.status(400).json({
        message: "Start date cannot be after end date.",
      });
    }

    const examination = await Examination.create({
      name,
      type,
      className,
      startDate,
      endDate,
      papers: [],
      published: false,
      createdBy: req.teacher._id,
    });

    return res.status(201).json({
      message: "Examination created successfully.",
      exam: examination,
    });
  } catch (error) {
    console.error("Create examination error:", error);

    return res.status(500).json({
      message: "Failed to create examination.",
    });
  }
});

// ==================================================
// TEACHER: ADD A PAPER TO AN EXAMINATION
// POST /api/exams/:id/papers
// ==================================================

router.post("/:id/papers", async (req, res) => {
  try {
    const {
      subject,
      date,
      startTime,
      endTime,
      venue,
      maxMarks,
    } = req.body;

    if (
      !subject ||
      !date ||
      !startTime ||
      !endTime ||
      maxMarks === undefined
    ) {
      return res.status(400).json({
        message: "Please provide all paper details.",
      });
    }

    const numericMaxMarks = Number(maxMarks);

    if (
      Number.isNaN(numericMaxMarks) ||
      numericMaxMarks <= 0
    ) {
      return res.status(400).json({
        message: "Maximum marks must be a positive number.",
      });
    }

    const examination = await Examination.findOne({
      _id: req.params.id,
      createdBy: req.teacher._id,
    });

    if (!examination) {
      return res.status(404).json({
        message: "Examination not found.",
      });
    }

    examination.papers.push({
      subject,
      date,
      startTime,
      endTime,
      venue: venue || "",
      maxMarks: numericMaxMarks,
    });

    await examination.save();

    return res.status(201).json({
      message: "Paper added successfully.",
      exam: examination,
    });
  } catch (error) {
    console.error("Add paper error:", error);

    return res.status(500).json({
      message: "Failed to add paper.",
    });
  }
});

// ==================================================
// TEACHER: SAVE MARKS FOR AN EXAMINATION
// PUT /api/exams/:id/marks
// ==================================================

router.put("/:id/marks", async (req, res) => {
  try {
    const { scores } = req.body;

    if (
      !scores ||
      typeof scores !== "object" ||
      Array.isArray(scores)
    ) {
      return res.status(400).json({
        message: "Marks data is required.",
      });
    }

    const examination = await Examination.findOne({
      _id: req.params.id,
      createdBy: req.teacher._id,
    });

    if (!examination) {
      return res.status(404).json({
        message: "Examination not found.",
      });
    }

    // Map subjects to maximum marks
    const paperMap = {};

    examination.papers.forEach((paper) => {
      paperMap[paper.subject] = paper.maxMarks;
    });

    const operations = [];

    for (const studentId of Object.keys(scores)) {
      const student = await Student.findOne({
        _id: studentId,
        role: "student",
        className: examination.className,
      });

      if (!student) {
        return res.status(400).json({
          message: "Invalid student in marks data.",
        });
      }

      const studentScores = scores[studentId];

      if (
        !studentScores ||
        typeof studentScores !== "object" ||
        Array.isArray(studentScores)
      ) {
        return res.status(400).json({
          message: "Invalid student marks format.",
        });
      }

      const formattedScores = [];

      for (const subject of Object.keys(studentScores)) {
        const score = Number(studentScores[subject]);
        const maxMarks = paperMap[subject];

        if (maxMarks === undefined) {
          return res.status(400).json({
            message: `Invalid subject: ${subject}`,
          });
        }

        if (
          Number.isNaN(score) ||
          score < 0 ||
          score > maxMarks
        ) {
          return res.status(400).json({
            message: `Invalid marks for ${subject}. Maximum is ${maxMarks}.`,
          });
        }

        formattedScores.push({
          subject,
          score,
        });
      }

      operations.push({
        updateOne: {
          filter: {
            examination: examination._id,
            student: student._id,
          },
          update: {
            $set: {
              scores: formattedScores,
            },
          },
          upsert: true,
        },
      });
    }

    if (operations.length > 0) {
      await Marks.bulkWrite(operations);
    }

    return res.status(200).json({
      message: "Marks saved successfully.",
      count: operations.length,
    });
  } catch (error) {
    console.error("Save marks error:", error);

    return res.status(500).json({
      message: "Failed to save marks.",
    });
  }
});

// ==================================================
// TEACHER: GET SAVED MARKS FOR AN EXAMINATION
// GET /api/exams/:id/marks
// ==================================================

router.get("/:id/marks", async (req, res) => {
  try {
    const examination = await Examination.findOne({
      _id: req.params.id,
      createdBy: req.teacher._id,
    });

    if (!examination) {
      return res.status(404).json({
        message: "Examination not found.",
      });
    }

    const marksRecords = await Marks.find({
      examination: examination._id,
    });

    const formattedMarks = {};

    for (const record of marksRecords) {
      const studentId = record.student.toString();

      formattedMarks[studentId] = {};

      for (const mark of record.scores) {
        formattedMarks[studentId][mark.subject] = mark.score;
      }
    }

    return res.status(200).json({
      examinationId: examination._id,
      marks: formattedMarks,
    });
  } catch (error) {
    console.error("Fetch marks error:", error);

    return res.status(500).json({
      message: "Failed to fetch marks.",
    });
  }
});

// ==================================================
// TEACHER: DELETE A PAPER FROM AN EXAMINATION
// DELETE /api/exams/:id/papers/:paperId
// ==================================================

router.delete("/:id/papers/:paperId", async (req, res) => {
  try {
    const examination = await Examination.findOne({
      _id: req.params.id,
      createdBy: req.teacher._id,
    });

    if (!examination) {
      return res.status(404).json({
        message: "Examination not found.",
      });
    }

    const paper = examination.papers.id(req.params.paperId);

    if (!paper) {
      return res.status(404).json({
        message: "Paper not found.",
      });
    }

    paper.deleteOne();

    await examination.save();

    return res.status(200).json({
      message: "Paper removed successfully.",
      exam: examination,
    });
  } catch (error) {
    console.error("Delete paper error:", error);

    return res.status(500).json({
      message: "Failed to remove paper.",
    });
  }
});

// ==================================================
// TEACHER: PUBLISH / UNPUBLISH RESULTS
// PUT /api/exams/:id/publish
// ==================================================

router.put("/:id/publish", async (req, res) => {
  try {
    const { published } = req.body;

    if (typeof published !== "boolean") {
      return res.status(400).json({
        message: "Published status must be true or false.",
      });
    }

    const examination = await Examination.findOne({
      _id: req.params.id,
      createdBy: req.teacher._id,
    });

    if (!examination) {
      return res.status(404).json({
        message: "Examination not found.",
      });
    }

    examination.published = published;

    await examination.save();

    return res.status(200).json({
      message: published
        ? "Results published successfully."
        : "Results unpublished successfully.",
      exam: examination,
    });
  } catch (error) {
    console.error("Publish results error:", error);

    return res.status(500).json({
      message: "Failed to update publication status.",
    });
  }
});

// ==================================================
// TEACHER: DELETE AN EXAMINATION
// DELETE /api/exams/:id
// ==================================================

router.delete("/:id", async (req, res) => {
  try {
    const examination = await Examination.findOneAndDelete({
      _id: req.params.id,
      createdBy: req.teacher._id,
    });

    if (!examination) {
      return res.status(404).json({
        message: "Examination not found.",
      });
    }

    // Also remove marks belonging to the deleted examination
    await Marks.deleteMany({
      examination: examination._id,
    });

    return res.status(200).json({
      message: "Examination deleted successfully.",
    });
  } catch (error) {
    console.error("Delete examination error:", error);

    return res.status(500).json({
      message: "Failed to delete examination.",
    });
  }
});

module.exports = router;
