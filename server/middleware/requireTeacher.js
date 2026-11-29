
const Student = require("../models/Student");
const authMiddleware = require("./authMiddleware");

function requireTeacher(req, res, next) {

  // First verify the Firebase login token
  authMiddleware(req, res, function() {

    // Find the user's MongoDB profile
    Student.findOne({ firebaseUid: req.user.uid })

      .then(function(student) {

        if (!student) {
          return res.status(404).json({
            error: "User profile not found."
          });
        }

        // Only teachers can continue
        if (student.role !== "teacher") {
          return res.status(403).json({
            error: "Only teachers can modify the timetable."
          });
        }

        next();
      })

      .catch(function(error) {
        console.error("Teacher Authorization Error:", error);

        res.status(500).json({
          error: "Could not verify teacher permissions."
        });
      });

  });
}

module.exports = requireTeacher;
