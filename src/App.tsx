import { useEffect, useRef, useState } from "react";
import { BookOpen } from "lucide-react";
import Header from "./components/Header";
import ProfileForm from "./components/ProfileForm";
import CareerPlanView from "./components/CareerPlanView";
import PlanSkeleton from "./components/PlanSkeleton";
import CompareCareersSection from "./components/CompareCareersSection";
import ErrorBanner from "./components/ErrorBanner";
import Footer from "./components/Footer";
import type {
  CareerPlanResponse,
  CompareCareersResponse,
  StudentProfile,
} from "./types";

const HERO_IMAGE_PATH = "/src/assets/images/hero_student_desk_1797695807428.jpg";

const STORAGE_KEYS = {
  profile: "careerbot_profile_v1",
  plan: "careerbot_plan_v1",
  tasks: "careerbot_tasks_v1",
};

const DEFAULT_PROFILE: StudentProfile = {
  yearOfStudy: "2nd Year",
  department: "",
  interests: "",
  skills: "",
};

function readStoredJson<T>(key: string): T | null {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export default function App() {
  const [profile, setProfile] = useState<StudentProfile>(
    () => readStoredJson<StudentProfile>(STORAGE_KEYS.profile) ?? DEFAULT_PROFILE
  );
  const [plan, setPlan] = useState<CareerPlanResponse | null>(() =>
    readStoredJson<CareerPlanResponse>(STORAGE_KEYS.plan)
  );
  const [checkedTasks, setCheckedTasks] = useState<Record<string, boolean>>(
    () => readStoredJson<Record<string, boolean>>(STORAGE_KEYS.tasks) ?? {}
  );
  const [isGeneratingPlan, setIsGeneratingPlan] = useState(false);
  const [planError, setPlanError] = useState<string | null>(null);

  const [compareA, setCompareA] = useState("Front-end Developer");
  const [compareB, setCompareB] = useState("UI/UX Designer");
  const [comparison, setComparison] = useState<CompareCareersResponse | null>(null);
  const [isComparing, setIsComparing] = useState(false);
  const [compareError, setCompareError] = useState<string | null>(null);

  const [heroImageError, setHeroImageError] = useState(false);
  const planSectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.profile, JSON.stringify(profile));
    } catch {
      // Ignore storage quota errors
    }
  }, [profile]);

  useEffect(() => {
    try {
      if (plan) {
        window.localStorage.setItem(STORAGE_KEYS.plan, JSON.stringify(plan));
      } else {
        window.localStorage.removeItem(STORAGE_KEYS.plan);
      }
    } catch {
      // Ignore storage quota errors
    }
  }, [plan]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.tasks,
        JSON.stringify(checkedTasks)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [checkedTasks]);

  const scrollToElement = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleGeneratePlan = async (submittedProfile: StudentProfile) => {
    setIsGeneratingPlan(true);
    setPlanError(null);

    window.setTimeout(() => {
      planSectionRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 80);

    try {
      const response = await fetch("/api/career-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(submittedProfile),
      });

      const payload = (await response.json().catch(() => ({}))) as {
        error?: string;
      } & Partial<CareerPlanResponse>;

      if (!response.ok) {
        throw new Error(
          payload.error ||
            "Oops! CareerBot couldn't generate your plan right now. Please check your connection and try again in a moment."
        );
      }

      setPlan(payload as CareerPlanResponse);
      setCheckedTasks({});
    } catch (err) {
      const message =
        err instanceof Error && err.message
          ? err.message
          : "Oops! CareerBot couldn't generate your plan right now. Please check your connection and try again in a moment.";
      setPlanError(message);
    } finally {
      setIsGeneratingPlan(false);
    }
  };

  const handleCompareCareers = async (careerA: string, careerB: string) => {
    setCompareA(careerA);
    setCompareB(careerB);
    setIsComparing(true);
    setCompareError(null);

    try {
      const response = await fetch("/api/compare-careers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ careerA, careerB }),
      });

      const payload = (await response.json().catch(() => ({}))) as {
        error?: string;
      } & Partial<CompareCareersResponse>;

      if (!response.ok) {
        throw new Error(
          payload.error ||
            "Oops! CareerBot couldn't compare those careers right now. Please try again in a moment."
        );
      }

      setComparison(payload as CompareCareersResponse);
    } catch (err) {
      const message =
        err instanceof Error && err.message
          ? err.message
          : "Oops! CareerBot couldn't compare those careers right now. Please check your connection and try again in a moment.";
      setCompareError(message);
    } finally {
      setIsComparing(false);
    }
  };

  const handleCompareFromPlan = (careerA: string, careerB: string) => {
    scrollToElement("compare-section");
    handleCompareCareers(careerA, careerB);
  };

  const handleToggleTask = (taskKey: string) => {
    setCheckedTasks((prev) => ({
      ...prev,
      [taskKey]: !prev[taskKey],
    }));
  };

  const handleReset = () => {
    setProfile(DEFAULT_PROFILE);
    setPlan(null);
    setCheckedTasks({});
    setPlanError(null);
  };

  return (
    <div id="top" className="flex min-h-screen flex-col bg-[#F6F7F8] text-[#111827]">
      <Header
        hasPlan={Boolean(plan)}
        onStartPlan={() => scrollToElement("profile-section")}
      />

      <main className="flex-1">
        {/* Editorial Hero Split */}
        <section className="border-b border-[#E2E6EA] bg-white">
          <div className="mx-auto grid max-w-6xl items-stretch gap-8 px-5 py-12 sm:px-8 sm:py-16 lg:grid-cols-12 lg:gap-12">
            <div className="flex flex-col justify-center lg:col-span-7">
              <p className="text-xs font-medium text-[#64748B]">
                Career Guidance
                <span className="mx-2 text-[#CBD2D9]" aria-hidden="true">
                  ·
                </span>
                30-Day Starter Plans
              </p>

              <h1 className="font-display mt-3 text-[clamp(2.25rem,4vw,3.5rem)] font-semibold leading-[1.08] tracking-tight text-[#111827] text-balance">
                Turn your college skills into a clear first career plan.
              </h1>

              <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-[#4B5563] sm:text-base">
                Share your year, degree, interests, and current skills. CareerBot maps
                three realistic career paths, builds a side-by-side skills table, and
                gives you a week-by-week 30-day starter plan you can begin tonight.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => scrollToElement("profile-section")}
                  className="inline-flex min-h-[44px] cursor-pointer items-center justify-center whitespace-nowrap rounded-lg bg-[#0F5C5C] px-6 py-2.5 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#0B4747] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5C5C]"
                >
                  Build My Career Plan
                </button>
                <a
                  href="#compare-section"
                  className="inline-flex min-h-[44px] items-center whitespace-nowrap px-2 text-sm font-medium text-[#4B5563] underline-offset-4 transition-colors hover:text-[#111827] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5C5C]"
                >
                  Compare two careers
                </a>
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-[#E2E6EA] bg-[#EEF1F3] lg:col-span-5">
              {heroImageError ? (
                <div className="flex h-full min-h-[240px] flex-col items-center justify-center bg-gradient-to-br from-[#EBF3F3] to-[#E2E6EA] p-8 text-center">
                  <BookOpen className="h-8 w-8 text-[#0F5C5C]" aria-hidden="true" />
                  <p className="font-display mt-3 text-lg font-semibold text-[#111827]">
                    Calm, realistic career planning
                  </p>
                </div>
              ) : (
                <img
                  src={HERO_IMAGE_PATH}
                  alt="Quiet student desk beside a bright window with an open notebook, pen, laptop, and mug"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImageError(true)}
                  className="h-64 w-full object-cover sm:h-72 lg:h-full"
                />
              )}
            </div>
          </div>
        </section>

        {/* Student Profile Form */}
        <section
          id="profile-section"
          className="scroll-mt-24 mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16"
        >
          <ProfileForm
            profile={profile}
            onChange={setProfile}
            onSubmit={handleGeneratePlan}
            onReset={handleReset}
            isLoading={isGeneratingPlan}
          />
        </section>

        {/* Career Plan Output */}
        {(isGeneratingPlan || planError || plan) && (
          <section
            id="career-plan-section"
            ref={planSectionRef}
            className="scroll-mt-24 mx-auto max-w-6xl px-5 pb-16 sm:px-8 sm:pb-20"
          >
            {isGeneratingPlan && <PlanSkeleton />}

            {!isGeneratingPlan && planError && (
              <div className="space-y-6">
                <ErrorBanner
                  message={planError}
                  onRetry={() => handleGeneratePlan(profile)}
                />
              </div>
            )}

            {!isGeneratingPlan && plan && (
              <CareerPlanView
                plan={plan}
                checkedTasks={checkedTasks}
                onToggleTask={handleToggleTask}
                onComparePaths={handleCompareFromPlan}
              />
            )}
          </section>
        )}

        {/* Compare Two Careers */}
        <CompareCareersSection
          careerA={compareA}
          careerB={compareB}
          onChangeCareerA={setCompareA}
          onChangeCareerB={setCompareB}
          onCompare={handleCompareCareers}
          result={comparison}
          isLoading={isComparing}
          error={compareError}
        />
      </main>

      <Footer />
    </div>
  );
}
