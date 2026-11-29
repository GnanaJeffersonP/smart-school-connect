
import { useState, useRef, useEffect } from "react";
import { useOutletContext } from "react-router-dom";

import {
  User,
  Pencil,
  Camera,
  BookOpen,
  Mail,
  Phone,
  Home,
  Droplet,
  CalendarDays,
  IdCard,
  FileText,
  ShieldCheck,
  GraduationCap,
  Layers,
  Users,
  FlaskConical,
} from "lucide-react";

import "./Profile.css";

// Initial profile data
const initialData = {
  fullName: "",
  dob: "2008-05-14",
  bloodGroup: "O+",
  email: "",
  phone: "",
  address: "12, Church Street, Dindigul, Tamil Nadu – 624001",
  grade: "Grade XII",
  section: "A",
  academicYear: "2026 – 2027",
  stream: "Science",
  photo: "",
};

const bloodGroups = [
  "A+", "A-", "B+", "B-",
  "AB+", "AB-", "O+", "O-",
];

// Format date
function formatDate(value) {
  if (!value) return "";

  return new Date(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default function Profile() {
  // Get logged-in student from StudentDashboard
  const { student } = useOutletContext();

  const [profile, setProfile] = useState(initialData);
  const [form, setForm] = useState(initialData);

  const [isEditing, setIsEditing] = useState(false);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");

  const fileRef = useRef(null);

  // Load registered student information
  useEffect(() => {
    if (!student) return;

    const studentProfile = {
      ...initialData,
      fullName: student.username || "",
      email: student.email || "",
      phone: student.phone || "",
    };

    setProfile(studentProfile);
    setForm(studentProfile);
  }, [student]);

  // Update form fields
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Profile photo upload
  const handlePhoto = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setMessage("Please select a valid image.");
      return;
    }

    const url = URL.createObjectURL(file);

    setForm((previous) => ({
      ...previous,
      photo: url,
    }));

    setProfile((previous) => ({
      ...previous,
      photo: url,
    }));
  };

  // Start editing
  const startEdit = () => {
    setForm(profile);
    setErrors({});
    setMessage("");
    setIsEditing(true);
  };

  // Cancel editing
  const cancelEdit = () => {
    setForm(profile);
    setErrors({});
    setIsEditing(false);
  };

  // Validate editable fields
  const validate = () => {
    const newErrors = {};

    if (!form.dob) {
      newErrors.dob = "Date of birth is required";
    }

    if (!form.address.trim()) {
      newErrors.address = "Address is required";
    }

    return newErrors;
  };

  // Save profile
  const saveProfile = () => {
    const newErrors = validate();

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) return;

    setProfile(form);
    setIsEditing(false);

    setMessage("Profile updated successfully");

    setTimeout(() => {
      setMessage("");
    }, 3000);
  };

  // Render profile fields
  const renderField = (name, type = "text") => {
    const lockedFields = [
      "fullName",
      "email",
      "phone",
      "grade",
      "section",
      "academicYear",
      "stream",
    ];

    if (!isEditing || lockedFields.includes(name)) {
      return (
        <strong>
          {name === "dob"
            ? formatDate(profile.dob)
            : profile[name]}
        </strong>
      );
    }

    return (
      <>
        {type === "textarea" ? (
          <textarea
            name={name}
            value={form[name]}
            onChange={handleChange}
            rows={3}
          />
        ) : type === "blood" ? (
          <select
            name={name}
            value={form[name]}
            onChange={handleChange}
          >
            {bloodGroups.map((blood) => (
              <option key={blood} value={blood}>
                {blood}
              </option>
            ))}
          </select>
        ) : (
          <input
            type={type}
            name={name}
            value={form[name]}
            onChange={handleChange}
          />
        )}

        {errors[name] && (
          <span className="error">
            {errors[name]}
          </span>
        )}
      </>
    );
  };

  // Main JSX
  return (
    <div className="page">

      {/* Header */}
      <header className="header">

        <div className="header-left">
          <div className="header-icon">
            <User size={26} />
          </div>

          <div>
            <h1>My Profile</h1>
            <p>
              View and manage your personal and academic information.
            </p>
          </div>
        </div>

        {isEditing ? (
          <div className="btn-group">
            <button
              className="btn btn-light"
              onClick={cancelEdit}
            >
              Cancel
            </button>

            <button
              className="btn btn-yellow"
              onClick={saveProfile}
            >
              Save Changes
            </button>
          </div>
        ) : (
          <button
            className="btn btn-yellow"
            onClick={startEdit}
          >
            <Pencil size={16} />
            Edit Profile
          </button>
        )}

      </header>

      {message && (
        <div className="toast">
          {message}
        </div>
      )}

      <div className="layout">

        {/* Left profile card */}
        <aside className="card-left">

          <div className="card-top">

            <div className="avatar-wrap">

              <div className="avatar">
                {profile.photo ? (
                  <img
                    src={profile.photo}
                    alt="Profile"
                  />
                ) : (
                  <User
                    size={70}
                    color="#9aa5b8"
                  />
                )}
              </div>

              <button
                className="camera"
                onClick={() => fileRef.current?.click()}
                aria-label="Change photo"
              >
                <Camera size={16} />
              </button>

              <input
                type="file"
                accept="image/*"
                ref={fileRef}
                onChange={handlePhoto}
                hidden
              />

            </div>

            <h2>{profile.fullName || "Student"}</h2>

            <span className="badge">
              Student
            </span>

            <p className="grade-line">
              <BookOpen size={16} />
              {profile.grade} – {profile.stream}
            </p>

          </div>

          <ul className="card-bottom">

            <li>
              <IdCard size={16} />
              <span>Student ID</span>
              <b>ELR2026S047</b>
            </li>

            <li>
              <FileText size={16} />
              <span>Admission No.</span>
              <b>A2024/1187</b>
            </li>

            <li>
              <ShieldCheck size={16} />
              <span>Status</span>
              <b className="active">Active</b>
            </li>

          </ul>

        </aside>

        {/* Right profile details */}
        <main className="right">

          {/* Personal Information */}
          <section className="panel">

            <h3>
              <span className="title-icon">
                <IdCard size={18} />
              </span>
              Personal Information
            </h3>

            <div className="info-grid">

              <div className="info-col">

                <div className="info-row">
                  <div className="icon">
                    <User size={18} />
                  </div>

                  <div className="info-text">
                    <label>Full Name</label>
                    {renderField("fullName")}
                  </div>
                </div>

                <div className="info-row">
                  <div className="icon">
                    <CalendarDays size={18} />
                  </div>

                  <div className="info-text">
                    <label>Date of Birth</label>
                    {renderField("dob", "date")}
                  </div>
                </div>

                <div className="info-row">
                  <div className="icon">
                    <Droplet size={18} />
                  </div>

                  <div className="info-text">
                    <label>Blood Group</label>
                    {renderField("bloodGroup", "blood")}
                  </div>
                </div>

              </div>

              <div className="info-col">

                <div className="info-row">
                  <div className="icon">
                    <Mail size={18} />
                  </div>

                  <div className="info-text">
                    <label>Email</label>
                    {renderField("email", "email")}
                  </div>
                </div>

                <div className="info-row">
                  <div className="icon">
                    <Phone size={18} />
                  </div>

                  <div className="info-text">
                    <label>Phone</label>
                    {renderField("phone", "tel")}
                  </div>
                </div>

                <div className="info-row">
                  <div className="icon">
                    <Home size={18} />
                  </div>

                  <div className="info-text">
                    <label>Address</label>
                    {renderField("address", "textarea")}
                  </div>
                </div>

              </div>

            </div>

          </section>

          {/* Academic Information */}
          <section className="panel">

            <h3>
              <span className="title-icon">
                <GraduationCap size={18} />
              </span>
              Academic Information
            </h3>

            <div className="academic-grid">

              <div className="tile tile-yellow">
                <Layers size={20} color="#e0a100" />
                <label>Grade / Class</label>
                {renderField("grade")}
              </div>

              <div className="tile tile-blue">
                <BookOpen size={20} color="#2f5fd0" />
                <label>Section</label>
                {renderField("section")}
              </div>

              <div className="tile tile-green">
                <Users size={20} color="#2e9e5b" />
                <label>Academic Year</label>
                {renderField("academicYear")}
              </div>

              <div className="tile tile-purple">
                <FlaskConical size={20} color="#6b46c1" />
                <label>Stream</label>
                {renderField("stream")}
              </div>

            </div>

          </section>

        </main>

      </div>

    </div>
  );
}
