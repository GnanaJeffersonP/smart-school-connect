const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
  firebaseUid: {
    type: String,
    required: true,
    unique: true
  },

  username: {
    type: String,
    required: true
  },

  email: {
    type: String,
    required: true,
    unique: true
  },

  phone: {
    type: String
  },

  role: {
    type: String,
    enum: ['student', 'teacher', 'parent'],
    default: 'student'
  },

  profileImage: {
    type: String,
    default: ''
  },

  // 🎓 Student academic information
  className: {
    type: String,
    default: ''
  },

  section: {
    type: String,
    default: ''
  }

}, { timestamps: true });

module.exports = mongoose.model('Student', studentSchema);