const Student = require("../models/Student");

function teacherMiddleware(req, res, next) {
  const uid = req.user.uid;

  Student.findOne({ firebaseUid: uid })
    .then(function (student) {
      if (!student) {
        return res.status(404).json({
          message: "User profile not found."
        });
      }

      if (student.role !== "teacher") {
        return res.status(403).json({
          message: "Access denied. Teachers only."
        });
      }

      // Store the verified teacher profile for later API use
      req.teacher = student;

      next();
    })
    .catch(function (error) {
      console.log("Teacher Middleware Error:", error);

      return res.status(500).json({
        message: "Failed to verify teacher role."
      });
    });
}

module.exports = teacherMiddleware;