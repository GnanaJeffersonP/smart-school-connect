
import welcomecard from "../assets/scl.png";
import { useNavigate } from "react-router-dom";

import Logo from "../assets/logo.png";
import { TextReveal } from "./ui/cascade-text";

function Welcomecard() {
    const schoolName = "SMART SCHOOL CONNECT";
    const school = "Elora International School";
    const tagline = "Learn • Grow • Achieve";
    const reserved =
        "© 2026 Elora International School. All rights reserved.";
          const navigate = useNavigate();

    return (
        <div className="relative w-full min-h-screen overflow-hidden">

            {/* Background Image */}
            <img
                src={welcomecard}
                alt="Elora School Campus"
                className="absolute inset-0 w-full h-full object-cover"
            />

            {/* Dark Navy Overlay */}
            <div className="absolute inset-0 bg-[#102A43]/60" />

            {/* Welcome Content */}
            <div className="relative z-10 min-h-screen flex flex-col
        items-center justify-center text-center px-4 py-10">

                {/* School Logo */}
                <img
                    src={Logo}
                    alt="Elora School Logo"
                    className="w-28 h-28 md:w-40 md:h-40
          object-contain mb-5
          drop-shadow-[0_0_15px_#D4AF37]
          animate-[fadeIn_1s_ease-out]"
                />

                {/* School Name */}
                <h2 className="text-xl sm:text-2xl md:text-4xl
          font-semibold tracking-[0.15em] md:tracking-[0.2em]
          text-[#F5C76B]
          animate-[fadeIn_1.2s_ease-out]">
                    {school}
                </h2>

                {/* Animated Main Heading */}
                <h1 className="mt-7 max-w-full
          animate-[fadeIn_1.8s_ease-out]">
                    <TextReveal
                        text="SMART SCHOOL CONNECT"
                        as="span"
                        fontSize="clamp(1.7rem, 5vw, 4.5rem)"
                        color="#FFFFFF"
                        hoverColor="#38BDF8"
                        duration={350}
                        staggerDelay={25}
                        direction="up"
                    />
                </h1>

                {/* Tagline */}
                <p className="mt-6 text-base sm:text-lg md:text-2xl
          tracking-widest text-[#DCEAF7]
          animate-[fadeIn_2.4s_ease-out]">
                    {tagline}
                </p>

                {/* Decorative Line */}
                <div className="mt-7 h-1 w-24 rounded-full
          bg-[#F5C76B] animate-pulse" />

                {/* Login and Signup Buttons */}
                <div className="mt-10 flex flex-wrap
          items-center justify-center gap-5
          animate-[fadeIn_3s_ease-out]">

                    {/* Login */}
                    <button onClick={() => navigate("/login")}
                        type="button"
                        className="
              rounded-full px-10 py-3
              bg-gradient-to-r from-[#B8860B]
              via-[#F5C76B] to-[#D4AF37]
              text-[#102A43] text-lg font-bold
              tracking-wide
              border-2 border-[#FFE5A0]
              shadow-[0_0_12px_#D4AF37,0_0_25px_#E8C878]
              hover:scale-110
              hover:shadow-[0_0_18px_#F5C76B,0_0_35px_#D4AF37]
              active:scale-95
              transition-all duration-500 cursor-pointer
            ">
                        Login
                    </button>

                    {/* Sign Up */}
                    <button onClick={() => navigate("/signup")}
                        type="button"
                        className="
              rounded-full px-10 py-3
              bg-white/10 backdrop-blur-md
              text-white text-lg font-semibold
              tracking-wide
              border-2 border-[#F5C76B]
              shadow-[0_0_8px_#D4AF37]
              hover:bg-[#F5C76B]
              hover:text-[#102A43]
              hover:scale-110
              hover:shadow-[0_0_18px_#F5C76B,0_0_30px_#D4AF37]
              active:scale-95
              transition-all duration-500 cursor-pointer
            ">
                        Sign Up
                    </button>

                </div>

                {/* Footer */}
                <footer className="mt-12 text-xs sm:text-sm md:text-base
          text-[#DCEAF7]/80">
                    {reserved}
                </footer>

            </div>
        </div>
    );
}

export default Welcomecard;
