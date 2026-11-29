
const express = require("express");
const router = express.Router();

const Announcement = require("../models/Announcement");
const authMiddleware = require("../middleware/authMiddleware");
const teacherMiddleware = require("../middleware/teacherMiddleware");

// CREATE ANNOUNCEMENT
router.post(
  "/",
  authMiddleware,
  teacherMiddleware,
  function (req, res) {
    const title = req.body.title;
    const description = req.body.description;
    const category = req.body.category;
    const audience = req.body.audience;
    const expiryDate = req.body.expiryDate;
    const status = req.body.status || "Draft";

    // Validate required fields
    if (!title || !description || !category || !audience) {
      return res.status(400).json({
        message: "Please provide all required fields."
      });
    }

    const validCategories = [
      "Important",
      "Academic",
      "Event",
      "General"
    ];

    if (!validCategories.includes(category)) {
      return res.status(400).json({
        message: "Invalid announcement category."
      });
    }

    if (!["Draft", "Published"].includes(status)) {
      return res.status(400).json({
        message: "Invalid announcement status."
      });
    }

    // Save announcement in MongoDB
    Announcement.create({
      title: title,
      description: description,
      category: category,
      audience: audience,
      expiryDate: expiryDate || undefined,
      status: status,
      createdBy: req.user.uid
    })
      .then(function (newAnnouncement) {
        return res.status(201).json({
          message: "Announcement created successfully!",
          announcement: newAnnouncement
        });
      })
      .catch(function (error) {
        console.log("Announcement Creation Error:", error);

        return res.status(500).json({
          message: "Failed to create announcement."
        });
      });
  }
);


// GET ANNOUNCEMENTS CREATED BY LOGGED-IN TEACHER
router.get(
  "/",
  authMiddleware,
  teacherMiddleware,
  function (req, res) {

    const uid = req.user.uid;

    Announcement.find({ createdBy: uid })
      .sort({ createdAt: -1 })
      .then(function (announcements) {

        return res.status(200).json({
          message: "Announcements fetched successfully!",
          count: announcements.length,
          announcements: announcements
        });

      })
      .catch(function (error) {

        console.log("Announcement Fetch Error:", error);

        return res.status(500).json({
          message: "Failed to fetch announcements."
        });

      });

  }
);


const mongoose = require("mongoose");

// DELETE ANNOUNCEMENT
router.delete(
  "/:id",
  authMiddleware,
  teacherMiddleware,
  function (req, res) {

    const announcementId = req.params.id;
    const uid = req.user.uid;

    // Validate MongoDB ID
    if (!mongoose.Types.ObjectId.isValid(announcementId)) {
      return res.status(400).json({
        message: "Invalid announcement ID."
      });
    }

    // Delete only if it belongs to this teacher
    Announcement.findOneAndDelete({
      _id: announcementId,
      createdBy: uid
    })
      .then(function (deletedAnnouncement) {

        if (!deletedAnnouncement) {
          return res.status(404).json({
            message: "Announcement not found."
          });
        }

        return res.status(200).json({
          message: "Announcement deleted successfully!"
        });

      })
      .catch(function (error) {

        console.log("Announcement Delete Error:", error);

        return res.status(500).json({
          message: "Failed to delete announcement."
        });

      });

  }
);


// UPDATE ANNOUNCEMENT
router.put(
  "/:id",
  authMiddleware,
  teacherMiddleware,
  function (req, res) {
    const announcementId = req.params.id;
    const uid = req.user.uid;

    const title = req.body.title;
    const description = req.body.description;
    const category = req.body.category;
    const audience = req.body.audience;
    const expiryDate = req.body.expiryDate;
    const status = req.body.status;

    if (!mongoose.Types.ObjectId.isValid(announcementId)) {
      return res.status(400).json({
        message: "Invalid announcement ID."
      });
    }

    if (!title || !description || !category || !audience) {
      return res.status(400).json({
        message: "Please provide all required fields."
      });
    }

    const validCategories = [
      "Important",
      "Academic",
      "Event",
      "General"
    ];

    if (!validCategories.includes(category)) {
      return res.status(400).json({
        message: "Invalid announcement category."
      });
    }

    if (!["Draft", "Published"].includes(status)) {
      return res.status(400).json({
        message: "Invalid announcement status."
      });
    }

    Announcement.findOneAndUpdate(
      {
        _id: announcementId,
        createdBy: uid
      },
      {
        title: title,
        description: description,
        category: category,
        audience: audience,
        expiryDate: expiryDate || undefined,
        status: status
      },
      {
        new: true,
        runValidators: true
      }
    )
      .then(function (updatedAnnouncement) {
        if (!updatedAnnouncement) {
          return res.status(404).json({
            message: "Announcement not found."
          });
        }

        return res.status(200).json({
          message: "Announcement updated successfully!",
          announcement: updatedAnnouncement
        });
      })
      .catch(function (error) {
        console.log("Announcement Update Error:", error);

        return res.status(500).json({
          message: "Failed to update announcement."
        });
      });
  }
);





// GET PUBLISHED ANNOUNCEMENTS FOR STUDENTS
router.get(
  "/student",
  authMiddleware,
  function (req, res) {

    Announcement.find({ status: "Published" })
      .sort({ createdAt: -1 })
      .then(function (announcements) {

        return res.status(200).json({
          message: "Published announcements fetched successfully!",
          count: announcements.length,
          announcements: announcements
        });

      })
      .catch(function (error) {

        console.log("Student Announcement Fetch Error:", error);

        return res.status(500).json({
          message: "Failed to fetch announcements."
        });

      });

  }
);

module.exports = router;
