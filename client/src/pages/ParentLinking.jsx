
import { useState } from "react";
import { Users, Link2, UserRound, GraduationCap, CheckCircle2, AlertCircle } from "lucide-react";
import { getIdToken } from "firebase/auth";
import auth from "../firebase";

function ParentLinking() {
  const [parentEmail, setParentEmail] = useState("");
  const [childEmail, setChildEmail] = useState("");
  const [relationship, setRelationship] = useState("father");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setMessageType("");

    if (!parentEmail.trim() || !childEmail.trim()) {
      setMessage("Please enter both Parent and Student email addresses.");
      setMessageType("error");
      return;
    }

    if (parentEmail.trim().toLowerCase() === childEmail.trim().toLowerCase()) {
      setMessage("Parent and Student emails cannot be the same.");
      setMessageType("error");
      return;
    }

    try {
      setLoading(true);

      const user = auth.currentUser;

      if (!user) {
        throw new Error("Please log in again.");
      }

      const token = await getIdToken(user, true);

      const response = await fetch("https://smart-school-connect-7b1m.onrender.com/api/parents/link", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          parentEmail: parentEmail.trim().toLowerCase(),
          childEmail: childEmail.trim().toLowerCase(),
          relationship,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to link Parent and Student.");
      }

      setMessage(data.message || "Parent successfully linked to Student!");
      setMessageType("success");

      setParentEmail("");
      setChildEmail("");
      setRelationship("father");
    } catch (error) {
      setMessage(error.message || "Something went wrong.");
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#E7F3FC] px-4 py-8 md:px-8">
      <div className="mx-auto max-w-5xl">

        {/* PAGE HEADER */}
        <div className="mb-8">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-100 p-3 text-blue-700">
              <Users size={26} />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-[#102A43] md:text-3xl">
                Parent–Student Linking
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                Assign each Parent to the correct Student account.
              </p>
            </div>
          </div>
        </div>

        {/* INTRO CARD */}
        <div className="mb-6 rounded-2xl bg-gradient-to-r from-[#102A43] to-[#174C76] p-6 text-white shadow-lg">
          <div className="flex items-start gap-4">
            <Link2 size={28} className="mt-1 text-[#F5C76B]" />

            <div>
              <h2 className="text-xl font-bold">Create a Family Connection</h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-blue-100">
                Connect a registered Parent account with a specific Student account.
                Parents will only access the academic information of students linked
                to their account.
              </p>
            </div>
          </div>
        </div>

        {/* FORM CARD */}
        <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm md:p-8">
          <h2 className="mb-6 text-lg font-bold text-[#102A43]">
            Relationship Details
          </h2>

          <form onSubmit={handleSubmit} className="space-y-6">

            {/* PARENT */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Parent Email Address
              </label>

              <div className="relative">
                <UserRound
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="email"
                  value={parentEmail}
                  onChange={(e) => setParentEmail(e.target.value)}
                  placeholder="Enter registered Parent email"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-12 pr-4 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  required
                />
              </div>

              <p className="mt-1 text-xs text-slate-500">
                The account must already be registered with the Parent role.
              </p>
            </div>

            {/* STUDENT */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Student Email Address
              </label>

              <div className="relative">
                <GraduationCap
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="email"
                  value={childEmail}
                  onChange={(e) => setChildEmail(e.target.value)}
                  placeholder="Enter registered Student email"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-12 pr-4 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  required
                />
              </div>

              <p className="mt-1 text-xs text-slate-500">
                The account must already be registered with the Student role.
              </p>
            </div>

            {/* RELATIONSHIP */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Relationship to Student
              </label>

              <select
                value={relationship}
                onChange={(e) => setRelationship(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >
                <option value="father">Father</option>
                <option value="mother">Mother</option>
                <option value="guardian">Guardian</option>
                <option value="other">Other</option>
              </select>
            </div>

            {/* FEEDBACK */}
            {message && (
              <div
                className={`flex items-start gap-3 rounded-xl p-4 ${
                  messageType === "success"
                    ? "border border-green-200 bg-green-50 text-green-800"
                    : "border border-red-200 bg-red-50 text-red-700"
                }`}
              >
                {messageType === "success" ? (
                  <CheckCircle2 size={20} className="mt-0.5 shrink-0" />
                ) : (
                  <AlertCircle size={20} className="mt-0.5 shrink-0" />
                )}

                <p className="text-sm font-medium">{message}</p>
              </div>
            )}

            {/* SUBMIT */}
            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#102A43] to-[#145B86] px-6 py-4 font-bold text-white shadow-md transition hover:-translate-y-0.5 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Link2 size={19} />
              {loading ? "Linking Accounts..." : "Link Parent to Student"}
            </button>
          </form>
        </div>

        {/* INFO */}
        <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4">
          <p className="text-sm leading-6 text-amber-800">
            <strong>Important:</strong> Please verify both email addresses before
            creating the relationship. This assignment determines which student's
            academic information the Parent can access.
          </p>
        </div>

      </div>
    </div>
  );
}

export default ParentLinking;
