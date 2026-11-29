
import { useState } from "react";
import { Link } from "react-router-dom";
import login from "../assets/Login.png";
import API_URL from "../config/api";

import {
  createUserWithEmailAndPassword,
  updateProfile,
  getIdToken,
  sendEmailVerification,
  reload,
  signOut
} from "firebase/auth";
import auth from "../firebase.js";

function Signup() {
  const [role, setRole] = useState("student");
  const [invitationCode, setInvitationCode] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [terms, setTerms] = useState(false);
  const [pendingParentUser, setPendingParentUser] = useState(null);
  const [className, setClassName] = useState("");
const [section, setSection] = useState("");
const CLASS_OPTIONS = [
  "Grade VI",
  "Grade VII",
  "Grade VIII",
  "Grade IX",
  "Grade X",
  "Grade XI",
  "Grade XII",
];

const SECTION_OPTIONS = ["A", "B", "C"];

  const inputStyle =
    "w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-4 text-base text-[#102A43] placeholder-gray-400 outline-none transition-all focus:border-[#D4AF37] focus:ring-2 focus:ring-[#D4AF37]/20";

  const labelStyle =
    "block text-sm font-semibold text-[#102A43] mb-2";

  const roleStyle = (selected: boolean) =>
    `flex flex-col items-center justify-center gap-2 rounded-xl border-2 py-4 font-semibold transition-all duration-300 ${
      selected
        ? "bg-[#102A43] text-white border-[#D4AF37] shadow-lg"
        : "bg-gray-50 text-[#102A43] border-gray-200 hover:border-[#D4AF37] hover:bg-amber-50"
    }`;


    const handleCompleteParentRegistration = async () => {
  try {
    await reload(pendingParentUser);

    if (!pendingParentUser.emailVerified) {
      alert("Your email is not verified yet. Please check your inbox.");
      return;
    }

    const token = await getIdToken(pendingParentUser, true);

    const response = await fetch(`${API_URL}/api/parents/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        username: username.trim(),
        phone: phone,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Parent registration failed.");
    }

    alert("Parent registration completed successfully! 🎉");

    await signOut(auth);
    window.location.href = "/login";

  } catch (error) {
    console.error("Parent Registration Error:", error);
    alert(error.message || "Something went wrong.");
  }
};

 

const handleSignup = (e: React.FormEvent<HTMLFormElement>) => {
  e.preventDefault();

  if (password !== confirmPassword) {
    alert("Passwords do not match!");
    return;
  }

  if (!terms) {
    alert("Please accept the Terms & Conditions.");
    return;
  }

  if (role === "teacher" && !invitationCode.trim()) {
    alert("Please enter your school invitation code.");
    return;
  }

 if (role === "parent") {
  createUserWithEmailAndPassword(auth, email, password)
    .then((userCredential) => {
      const user = userCredential.user;

      return updateProfile(user, {
        displayName: username.trim(),
      }).then(() => sendEmailVerification(user))
        .then(() => {
          setPendingParentUser(user);

          alert(
            "Parent account created! 📧\n\n" +
            "Please verify your email, then return here and click " +
            "'I have verified my email'."
          );
        });
    })
    .catch((error) => {
      console.error("Parent Signup Error:", error);
      alert(error.message);
    });
    if (role === "student" && (!className || !section)) {
  alert("Please select your class and section.");
  return;
}

  return;
}

  // Create Firebase account
  createUserWithEmailAndPassword(auth, email, password)

    .then((userCredential) => {
      const user = userCredential.user;

      // Save the user's display name in Firebase
      return updateProfile(user, {
        displayName: username.trim()
      }).then(() => getIdToken(user, true));
    })

    .then((token) => {
      const endpoint =
        role === "teacher"
          ? `${API_URL}/api/teachers/register`
          : `${API_URL}/register`;

     const requestBody =
  role === "teacher"
    ? {
        username: username.trim(),
        phone: phone,
        invitationCode: invitationCode.trim()
      }
    : {
        username: username.trim(),
        phone: phone,
        className: className,
        section: section
      };

      return fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(requestBody)
      });
    })

    .then((response) => {
      return response.json().then((data) => {
        if (!response.ok) {
          throw new Error(data.message || "Registration failed.");
        }

        return data;
      });
    })

    .then((data) => {
      alert(
        role === "teacher"
          ? "Teacher registration completed successfully!"
          : "Student registration completed successfully!"
      );

      console.log("Registration:", data);

      window.location.href = "/login";
    })

    .catch((error) => {
      console.error("Signup Error:", error.message);
      alert(error.message);
    });
};



  return (
    <div className="min-h-screen w-full bg-[#F3F6FA] flex items-center justify-center p-3 sm:p-5 lg:p-6">

      <div className="w-full max-w-[1450px] min-h-[850px] bg-white rounded-3xl overflow-hidden shadow-2xl grid grid-cols-1 lg:grid-cols-[0.9fr_1.1fr]">

        {/* LEFT BRANDING PANEL */}

        <div className="relative min-h-[400px] lg:min-h-[850px] overflow-hidden">

          <img
            src={login}
            alt="Elora International School"
            className="absolute inset-0 w-full h-full object-cover"
          />

          <div className="absolute inset-0 bg-gradient-to-b from-[#102A43]/85 via-[#102A43]/75 to-[#071A2C]/95" />

          <div className="relative z-10 min-h-[400px] lg:min-h-[850px] h-full flex flex-col justify-between p-8 sm:p-12 xl:p-16 text-white">

            {/* BRANDING */}

            <div>
              <div className="w-20 h-20 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center text-4xl mb-6 backdrop-blur-md">
                🎓
              </div>

              <h1 className="text-4xl sm:text-5xl font-extrabold tracking-wide">
                ELORA
              </h1>

              <h2 className="text-xl sm:text-2xl font-semibold tracking-[4px] mt-1">
                INTERNATIONAL SCHOOL
              </h2>

              <div className="w-24 h-1.5 bg-[#D4AF37] rounded-full mt-6" />

              <p className="text-sm text-blue-100 mt-5 tracking-[3px] font-semibold">
                SMART SCHOOL CONNECT
              </p>
            </div>

            {/* MAIN MESSAGE */}

            <div className="my-12">

              <p className="text-[#F5D98B] uppercase tracking-[4px] text-sm font-bold mb-6">
                Your Future Starts Here
              </p>

              <h2 className="text-5xl sm:text-6xl xl:text-7xl font-extrabold leading-tight">
                Learn.
                <br />
                Grow.
                <br />
                <span className="text-[#F5D98B]">
                  Achieve.
                </span>
              </h2>

              <p className="text-blue-100 text-base sm:text-lg leading-relaxed mt-8 max-w-lg">
                Join our digital learning community and experience a smarter,
                more connected educational journey.
              </p>

              <div className="flex gap-3 mt-10">
                <div className="h-1.5 w-16 bg-[#D4AF37] rounded-full" />
                <div className="h-1.5 w-6 bg-white/50 rounded-full" />
                <div className="h-1.5 w-6 bg-white/50 rounded-full" />
              </div>

            </div>

            {/* FOOTER */}

            <div className="border-t border-white/20 pt-6">
              <p className="text-sm text-blue-200">
                © 2026 Elora International School. All rights reserved.
              </p>
            </div>

          </div>
        </div>

        {/* RIGHT SIGNUP PANEL */}

        <div className="flex flex-col justify-center px-6 py-10 sm:px-10 lg:px-12 xl:px-16 2xl:px-20">

          {/* HEADING */}

          <div className="mb-9">

            <p className="text-[#B8860B] text-sm font-bold tracking-[3px] uppercase mb-4">
              Create Your Account
            </p>

            <h2 className="text-4xl sm:text-5xl font-extrabold text-[#102A43]">
              Get Started
            </h2>

            <p className="text-gray-500 text-base mt-4">
              Create your account to access Smart School Connect.
            </p>

            <div className="w-16 h-1 bg-[#D4AF37] rounded-full mt-5" />

          </div>

          <form onSubmit={handleSignup}>

            {/* ROLE SELECTION */}

            <div className="mb-8">

              <label className={labelStyle}>
                I am registering as
              </label>

              <div className="grid grid-cols-3 gap-3 sm:gap-4">

                <button
                  type="button"
                  onClick={() => setRole("student")}
                  className={roleStyle(role === "student")}
                >
                  <span className="text-3xl">🎓</span>
                  <span className="text-sm">Student</span>
                </button>

                <button
                  type="button"
                  onClick={() => setRole("teacher")}
                  className={roleStyle(role === "teacher")}
                >
                  <span className="text-3xl">📚</span>
                  <span className="text-sm">Teacher</span>
                </button>

                <button
                  type="button"
                  onClick={() => setRole("parent")}
                  className={roleStyle(role === "parent")}
                >
                  <span className="text-3xl">👨‍👩‍👧</span>
                  <span className="text-sm">Parent</span>
                </button>

              </div>
            </div>

            {/* FORM FIELDS */}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-5">

              {/* FULL NAME */}

              <div>
                <label className={labelStyle}>
                  Full Name
                </label>

                <input
                  type="text"
                  placeholder="Enter your full name"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  autoComplete="name"
                  className={inputStyle}
                  required
                />
              </div>

              {/* EMAIL */}

              <div>
                <label className={labelStyle}>
                  Email Address
                </label>

                <input
                  type="email"
                  placeholder="Enter your email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  className={inputStyle}
                  required
                />
              </div>


{/* TEACHER INVITATION CODE */}

{role === "teacher" && (
  <div className="sm:col-span-2">
    <label className={labelStyle}>
      School Invitation Code
    </label>

    <input
      type="text"
      placeholder="Enter your teacher invitation code"
      value={invitationCode}
      onChange={(e) => setInvitationCode(e.target.value)}
      className={inputStyle}
      required
    />

    <p className="text-xs text-gray-500 mt-2">
      Enter the invitation code provided by Elora International School.
    </p>
  </div>
)}


              {/* PHONE */}

              <div>
                <label className={labelStyle}>
                  Phone Number
                </label>

                <input
                  type="tel"
                  placeholder="Enter your phone number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  autoComplete="tel"
                  className={inputStyle}
                  required
                />
              </div>

{/* STUDENT CLASS & SECTION */}

{role === "student" && (
  <>
    {/* CLASS */}
    <div>
      <label className={labelStyle}>
        Class
      </label>

      <select
        value={className}
        onChange={(e) => setClassName(e.target.value)}
        className={inputStyle}
        required
      >
        <option value="">Select your class</option>

        {CLASS_OPTIONS.map((classOption) => (
          <option key={classOption} value={classOption}>
            {classOption}
          </option>
        ))}
      </select>
    </div>

    {/* SECTION */}
    <div>
      <label className={labelStyle}>
        Section
      </label>

      <select
        value={section}
        onChange={(e) => setSection(e.target.value)}
        className={inputStyle}
        required
      >
        <option value="">Select section</option>

        {SECTION_OPTIONS.map((sectionOption) => (
          <option key={sectionOption} value={sectionOption}>
            Section {sectionOption}
          </option>
        ))}
      </select>
    </div>
  </>
)}
              {/* PASSWORD */}

              <div>
                <label className={labelStyle}>
                  Password
                </label>

                <input
                  type="password"
                  placeholder="Create a password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="new-password"
                  minLength={6}
                  className={inputStyle}
                  required
                />
              </div>

              {/* CONFIRM PASSWORD */}

              <div className="sm:col-span-2">

                <label className={labelStyle}>
                  Confirm Password
                </label>

                <input
                  type="password"
                  placeholder="Confirm your password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  autoComplete="new-password"
                  className={inputStyle}
                  required
                />

              </div>

            </div>

            {/* TERMS */}

            <div className="flex items-start gap-3 mt-7">

              <input
                type="checkbox"
                checked={terms}
                onChange={(e) => setTerms(e.target.checked)}
                className="mt-1 w-5 h-5 accent-[#B8860B] cursor-pointer"
              />

              <p className="text-sm text-gray-500 leading-relaxed">
                I agree to the{" "}
                <span className="text-[#B8860B] font-semibold cursor-pointer">
                  Terms & Conditions
                </span>
                {" "}and{" "}
                <span className="text-[#B8860B] font-semibold cursor-pointer">
                  Privacy Policy
                </span>.
              </p>

            </div>

            {/* CREATE ACCOUNT */}

            <button
              type="submit"
              className="w-full mt-8 py-4 rounded-xl bg-gradient-to-r from-[#102A43] to-[#145B86] text-white font-bold text-lg shadow-lg hover:shadow-xl hover:-translate-y-1 hover:from-[#145B86] hover:to-[#0284C7] active:scale-[0.98] transition-all duration-300"
            >
              Create Account →
            </button>

            {role === "parent" && pendingParentUser && (
  <button
    type="button"
    onClick={handleCompleteParentRegistration}
    className="mt-4 w-full rounded-xl bg-yellow-500 py-3 font-semibold text-slate-900 hover:bg-yellow-400 transition"
  >
    I have verified my email
  </button>
)}

          </form>

          {/* LOGIN */}

          <div className="text-center mt-8">

            <p className="text-base text-gray-500">
              Already have an account?{" "}
              <Link
                to="/login"
                className="text-[#B8860B] font-bold hover:underline"
              >
                Login
              </Link>
            </p>

          </div>

          {/* DIVIDER */}

          <div className="flex items-center gap-4 my-7">
            <div className="h-px bg-gray-200 flex-1" />

            <span className="text-xs text-gray-400 font-semibold tracking-wider">
              ELORA INTERNATIONAL SCHOOL
            </span>

            <div className="h-px bg-gray-200 flex-1" />
          </div>

          <p className="text-center text-sm text-gray-400">
            Learn • Grow • Achieve
          </p>

        </div>

      </div>

    </div>
  );
}

export default Signup;
