
import { useState, useEffect } from "react";

import {
  DAYS,
  DEFAULT_ROWS,
  useTimetable,
  saveTimetable,
  resetTimetable,
} from "./TimetableStore.js";

import { CLASSES } from "./assignments/assignmentStore";

export default function TeacherTimetable() {
  const [className, setClassName] = useState(
    CLASSES[CLASSES.length - 1]
  );

  // Fetch saved timetable from MongoDB
  const {
    rows: saved,
    loading,
    error
  } = useTimetable(className);

  // Local editing state
  const [rows, setRows] = useState(DEFAULT_ROWS);
  const [hasEdits, setHasEdits] = useState(false);

  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  // Update editor when server data arrives,
  // but never overwrite the teacher's unsaved edits.
  useEffect(() => {
    if (!loading && !error && !hasEdits) {
      setRows(saved);
    }
  }, [saved, loading, error, hasEdits]);

  // Check for unsaved changes
  const dirty =
    JSON.stringify(rows) !== JSON.stringify(saved);

  // -------------------------------
  // Editing helpers
  // -------------------------------

  const setTime = (id, value) => {
    setHasEdits(true);

    setRows((rs) =>
      rs.map((r) =>
        r.id === id ? { ...r, time: value } : r
      )
    );
  };

  const setBreakName = (id, value) => {
    setHasEdits(true);

    setRows((rs) =>
      rs.map((r) =>
        r.id === id
          ? { ...r, breakName: value }
          : r
      )
    );
  };

  const setSubject = (id, dayIndex, value) => {
    setHasEdits(true);

    setRows((rs) =>
      rs.map((r) => {
        if (r.id !== id) return r;

        const subjects = [...r.subjects];
        subjects[dayIndex] = value;

        return { ...r, subjects };
      })
    );
  };

  const removeRow = (id) => {
    setHasEdits(true);

    setRows((rs) =>
      rs.filter((r) => r.id !== id)
    );
  };

  const addPeriod = () => {
    setHasEdits(true);

    setRows((rs) => [
      ...rs,
      {
        id: Date.now(),
        time: "",
        subjects: DAYS.map(() => "")
      }
    ]);
  };

  const addBreak = () => {
    setHasEdits(true);

    setRows((rs) => [
      ...rs,
      {
        id: Date.now(),
        time: "",
        breakName: "Break",
        icon: "☕"
      }
    ]);
  };

  // -------------------------------
  // Class selector
  // -------------------------------

  const handleClassChange = (e) => {
    const selectedClass = e.target.value;

    if (
      dirty &&
      !window.confirm(
        "You have unsaved changes. Switch class and lose them?"
      )
    ) {
      return;
    }

    setRows(DEFAULT_ROWS);
    setHasEdits(false);
    setMessage("");

    setClassName(selectedClass);
  };

  // -------------------------------
  // Save timetable to MongoDB
  // -------------------------------

  const handleSave = async () => {
    if (rows.some((r) => !r.time.trim())) {
      setMessage(
        "error:Every row needs a time, for example 08:30 – 09:20."
      );
      return;
    }

    if (
      rows.some(
        (r) =>
          r.breakName === undefined &&
          (
            !Array.isArray(r.subjects) ||
            r.subjects.length !== 5 ||
            r.subjects.some((subject) => typeof subject !== "string")
          )
      )
    ) {
      setMessage(
        "error:Every class period needs five subjects, Monday to Friday."
      );
      return;
    }

    setBusy(true);
    setMessage("");

    try {
      await saveTimetable(className, rows);

      setHasEdits(false);

      setMessage(
        `ok:Saved successfully! Students of ${className} will see the updated timetable.`
      );
    } catch (err) {
      setMessage(`error:${err.message}`);
    } finally {
      setBusy(false);
    }
  };

  // -------------------------------
  // Reset timetable
  // -------------------------------

  const handleReset = async () => {
    if (
      !window.confirm(
        `Reset the ${className} timetable to the default?`
      )
    ) {
      return;
    }

    setBusy(true);
    setMessage("");

    try {
      await resetTimetable(className);

      setRows(DEFAULT_ROWS);
      setHasEdits(false);

      setMessage(
        "ok:Timetable reset to the default."
      );
    } catch (err) {
      setMessage(`error:${err.message}`);
    } finally {
      setBusy(false);
    }
  };

  // -------------------------------
  // Discard changes
  // -------------------------------

  const handleDiscard = () => {
    setRows(saved);
    setHasEdits(false);
    setMessage("");
  };

  // Message formatting
  const type = message
    ? message.split(":")[0]
    : "";

  const text = message
    ? message.slice(message.indexOf(":") + 1)
    : "";

  // Input styles
  const input =
    "w-full rounded-md border border-slate-300 bg-white px-2 py-1.5 text-center text-sm focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-300/60";

  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-100 to-slate-100 p-4 text-[#10213f] sm:p-6">

      <div className="mx-auto max-w-[1100px]">

        {/* Header */}
        <header className="mb-5 flex flex-wrap items-center justify-between gap-3">

          <div>
            <h1 className="text-3xl font-bold">
              Timetable
            </h1>

            <p className="text-sm text-slate-500">
              Edit the weekly timetable. Students see your changes after you save.
            </p>
          </div>

          {/* Class Selector */}
          <label className="flex items-center gap-2 text-sm font-semibold">

            Class

            <select
              value={className}
              onChange={handleClassChange}
              disabled={busy}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-normal outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-300/60"
            >
              {CLASSES.map((classItem) => (
                <option
                  key={classItem}
                  value={classItem}
                >
                  {classItem}
                </option>
              ))}
            </select>

          </label>

        </header>

        {/* Error Message */}
        {error && (
          <p className="mb-3 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </p>
        )}

        {/* Loading Message */}
        {loading && (
          <p className="mb-3 text-sm text-slate-500">
            Loading the saved timetable…
          </p>
        )}

        {/* Timetable Container */}
        <div
          className={`overflow-x-auto rounded-2xl bg-white p-4 shadow-sm ${
            loading ? "pointer-events-none opacity-50" : ""
          }`}
        >

          <table className="w-full min-w-[760px] border-separate border-spacing-1 text-sm">

            {/* Table Header */}
            <thead>
              <tr>

                <th className="w-40 rounded-md bg-[#0f2750] px-2 py-3 text-white">
                  Time
                </th>

                {DAYS.map((day) => (
                  <th
                    key={day}
                    className="rounded-md bg-[#0f2750] px-2 py-3 text-white"
                  >
                    {day}
                  </th>
                ))}

                <th className="w-10" />

              </tr>
            </thead>

            {/* Table Body */}
            <tbody>

              {rows.map((row) => (
                <tr key={row.id}>

                  {/* Time */}
                  <td className="rounded-md bg-amber-100 p-1">

                    <input
                      className={input}
                      value={row.time}
                      onChange={(e) =>
                        setTime(row.id, e.target.value)
                      }
                      placeholder="08:30 – 09:20"
                      aria-label="Time"
                    />

                  </td>

                  {/* Break Row */}
                  {row.breakName !== undefined ? (

                    <td
                      colSpan={DAYS.length}
                      className="rounded-md bg-amber-50 p-1"
                    >

                      <div className="flex items-center justify-center gap-2">

                        <span className="text-lg">
                          {row.icon}
                        </span>

                        <input
                          className={`${input} max-w-xs font-semibold uppercase tracking-widest`}
                          value={row.breakName}
                          onChange={(e) =>
                            setBreakName(row.id, e.target.value)
                          }
                          aria-label="Break name"
                        />

                      </div>

                    </td>

                  ) : (

                    /* Class Row */
                    DAYS.map((day, index) => (

                      <td
                        key={day}
                        className="rounded-md bg-slate-50 p-1"
                      >

                        <input
                          className={input}
                          value={row.subjects[index] ?? ""}
                          onChange={(e) =>
                            setSubject(
                              row.id,
                              index,
                              e.target.value
                            )
                          }
                          placeholder="Free"
                          aria-label={`${day} ${row.time}`}
                        />

                      </td>

                    ))

                  )}

                  {/* Delete Row */}
                  <td className="text-center">

                    <button
                      onClick={() => removeRow(row.id)}
                      disabled={busy}
                      className="rounded-md px-2 py-1 text-red-600 hover:bg-red-50 disabled:opacity-40"
                      aria-label="Delete this row"
                      title="Delete row"
                    >
                      ✕
                    </button>

                  </td>

                </tr>
              ))}

            </tbody>

          </table>

          {/* Empty State */}
          {rows.length === 0 && (
            <p className="py-8 text-center text-sm text-slate-500">
              No rows. Add a period to start.
            </p>
          )}

          {/* Action Buttons */}
          <div className="mt-4 flex flex-wrap items-center gap-3">

            <button
              onClick={addPeriod}
              disabled={busy || loading || !!error}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm hover:bg-slate-100 disabled:opacity-40"
            >
              + Add period
            </button>

            <button
              onClick={addBreak}
              disabled={busy || loading || !!error}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm hover:bg-slate-100 disabled:opacity-40"
            >
              + Add break
            </button>

            <span className="ml-auto flex flex-wrap items-center gap-3">

              {/* Success / Error Message */}
              {text && (
                <span
                  className={`text-sm ${
                    type === "ok"
                      ? "text-green-700"
                      : "text-red-700"
                  }`}
                >
                  {text}
                </span>
              )}

              {/* Unsaved Changes */}
              {dirty && !text && (
                <span className="text-sm text-amber-700">
                  Unsaved changes
                </span>
              )}

              {/* Reset */}
              <button
                onClick={handleReset}
                disabled={busy || loading || !!error}
                className="rounded-lg border border-red-200 bg-white px-4 py-2 text-sm text-red-700 hover:bg-red-50 disabled:opacity-40"
              >
                Reset to default
              </button>

              {/* Discard */}
              <button
                onClick={handleDiscard}
                disabled={!dirty || busy}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm hover:bg-slate-100 disabled:opacity-40"
              >
                Discard changes
              </button>

              {/* Save */}
              <button
                onClick={handleSave}
                disabled={!dirty || busy || loading || !!error}
                className="rounded-lg bg-amber-400 px-5 py-2 text-sm font-bold hover:bg-amber-500 disabled:opacity-40"
              >
                {busy ? "Saving…" : "Save timetable"}
              </button>

            </span>

          </div>

        </div>

      </div>

    </div>
  );
}
