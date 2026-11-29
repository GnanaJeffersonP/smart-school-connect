import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import ParentLayout from "../../common/ParentLayout";// adjust if your ParentLayout.tsx lives elsewhere
import { ParentDataProvider } from "./shared/parentContext";
import { subscribeToAuth } from "./shared/parentApi";

/* The Parent area wrapper, the same idea as your StudentDashboard layout:
   1. waits for Firebase to say who is signed in (it uses your existing Firebase login),
   2. sends signed-out visitors to /login,
   3. loads the parent's data once and shares it with every parent page,
   4. shows the navbar and the current page (through ParentLayout's <Outlet />).

   Use it as the route element of /parent in App.tsx.

   NOTE: this only decides what to SHOW. The real protection is the backend:
   it must check the parent's token, the parent role, and the parent-child link
   on every request (see PARENT_BACKEND.md). */
export default function ParentDashboard() {
  const [status, setStatus] = useState<"checking" | "signedIn" | "signedOut">("checking");

  useEffect(() => {
    const unsubscribe = subscribeToAuth((user) => setStatus(user ? "signedIn" : "signedOut"));
    return unsubscribe;
  }, []);

  if (status === "checking") {
    return (
      <div className="grid min-h-screen place-items-center bg-[#050d1f] text-slate-300" role="status">
        <span className="flex items-center gap-3">
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-[#F5C76B]/30 border-t-[#F5C76B]" />
          Loading your portal…
        </span>
      </div>
    );
  }

  if (status === "signedOut") return <Navigate to="/login" replace />;

  return (
    <ParentDataProvider>
      <ParentLayout />
    </ParentDataProvider>
  );
}
