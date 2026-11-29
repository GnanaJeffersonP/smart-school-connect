const Student = require("../models/Student");

async function studentMiddleware(req, res, next) {
    try {
        // Firebase UID from the verified token
        const firebaseUid = req.user.uid;

        // Find the student in MongoDB
        const student = await Student.findOne({ firebaseUid });

        if (!student) {
            return res.status(404).json({
                message: "Student profile not found."
            });
        }

        // Ensure the account is actually a student
        if (student.role !== "student") {
            return res.status(403).json({
                message: "Access denied. Student account required."
            });
        }

        // Attach student information to the request
        req.student = student;

        next();

    } catch (error) {
        console.error("Student middleware error:", error.message);

        return res.status(500).json({
            message: "Error verifying student account."
        });
    }
}

module.exports = studentMiddleware;