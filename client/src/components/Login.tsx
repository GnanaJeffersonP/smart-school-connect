
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import login from "../assets/Login.png";
import API_URL from "../config/api";
import {
  getIdToken,
  signInWithEmailAndPassword,
  signOut
} from "firebase/auth";
import Logo from "../assets/logo.png";
import auth from "../firebase.js"



function Login() {
  const navigate = useNavigate();

  const [role, setRole] = useState("Student");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);

  
function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
  e.preventDefault();

  signInWithEmailAndPassword(auth, email, password)
    .then((userCredential) => {
      const user = userCredential.user;
      return getIdToken(user, true);
    })
    .then((token) => {
      return fetch(`${API_URL}/profile`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
    })
    .then((response) => {
      return response.json().then((data) => {
        if (!response.ok) {
          throw new Error(data.message || "Failed to verify account.");
        }

        return data;
      });
    })
    .then((data) => {
      const actualRole = data.student?.role;
      const selectedRole = role.toLowerCase();

      // Check whether the selected role matches the account
      if (actualRole !== selectedRole) {
        return signOut(auth).then(() => {
          alert(
            `This account is registered as ${actualRole}. Please select the correct role.`
          );
        });
      }

      // Redirect based on role
      if (actualRole === "teacher") {
        navigate("/teacher");
      } else if (actualRole === "student") {
        navigate("/student");
      } else if (actualRole === "parent") {
        navigate("/parent");
      }
    })
    .catch((error) => {
      console.error("Login Error:", error.message);
      alert(error.message);
    });
}


  const roles = ["Student", "Teacher", "Parent"];

  // Keep your existing JSX return below this line

  return (
    <div className="min-h-screen w-full flex flex-col lg:flex-row bg-[#F1F7FC]">

      {/* LEFT SIDE - SCHOOL INFORMATION */}

{/* LEFT SIDE - SCHOOL BRANDING */}

<div
  className="relative lg:w-[43%] min-h-[650px] lg:min-h-screen
  flex flex-col justify-between overflow-hidden
  px-6 py-10 md:px-12 md:py-12"
>
  {/* Background */}
  <img
    src={login}
    alt="Elora International School Campus"
    className="absolute inset-0 w-full h-full object-cover object-center"
  />

  {/* Gradient Overlay */}
  <div className="absolute inset-0 bg-gradient-to-b
    from-[#071B33]/80 via-[#102A43]/65 to-[#071B33]/95" />

  {/* Decorative Glow */}
  <div className="absolute top-20 left-1/2 -translate-x-1/2
    w-64 h-64 bg-[#38BDF8]/10 blur-[100px] rounded-full" />

  {/* Main Branding */}
  <div className="relative z-10 flex flex-col items-center
    text-center mt-4">

    {/* Logo */}
    <div className="p-3 rounded-full border border-[#38BDF8]/30
      bg-white/5 backdrop-blur-sm
      shadow-[0_0_30px_rgba(56,189,248,0.2)]">

      <img
        src={Logo}
        alt="Elora School Logo"
        className="w-24 h-24 md:w-32 md:h-32 object-contain"
      />
    </div>

    {/* Welcome Label */}
    <p className="mt-7 text-xs md:text-sm
      font-semibold tracking-[0.4em] text-[#38BDF8]">
      WELCOME TO
    </p>

    {/* School Name */}
    <h1 className="mt-3 text-2xl md:text-3xl
      font-bold text-white tracking-wide">
      Elora International School
    </h1>

    {/* Decorative Line */}
    <div className="mt-5 w-24 h-1 rounded-full
      bg-gradient-to-r from-transparent via-[#38BDF8] to-transparent" />

    {/* Platform Title */}
    <h2 className="mt-8 text-3xl md:text-4xl lg:text-5xl
      font-extrabold text-white tracking-wide leading-tight">
      SMART SCHOOL
      <span className="block text-[#38BDF8] mt-1">
        CONNECT
      </span>
    </h2>

    {/* Description */}
    <p className="mt-6 max-w-md text-sm md:text-base
      text-[#DCEAF7]/90 leading-7">
      Bringing students, teachers and parents together
      through one smart and connected learning platform.
    </p>

    {/* Small Feature Label */}
    <div className="mt-7 px-5 py-2 rounded-full
      border border-white/20 bg-white/5 backdrop-blur-md">
      <p className="text-xs tracking-widest text-white/80">
        ONE PLATFORM • THREE ROLES
      </p>
    </div>

  </div>

  {/* Role Cards */}
  <div className="relative z-10 grid grid-cols-3 gap-3 mt-12">

    {/* Student */}
    <div className="group rounded-2xl p-4
      bg-white/[0.08] backdrop-blur-lg
      border border-white/20 text-center
      hover:bg-[#38BDF8]/15 hover:border-[#38BDF8]/60
      hover:-translate-y-2 transition-all duration-300">

      <div className="text-3xl mb-3
        group-hover:scale-110 transition-transform">
        🎓
      </div>

      <h3 className="text-white font-bold text-sm">
        Students
      </h3>

      <p className="mt-2 text-[10px] md:text-xs
        text-[#DCEAF7]/80 leading-relaxed">
        Learn and track progress
      </p>
    </div>

    {/* Teacher */}
    <div className="group rounded-2xl p-4
      bg-white/[0.08] backdrop-blur-lg
      border border-white/20 text-center
      hover:bg-[#38BDF8]/15 hover:border-[#38BDF8]/60
      hover:-translate-y-2 transition-all duration-300">

      <div className="text-3xl mb-3
        group-hover:scale-110 transition-transform">
        📚
      </div>

      <h3 className="text-white font-bold text-sm">
        Teachers
      </h3>

      <p className="mt-2 text-[10px] md:text-xs
        text-[#DCEAF7]/80 leading-relaxed">
        Teach and manage classes
      </p>
    </div>

    {/* Parent */}
    <div className="group rounded-2xl p-4
      bg-white/[0.08] backdrop-blur-lg
      border border-white/20 text-center
      hover:bg-[#38BDF8]/15 hover:border-[#38BDF8]/60
      hover:-translate-y-2 transition-all duration-300">

      <div className="text-3xl mb-3
        group-hover:scale-110 transition-transform">
        👨‍👩‍👧
      </div>

      <h3 className="text-white font-bold text-sm">
        Parents
      </h3>

      <p className="mt-2 text-[10px] md:text-xs
        text-[#DCEAF7]/80 leading-relaxed">
        Stay connected and informed
      </p>
    </div>

  </div>

  {/* Footer */}
  <footer className="relative z-10 mt-10
    text-center text-xs text-white/50">
    © 2026 Elora International School. All rights reserved.
  </footer>

</div>



      {/* RIGHT SIDE - LOGIN FORM */}

      <div className="flex-1 flex items-center justify-center
        px-5 py-12 md:px-12 lg:px-16">

        <div className="w-full max-w-lg bg-white
          rounded-3xl p-6 sm:p-10
          border border-[#DCEAF7]
          shadow-[0_15px_50px_rgba(16,42,67,0.10)]">

          {/* Heading */}
          <div className="text-center">

            <h2 className="text-3xl md:text-4xl
              font-extrabold text-[#102A43]">
              Welcome Back!
            </h2>

            <p className="mt-3 text-[#64748B]">
              Sign in to Smart School Connect
            </p>

          </div>


          {/* Role Selection */}
          <div className="grid grid-cols-3 gap-2 mt-9">

            {roles.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setRole(item)}
                className={`py-3 rounded-xl border text-sm
                  font-semibold transition-all duration-300
                  ${
                    role === item
                      ? "bg-gradient-to-r from-[#0284C7] to-[#1D4ED8] text-white border-transparent shadow-lg shadow-blue-200"
                      : "bg-[#F1F7FC] text-[#102A43] border-[#DCEAF7] hover:border-[#38BDF8]"
                  }`}
              >
                {item}
              </button>
            ))}

          </div>


          {/* Login Form */}
          <form onSubmit={handleSubmit} className="mt-8 space-y-5">

            {/* Email */}
            <div>
              <label className="block mb-2 text-sm
                font-semibold text-[#102A43]">
                Email Address
              </label>

              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                required
                className="w-full px-4 py-3.5 rounded-xl
                  border border-[#CBD5E1] bg-[#F8FAFC]
                  text-[#102A43] outline-none
                  focus:border-[#38BDF8]
                  focus:ring-4 focus:ring-sky-100
                  transition-all"
              />
            </div>


            {/* Password */}
            <div>
              <label className="block mb-2 text-sm
                font-semibold text-[#102A43]">
                Password
              </label>

              <div className="relative">

                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  required
                  className="w-full px-4 py-3.5 pr-20 rounded-xl
                    border border-[#CBD5E1] bg-[#F8FAFC]
                    text-[#102A43] outline-none
                    focus:border-[#38BDF8]
                    focus:ring-4 focus:ring-sky-100
                    transition-all"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2
                    -translate-y-1/2 text-sm font-semibold
                    text-[#0284C7] hover:text-[#102A43]"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>

              </div>
            </div>


            {/* Remember Me & Forgot Password */}
            <div className="flex flex-wrap items-center
              justify-between gap-3 text-sm">

              <label className="flex items-center gap-2
                text-[#475569] cursor-pointer">

                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  className="w-4 h-4 accent-[#0284C7]"
                />

                Remember me
              </label>

              <button
                type="button"
                className="font-semibold text-[#0284C7]
                  hover:text-[#102A43] transition-colors"
              >
                Forgot password?
              </button>

            </div>


            {/* Login Button */}
            <button
              type="submit"
              className="w-full py-4 rounded-xl
                bg-gradient-to-r from-[#0284C7] to-[#1D4ED8]
                text-white text-lg font-bold
                shadow-[0_8px_20px_rgba(2,132,199,0.25)]
                hover:shadow-[0_10px_30px_rgba(2,132,199,0.4)]
                hover:-translate-y-1
                active:scale-95
                transition-all duration-300"
            >
              Login →
            </button>

          </form>


          {/* Back to Home */}
          <div className="mt-8 text-center">

            <button
              type="button"
              onClick={() => navigate("/")}
              className="text-sm font-semibold
                text-[#102A43] hover:text-[#0284C7]
                transition-colors"
            >
              ← Back to Home
            </button>

          </div>

        </div>

      </div>

    </div>
  );
}

export default Login;
