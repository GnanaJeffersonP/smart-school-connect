const express = require('express');
const timetableRoutes = require("./routes/timetableRoutes");
const app = express();
const cors = require('cors');
require('dotenv').config();
const mongoose = require('mongoose');

const Student = require('./models/Student');
const firebaseadmin = require("./config/firebaseadmin");
const middleware = require("./middleware/authMiddleware");
const announcementRoutes = require("./routes/announcementRoutes");
const teacherInvitationRoutes = require("./routes/teacherInvitationRoutes");
const attendanceRoutes = require("./routes/attendanceRoutes");
const parentRoutes = require("./routes/parentRoutes");
const examRoutes = require("./routes/examRoutes");

const teacherRoutes = require("./routes/teacherRoutes");

app.use(cors());
app.use(express.json());

// Connect Announcement Routes
app.use("/api/announcements", announcementRoutes);
app.use("/api/teacher-invitations", teacherInvitationRoutes);

app.use("/api/teachers", teacherRoutes);
app.use("/api/timetable", timetableRoutes);
app.use("/api/attendance", attendanceRoutes);
app.use("/api/parents", parentRoutes);
app.use("/api/exams", examRoutes);
// MongoDB Connection
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected successfully!"))
  .catch((error) => console.log("MongoDB connection failed:", error));

// Home Route
app.get("/", function(req, res) {
  res.send("Hello from the server!");
});

// About Route
app.get("/about", function(req, res) {
  res.send("welcome smart school connect");
});

// Profile Route
app.get("/profile", middleware, function(req, res) {
  const uid = req.user.uid;

  Student.findOne({ firebaseUid: uid })
    .then(function(student) {
      if (!student) {
        return res.status(404).json({
          message: "Student profile not found."
        });
      }

      res.status(200).json({
        message: "Student profile fetched successfully!",
        student
      });
    })
    .catch(function(error) {
      console.log("Profile Fetch Error:", error);

      res.status(500).json({
        message: "Failed to fetch student profile."
      });
    });
});

// Register Route
// Register Route
app.post("/register", middleware, function(req, res) {
  const name = req.body.username;
  const email = req.user.email;
  const phone = req.body.phone;
  const uid = req.user.uid;

  // 🎓 Academic information
  const className = req.body.className || "";
  const section = req.body.section || "";

  console.log("NEW MONGODB REGISTER ROUTE HIT!");

  Student.create({
    firebaseUid: uid,
    username: name,
    email: email,
    phone: phone,
    role: "student",
    className: className,
    section: section
  })
    .then(function(newStudent) {
      res.status(201).json({
        message: "Student profile saved successfully!",
        student: newStudent
      });
    })
    .catch(function(error) {
      console.log("Registration Error:", error);

      res.status(500).json({
        message: "Failed to save student profile."
      });
    });
});

// Update Route
app.put("/update", function(req, res) {
  const name = req.body.name;
  const email = req.body.email;

  console.log("Student Name:", name);
  console.log("Student Email:", email);

  res.json({
    message: "Student updated successfully"
  });
});

// Start Server
// Start Server
const PORT = process.env.PORT || 3000;

app.listen(PORT, function() {
  console.log(`Server started on port ${PORT}`);
});