
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import {
  ACADEMIC_YEARS,
  IS_DEMO,
  errorMessage,
  fetchChildOverview,
  fetchFees,
  fetchParent,
  fetchLinkedChild,
  fetchParentAttendance,
} from "./parentApi";
import type { ChildOverview, FeeSummary, ParentProfile, Resource } from "./parentTypes";

/* Loads data with loading / error state and a reload function */
function useResource<T>(fetcher: () => Promise<T>, deps: unknown[]): Resource<T> {
  const [state, setState] = useState<{
    data: T | null;
    loading: boolean;
    error: string;
  }>({
    data: null,
    loading: true,
    error: "",
  });

  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;

    setState((s) => ({ ...s, loading: true, error: "" }));

    fetcher()
      .then((data) => {
        if (!cancelled) {
          setState({ data, loading: false, error: "" });
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setState({
            data: null,
            loading: false,
            error: errorMessage(err),
          });
        }
      });

    return () => {
      cancelled = true;
    };

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, attempt]);

  return {
    ...state,
    reload: () => setAttempt((n) => n + 1),
  };
}

interface ParentData {
  parent: Resource<ParentProfile>;
  overview: Resource<ChildOverview>;
  fees: Resource<FeeSummary>;
  academicYear: string;
  setAcademicYear: (year: string) => void;
  isDemo: boolean;
}

const ParentDataContext = createContext<ParentData | null>(null);

/* Wrap the parent area in this (ParentDashboard does it).
   Every parent page then reads the same data with useParentData(). */
export function ParentDataProvider({ children }: { children: ReactNode }) {
  const [academicYear, setAcademicYear] = useState(ACADEMIC_YEARS[0]);

  const parent = useResource(fetchParent, []);

  const overview = useResource(async () => {
    // 1. Load existing overview data (academic data is demo for now)
    const overviewData = await fetchChildOverview(academicYear);

    // 2. Fetch the actual child linked to this parent
    const linkedData = await fetchLinkedChild();

    // 3. Fetch REAL attendance records from MongoDB
    const attendanceRecords = await fetchParentAttendance();

    // 4. Calculate attendance statistics
    const presentDays = attendanceRecords.filter(
      (record) => record.status === "present"
    ).length;

    const absentDays = attendanceRecords.filter(
      (record) => record.status === "absent"
    ).length;

    const totalDays = attendanceRecords.length;

    const percentage =
      totalDays > 0 ? Math.round((presentDays / totalDays) * 100) : 0;

    // 5. Convert attendance records to the format expected by the UI
    const realAttendance = {
      percentage,
      presentDays,
      absentDays,
      totalDays,
      recent: [...attendanceRecords]
        .sort((a, b) => b.date.localeCompare(a.date))
        .slice(0, 10)
        .map((record) => ({
          date: record.date,
          status: record.status,
        })),
    };

    // 6. Return overview with real child identity and attendance
    return {
      ...overviewData,
     child: {
  ...overviewData.child,
  studentId: linkedData.child._id,
  name: linkedData.child.username,
  photoUrl: linkedData.child.profileImage || overviewData.child.photoUrl,
},
      attendance: realAttendance,
    };
  }, [academicYear]);

  const fees = useResource(() => fetchFees(academicYear), [academicYear]);

  return (
    <ParentDataContext.Provider
      value={{
        parent,
        overview,
        fees,
        academicYear,
        setAcademicYear,
        isDemo: IS_DEMO,
      }}
    >
      {children}
    </ParentDataContext.Provider>
  );
}

export function useParentData(): ParentData {
  const ctx = useContext(ParentDataContext);

  if (!ctx) {
    throw new Error(
      "useParentData must be used inside <ParentDataProvider> (ParentDashboard provides it)."
    );
  }

  return ctx;
}
