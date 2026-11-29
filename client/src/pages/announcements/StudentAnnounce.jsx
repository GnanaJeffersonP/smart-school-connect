import { useEffect, useState } from "react";
import axios from "axios";
import auth from "../../firebase"; // Check this path with your Firebase config

/* Colors for each category (full class names so Tailwind can find them).
   Any category not listed here gets the gold style. */
const CATEGORY_STYLES = {
  important: { chip: "bg-red-400/15 text-red-200 ring-red-400/30", bar: "border-l-red-400", glow: "hover:shadow-[0_0_30px_-8px_rgba(248,113,113,0.5)]" },
  urgent: { chip: "bg-red-400/15 text-red-200 ring-red-400/30", bar: "border-l-red-400", glow: "hover:shadow-[0_0_30px_-8px_rgba(248,113,113,0.5)]" },
  general: { chip: "bg-sky-400/15 text-sky-200 ring-sky-400/30", bar: "border-l-sky-400", glow: "hover:shadow-[0_0_30px_-8px_rgba(56,189,248,0.5)]" },
  event: { chip: "bg-violet-400/15 text-violet-200 ring-violet-400/30", bar: "border-l-violet-400", glow: "hover:shadow-[0_0_30px_-8px_rgba(167,139,250,0.5)]" },
  exam: { chip: "bg-emerald-400/15 text-emerald-200 ring-emerald-400/30", bar: "border-l-emerald-400", glow: "hover:shadow-[0_0_30px_-8px_rgba(52,211,153,0.5)]" },
};
const DEFAULT_STYLE = { chip: "bg-amber-300/15 text-amber-200 ring-amber-300/30", bar: "border-l-amber-300", glow: "hover:shadow-[0_0_30px_-8px_rgba(251,191,36,0.5)]" };
const styleFor = (category = "") => CATEGORY_STYLES[String(category).toLowerCase()] || DEFAULT_STYLE;

function StudentAnnounce() {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchAnnouncements = () => {
      const user = auth.currentUser;

      if (!user) {
        setError("Please log in to view announcements.");
        setLoading(false);
        return;
      }

      user.getIdToken()
        .then(function (token) {
          return axios.get(
            "https://smart-school-connect-7b1m.onrender.com/api/announcements/student",
            {
              headers: {
                Authorization: `Bearer ${token}`
              }
            }
          );
        })
        .then(function (response) {
          setAnnouncements(response.data.announcements);
          setLoading(false);
        })
        .catch(function (error) {
          console.log("Announcement Fetch Error:", error);

          setError("Unable to load announcements.");
          setLoading(false);
        });
    };

    fetchAnnouncements();
  }, []);

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-b from-[#0a1a3a] to-[#040a17] px-4 py-8 text-white sm:px-8">
      {/* soft glows in the background */}
      <div className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-amber-400/10 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 top-1/3 h-96 w-96 rounded-full bg-indigo-600/15 blur-3xl" />

      <div className="relative mx-auto max-w-[1300px]">
        {/* Header */}
        <div className="flex items-center gap-4">
          <div className="rounded-2xl bg-amber-300/10 p-3.5 text-amber-300 shadow-[0_0_24px_-6px_rgba(251,191,36,0.5)] ring-1 ring-amber-300/30">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="28"
              height="28"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M11 6a13 13 0 0 0 8.4-2.8A1 1 0 0 1 21 4v12a1 1 0 0 1-1.6.8A13 13 0 0 0 11 14H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z" />
              <path d="M6 14a12 12 0 0 0 2.4 7.2 2 2 0 0 0 3.2-2.4A8 8 0 0 1 10 14" />
              <path d="M8 6v8" />
            </svg>
          </div>

          <div>
            <h1 className="text-3xl font-bold sm:text-4xl">Announcements</h1>
            <p className="mt-1 text-slate-300">Stay updated with the latest school announcements.</p>
            <span className="mt-2 block h-1 w-14 rounded-full bg-amber-300" />
          </div>
        </div>

        {/* Announcement Content */}
        <div className="mt-6 rounded-3xl border border-white/10 bg-white/[0.04] p-5 shadow-xl shadow-black/20 backdrop-blur-md sm:p-6">

          {loading && (
            <div role="status" aria-label="Loading announcements" className="grid gap-5 md:grid-cols-2">
              {[0, 1, 2, 3].map(function (n) {
                return <div key={n} className="h-40 animate-pulse rounded-2xl bg-white/5" />;
              })}
            </div>
          )}

          {!loading && error && (
            <p className="rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-6 text-center text-red-200">
              {error}
            </p>
          )}

          {!loading && !error && announcements.length === 0 && (
            <div className="py-14 text-center">
              <div className="text-5xl">📢</div>
              <h2 className="mt-3 text-2xl font-bold text-white">
                No Announcements Yet
              </h2>
              <p className="mx-auto mt-2 max-w-sm text-slate-400">
                There are no announcements from teachers or school.
              </p>
            </div>
          )}

          {!loading && !error && announcements.length > 0 && (
            <div className="grid gap-5 md:grid-cols-2">

              {announcements.map(function (item) {
                const look = styleFor(item.category);
                return (
                  <div
                    key={item._id}
                    className={`rounded-2xl border border-white/10 border-l-4 bg-white/[0.04] p-5 transition duration-300 hover:-translate-y-1 hover:border-white/20 hover:bg-white/[0.07] ${look.bar} ${look.glow}`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className={`rounded-full px-3 py-1 text-sm font-semibold ring-1 ${look.chip}`}>
                        {item.category}
                      </span>

                      <span className="text-xs text-slate-400">
                        {new Date(item.createdAt).toLocaleDateString()}
                      </span>
                    </div>

                    <h2 className="mt-4 text-xl font-bold text-white">
                      {item.title}
                    </h2>

                    <p className="mt-2 text-sm leading-6 text-slate-300">
                      {item.description}
                    </p>

                    <p className="mt-4 inline-block rounded-full bg-white/5 px-3 py-1 text-xs text-slate-400">
                      Audience: {item.audience}
                    </p>
                  </div>
                );
              })}

            </div>
          )}

        </div>
      </div>
    </div>
  );
}

export default StudentAnnounce;
