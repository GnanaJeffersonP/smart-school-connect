import { Outlet, useNavigate } from "react-router-dom";
import ParentNavbar from "./ParentNavbar";
import { useParentData } from "../pages/parent/shared/parentContext";
import { signOutParent } from "../pages/parent/shared/parentApi";

/* Navbar on top, the current parent page below.
   It must be rendered inside <ParentDataProvider> (ParentDashboard does that),
   so the navbar can show the signed-in parent's name and photo. */
export default function ParentLayout() {
  const { parent } = useParentData();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    try {
      await signOutParent();
    } finally {
      navigate("/login", { replace: true });
    }
  };

  return (
    <div className="min-h-screen bg-[#050d1f]">
      <ParentNavbar
        parentName={parent.data?.name ?? "Parent"}
        photoUrl={parent.data?.photoUrl}
        onSignOut={handleSignOut}
      />
      <main>
        <Outlet />
      </main>
    </div>
  );
}
