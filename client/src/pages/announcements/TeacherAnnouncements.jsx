
import { useEffect, useState } from "react";
import axios from "axios";
import auth from "../../firebase";
import { onAuthStateChanged } from "firebase/auth";

import {
  Megaphone,
  Plus,
  AlertCircle,
  BookOpen,
  CalendarDays,
  Tag,
  Users,
  FileText,
  Send,
  ChevronDown,
  Pencil,
  Trash2,
  Layers,
} from "lucide-react";

function TeacherAnnouncements() {
  // Form states
  const [category, setCategory] = useState("Important");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [audience, setAudience] = useState("All Students");
  const [expiryDate, setExpiryDate] = useState("");

  // Filter state
  const [activeFilter, setActiveFilter] = useState("All");
  const [editingId, setEditingId] = useState(null);

  // Sample announcements
const [announcements, setAnnouncements] = useState([]);
const [loading, setLoading] = useState(true);
const [error, setError] = useState("");
const [saving, setSaving] = useState(false);

// Fetch teacher announcements

useEffect(() => {
  const unsubscribe = onAuthStateChanged(auth, (user) => {
    if (!user) {
      setError("Please log in to view announcements.");
      setLoading(false);
      return;
    }

    user.getIdToken()
      .then((token) => {
        return axios.get(
          "https://smart-school-connect-7b1m.onrender.com/api/announcements",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
      })
      .then((response) => {
        setAnnouncements(response.data.announcements);
        setError("");
      })
      .catch((error) => {
        console.error("Fetch Error:", error);
        setError("Failed to load announcements.");
      })
      .finally(() => {
        setLoading(false);
      });
  });

  return () => unsubscribe();
}, []);


  const resetForm = () => {
  setTitle("");
  setDescription("");
  setCategory("Important");
  setAudience("All Students");
  setExpiryDate("");
  setEditingId(null);
};
  // Category configuration
  const categories = [
    {
      name: "Important",
      icon: AlertCircle,
      active: "border-red-400 bg-red-50 text-red-600",
      iconColor: "text-red-500",
      hover: "hover:border-red-300 hover:bg-red-50",
    },
    {
      name: "Academic",
      icon: BookOpen,
      active: "border-blue-400 bg-blue-50 text-blue-700",
      iconColor: "text-blue-500",
      hover: "hover:border-blue-300 hover:bg-blue-50",
    },
    {
      name: "Event",
      icon: CalendarDays,
      active: "border-purple-400 bg-purple-50 text-purple-700",
      iconColor: "text-purple-500",
      hover: "hover:border-purple-300 hover:bg-purple-50",
    },
    {
      name: "General",
      icon: Tag,
      active: "border-amber-400 bg-amber-50 text-amber-700",
      iconColor: "text-amber-500",
      hover: "hover:border-amber-300 hover:bg-amber-50",
    },
  ];

  // Add announcement
 // Add announcement to MongoDB
const addAnnouncement = (status) => {
  if (!title.trim() || !description.trim()) {
    alert("Please enter both title and description.");
    return;
  }

  const user = auth.currentUser;

  if (!user) {
    alert("Please login again.");
    return;
  }

  setSaving(true);

  user.getIdToken()
    .then(function (token) {
      return axios.post(
        "https://smart-school-connect-7b1m.onrender.com/api/announcements",
        {
          title: title.trim(),
          description: description.trim(),
          category: category,
          audience: audience,
          expiryDate: expiryDate || undefined,
          status: status
        },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );
    })
    .then(function (response) {
      setAnnouncements((previous) => [
        response.data.announcement,
        ...previous
      ]);

      resetForm();
      setActiveFilter("All");

      alert(
        status === "Published"
          ? "Announcement published successfully!"
          : "Announcement saved as draft!"
      );
    })
    .catch(function (error) {
      console.log("Announcement Creation Error:", error);

      alert(
        error.response?.data?.message ||
        "Failed to create announcement."
      );
    })
    .finally(function () {
      setSaving(false);
    });
};

    const newAnnouncement = {
      id: Date.now(),
      title: title.trim(),
      description: description.trim(),
      category,
      audience,
      expiryDate,
      date: new Date().toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
      status,
    };


  // Publish announcement
  const handlePublish = () => {
    addAnnouncement("Published");
  };

  // Save as draft
  const handleSaveDraft = () => {
    addAnnouncement("Draft");
  };

  // Delete announcement
 // Delete announcement (currently frontend only)
const handleDelete = (id) => {
  const confirmDelete = window.confirm(
    "Are you sure you want to delete this announcement?"
  );

  if (!confirmDelete) return;

  auth.currentUser
    .getIdToken()
    .then((token) => {
      return axios.delete(
        `https://smart-school-connect-7b1m.onrender.com/api/announcements/${id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
    })
    .then((response) => {
      // Update the UI only after successful deletion
      setAnnouncements((previous) =>
        previous.filter((item) => item._id !== id)
      );

      alert("Announcement deleted successfully!");
    })
    .catch((error) => {
      console.error("Delete Error:", error);

      alert(
        error.response?.data?.message ||
        "Failed to delete announcement."
      );
    });
};

// Filter announcements
const filteredAnnouncements = announcements.filter(
  (item) =>
    activeFilter === "All" ||
    item.category === activeFilter
);
  // Load announcement details into the form

const handleEdit = (item) => {
  setEditingId(item._id);

  setTitle(item.title);
  setDescription(item.description);
  setCategory(item.category);
  setAudience(item.audience);
  setExpiryDate(
    item.expiryDate
      ? item.expiryDate.slice(0, 10)
      : ""
  );

  window.scrollTo({
    top: 0,
    behavior: "smooth",
  });
};

// Update existing announcement

const handleUpdate = () => {
  if (!title.trim() || !description.trim()) {
    alert("Please enter both title and description.");
    return;
  }

  const existingAnnouncement = announcements.find(
    (item) => item._id === editingId
  );

  if (!existingAnnouncement) {
    alert("Announcement not found.");
    return;
  }

  auth.currentUser
    .getIdToken()
    .then((token) => {
      return axios.put(
        `https://smart-school-connect-7b1m.onrender.com/api/announcements/${editingId}`,
        {
          title: title.trim(),
          description: description.trim(),
          category,
          audience,
          expiryDate: expiryDate || undefined,
          status: existingAnnouncement.status,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
    })
    .then((response) => {
      const updatedAnnouncement = response.data.announcement;

      setAnnouncements((previous) =>
        previous.map((item) =>
          item._id === editingId
            ? updatedAnnouncement
            : item
        )
      );

      resetForm();

      alert("Announcement updated successfully!");
    })
    .catch((error) => {
      console.error("Update Error:", error);

      alert(
        error.response?.data?.message ||
        "Failed to update announcement."
      );
    });
};

  return (
    <div className="min-h-screen bg-blue-100 p-4 sm:p-6 lg:p-8">

      {/* Page Header */}
      <div className="mb-6 flex items-center gap-4">

        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-blue-200 text-blue-700">
          <Megaphone size={28} strokeWidth={2} />
        </div>

        <div>
          <h1 className="text-3xl font-bold text-slate-800 sm:text-4xl">
            Announcements
          </h1>

          <p className="text-sm text-slate-600 sm:text-base">
            Create and Manage school announcements for students
          </p>
        </div>

      </div>

      {/* Create Announcement Form */}
      <div className="rounded-2xl bg-white p-5 shadow-sm sm:p-7">

        {/* Form Header */}
        <div className="mb-7 flex items-center gap-3">

          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-amber-100 text-amber-500">
            <Plus size={21} strokeWidth={2.5} />
          </div>

          <h2 className="text-lg font-bold text-slate-800 sm:text-xl">
           {editingId ? "Update Announcement" : "Publish Announcement"}
          </h2>

        </div>

        {/* Title */}
        <div className="mb-6 grid grid-cols-1 items-center gap-2 sm:grid-cols-[120px_1fr] sm:gap-3">

          <label className="font-semibold text-slate-800">
            Title:
          </label>

          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Enter announcement title"
            className="w-full rounded-lg border border-slate-300 px-3 py-3 text-sm text-slate-800 outline-none transition-all placeholder:text-slate-400 focus:border-amber-400 focus:ring-2 focus:ring-amber-100"
          />

        </div>

        {/* Description */}
        <div className="mb-6 grid grid-cols-1 items-start gap-2 sm:grid-cols-[120px_1fr] sm:gap-3">

          <label className="pt-2 font-semibold text-slate-800">
            Description:
          </label>

          <textarea
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Write your announcement here..."
            className="w-full resize-none rounded-lg border border-slate-300 px-3 py-3 text-sm text-slate-800 outline-none transition-all placeholder:text-slate-400 focus:border-amber-400 focus:ring-2 focus:ring-amber-100"
          />

        </div>

        {/* Category Selection */}
        <div className="mb-7 grid grid-cols-1 items-start gap-3 sm:grid-cols-[120px_1fr] sm:items-center sm:gap-3">

          <label className="font-semibold text-slate-800">
            Category <span className="text-red-500">*</span>
          </label>

          <div className="flex flex-wrap items-center gap-3">

            {categories.map((item) => {
              const Icon = item.icon;
              const isSelected = category === item.name;

              return (
                <button
                  key={item.name}
                  type="button"
                  onClick={() => setCategory(item.name)}
                  aria-pressed={isSelected}
                  className={`inline-flex h-11 min-w-[130px] items-center justify-center gap-2 rounded-full border-2 px-5 text-sm font-semibold transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm focus:outline-none focus:ring-2 focus:ring-amber-300 focus:ring-offset-2 ${
                    isSelected
                      ? item.active
                      : `border-slate-200 bg-white text-slate-700 ${item.hover}`
                  }`}
                >
                  <Icon
                    size={18}
                    strokeWidth={2}
                    className={`shrink-0 ${
                      isSelected ? "" : item.iconColor
                    }`}
                  />

                  <span className="whitespace-nowrap">
                    {item.name}
                  </span>
                </button>
              );
            })}

          </div>

        </div>

        {/* Target Audience and Expiry Date */}
        <div className="mb-7 grid grid-cols-1 gap-6 lg:grid-cols-2">

          {/* Target Audience */}
          <div className="grid grid-cols-1 items-center gap-2 sm:grid-cols-[145px_1fr] sm:gap-3">

            <label className="whitespace-nowrap font-semibold text-slate-800">
              Target Audience <span className="text-red-500">*</span>
            </label>

            <div className="relative w-full">

              <Users
                size={19}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
              />

              <select
                value={audience}
                onChange={(e) => setAudience(e.target.value)}
                className="w-full appearance-none rounded-lg border border-slate-300 bg-white py-3 pl-10 pr-10 text-sm text-slate-700 outline-none transition-all hover:border-slate-400 focus:border-amber-400 focus:ring-2 focus:ring-amber-100"
              >
                <option>All Students</option>
                <option>Grade VI</option>
                <option>Grade VII</option>
                <option>Grade VIII</option>
                <option>Grade IX</option>
                <option>Grade X</option>
                <option>Grade XI</option>
                <option>Grade XII</option>
                <option>Teachers</option>
                <option>Parents</option>
                <option>Staff</option>
              </select>

              <ChevronDown
                size={17}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500"
              />

            </div>

          </div>

          {/* Expiry Date */}
          <div className="grid grid-cols-1 items-center gap-2 sm:grid-cols-[160px_1fr] sm:gap-3">

            <label className="whitespace-nowrap font-semibold text-slate-800">
              Expiry Date
              <span className="font-normal text-slate-500">
                {" "}(Optional)
              </span>
            </label>

            <input
              type="date"
              value={expiryDate}
              onChange={(e) => setExpiryDate(e.target.value)}
              min={new Date().toISOString().split("T")[0]}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-3 text-sm text-slate-700 outline-none transition-all hover:border-slate-400 focus:border-amber-400 focus:ring-2 focus:ring-amber-100"
            />

          </div>

        </div>

        {/* Action Buttons */}
      <div className="flex flex-col justify-end gap-3 sm:flex-row">

  {editingId && (
    <button
      type="button"
      onClick={resetForm}
      className="rounded-full border-2 border-slate-200 px-6 py-3 font-semibold text-slate-700 transition hover:bg-slate-100"
    >
      Cancel
    </button>
  )}

  <button
    type="button"
    onClick={editingId ? handleUpdate : handleSaveDraft}
    className="inline-flex h-12 items-center justify-center gap-2 rounded-full border-2 border-slate-200 bg-white px-6 font-semibold text-slate-800 transition hover:bg-slate-100"
  >
    <FileText size={19} />
    {editingId ? "Update Announcement" : "Save as Draft"}
  </button>

  {!editingId && (
    <button
      type="button"
      onClick={handlePublish}
      className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-amber-300 px-7 font-bold text-slate-900 transition hover:bg-amber-400 hover:shadow-md"
    >
      <Send size={19} />
      Publish Announcement
    </button>
  )}

</div>

      </div>

      {/* Manage Announcements */}
      <div className="mt-8 rounded-2xl bg-white p-5 shadow-sm sm:p-6">

        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">

          <div className="flex items-center gap-3">
            <Layers className="text-blue-700" size={24} />

            <h2 className="text-lg font-bold text-slate-800 sm:text-xl">
              Manage Announcements ({announcements.length})
            </h2>
          </div>

          {/* Category Filters */}
          <div className="flex flex-wrap gap-2">

            {["All", "Important", "Academic", "Event", "General"].map(
              (filter) => (
                <button
                  key={filter}
                  type="button"
                  onClick={() => setActiveFilter(filter)}
                  aria-pressed={activeFilter === filter}
                  className={`rounded-full border px-4 py-2 text-sm font-semibold transition-all ${
                    activeFilter === filter
                      ? "border-[#102A43] bg-[#102A43] text-white"
                      : "border-slate-200 text-slate-600 hover:border-amber-300 hover:bg-amber-50"
                  }`}
                >
                  {filter}
                </button>
              )
            )}

          </div>

        </div>

        {/* Announcement Cards */}
        <div className="space-y-4">

          {filteredAnnouncements.map((item) => (

            <div
              key={item._id || item.id}
              className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 p-5 transition hover:border-amber-300 hover:shadow-md sm:flex-row sm:items-center"
            >

              <div className="flex items-start gap-4">

                <div className="shrink-0 rounded-xl bg-blue-50 p-3 text-blue-700">
                  <Megaphone size={24} />
                </div>

                <div className="min-w-0">

                  <div className="mb-2 flex flex-wrap items-center gap-2">

                    <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700">
                      {item.category}
                    </span>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        item.status === "Published"
                          ? "bg-green-100 text-green-700"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {item.status}
                    </span>

                  </div>

                  <h3 className="font-bold text-slate-800">
                    {item.title}
                  </h3>

                  <p className="mt-1 text-sm text-slate-600">
                    {item.description}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-4 text-xs text-slate-500">

                    <span className="inline-flex items-center gap-1">
                      <CalendarDays size={14} />
                      {new Date(item.createdAt).toLocaleDateString("en-IN")}
                    </span>

                    <span className="inline-flex items-center gap-1">
                      <Users size={14} />
                      {item.audience}
                    </span>

                    {item.expiryDate && (
                      <span className="inline-flex items-center gap-1">
                        <CalendarDays size={14} />
                        Expires: {item.expiryDate}
                      </span>
                    )}

                  </div>

                </div>

              </div>

         
<div className="flex shrink-0 flex-wrap items-center gap-2">

  {/* Publish Draft */}
  {item.status === "Draft" && (
    <button
      type="button"
      onClick={() => {
        setAnnouncements((previous) =>
          previous.map((announcement) =>
            announcement.id === item.id
              ? { ...announcement, status: "Published" }
              : announcement
          )
        );

        alert("Draft published successfully!");
      }}
      title="Publish announcement"
      className="rounded-lg bg-green-50 px-3 py-2 text-sm font-semibold text-green-700 transition hover:bg-green-100 active:scale-95"
    >
      <Send size={16} className="mr-1 inline" />
      Publish
    </button>
  )}

  {/* Edit */}
  <button
    type="button"
    onClick={() => handleEdit(item)}
    title="Edit announcement"
    className="rounded-lg bg-blue-50 p-2.5 text-blue-700 transition hover:bg-blue-100 active:scale-95"
  >
    <Pencil size={18} />
  </button>

  {/* Delete */}
  <button
    type="button"
    onClick={() => handleDelete(item._id)}
    title="Delete announcement"
    className="rounded-lg bg-red-50 p-2.5 text-red-600 transition hover:bg-red-100 active:scale-95"
  >
    <Trash2 size={18} />
  </button>

</div>


            </div>

          ))}

          {filteredAnnouncements.length === 0 && (
            <div className="py-12 text-center">

              <Megaphone
                size={40}
                className="mx-auto mb-3 text-slate-300"
              />

              <p className="font-semibold text-slate-600">
                No announcements found
              </p>

              <p className="mt-1 text-sm text-slate-400">
                There are no announcements in this category.
              </p>

            </div>
          )}

        </div>

      </div>

    </div>
  );
}


export default TeacherAnnouncements;
