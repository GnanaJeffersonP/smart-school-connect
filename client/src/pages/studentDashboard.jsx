
import { useState, useEffect } from "react";
import { getIdToken, onAuthStateChanged } from "firebase/auth";
import { Outlet, useNavigate } from "react-router-dom";

import Navbar from "../common/navbar";
import auth from "../firebase.js";

function StudentDashboard() {
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (!user) {
        setLoading(false);
        navigate("/login");
        return;
      }

      getIdToken(user)
        .then((token) => {
          return fetch("http://localhost:3000/profile", {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });
        })
        .then((response) => {
          if (!response.ok) {
            throw new Error("Failed to fetch student profile");
          }

          return response.json();
        })
        .then((data) => {
          console.log("Student Profile:", data.student);
          setStudent(data.student);
          setLoading(false);
        })
        .catch((error) => {
          console.error("Profile Error:", error);
          setLoading(false);
        });
    });

    return () => unsubscribe();
  }, [navigate]);

  if (loading) {
    return <h2 className="p-10 text-xl">Loading student dashboard...</h2>;
  }

  if (!student) {
    return (
      <h2 className="p-10 text-xl">
        Student profile not found. Please contact the administrator.
      </h2>
    );
  }

  return (
    <div>
      <Navbar student={student} />
      <Outlet context={{ student }} />
    </div>
  );
}

export default StudentDashboard;
