import { type FormEvent, useState } from "react";
import { Loader2, ArrowRight, RotateCcw } from "lucide-react";
import {
  YEAR_OF_STUDY_OPTIONS,
  type StudentProfile,
  type YearOfStudy,
} from "../types";

interface ProfileFormProps {
  profile: StudentProfile;
  onChange: (next: StudentProfile) => void;
  onSubmit: (profile: StudentProfile) => void;
  onReset: () => void;
  isLoading: boolean;
}

const EXAMPLE_PROFILES: Array<{ label: string; data: StudentProfile }> = [
  {
    label: "B.Sc CS",
    data: {
      yearOfStudy: "2nd Year",
      department: "B.Sc Computer Science",
      interests: "building clean websites, visual layout, solving everyday problems",
      skills: "HTML, CSS, basic Python, Canva",
    },
  },
  {
    label: "ECE",
    data: {
      yearOfStudy: "3rd Year",
      department: "B.E. Electronics & Communication (ECE)",
      interests: "smart home sensors, robotics, automating hardware tasks",
      skills: "C programming, Arduino basics, circuit diagrams, Excel",
    },
  },
  {
    label: "B.Com",
    data: {
      yearOfStudy: "Final Year / Recent Grad",
      department: "B.Com (General)",
      interests: "explaining trends with charts, business operations, helping teams decide",
      skills: "Microsoft Excel, Google Sheets, presentations, basic accounting",
    },
  },
];

export default function ProfileForm({
  profile,
  onChange,
  onSubmit,
  onReset,
  isLoading,
}: ProfileFormProps) {
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleFieldChange = <K extends keyof StudentProfile>(
    key: K,
    value: StudentProfile[K]
  ) => {
    setValidationError(null);
    onChange({ ...profile, [key]: value });
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const department = profile.department.trim();
    const interests = profile.interests.trim();
    const skills = profile.skills.trim();

    if (department.length < 2) {
      setValidationError("Please enter your department or degree (e.g., BCA, B.Sc CS, ECE, B.Com).");
      return;
    }
    if (interests.length < 3) {
      setValidationError("Please share a few interests so we can match realistic roles.");
      return;
    }
    if (skills.length < 2) {
      setValidationError("Please list at least one current skill, even beginner-level skills.");
      return;
    }

    setValidationError(null);
    onSubmit({
      yearOfStudy: profile.yearOfStudy,
      department,
      interests,
      skills,
    });
  };

  const handleExample = (data: StudentProfile) => {
    setValidationError(null);
    onChange(data);
  };

  const hasContent =
    profile.department.trim() !== "" ||
    profile.interests.trim() !== "" ||
    profile.skills.trim() !== "";

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-2xl border border-[#E2E6EA] bg-white p-6 sm:p-8"
    >
      <div className="flex flex-col gap-3 border-b border-[#E2E6EA] pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-semibold tracking-tight text-[#111827]">
            Student Profile
          </h2>
          <p className="mt-1 text-sm text-[#4B5563]">
            Tell us where you are in college and what you enjoy doing.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#64748B]">
          <span>Try an example:</span>
          {EXAMPLE_PROFILES.map((example, idx) => (
            <span key={example.label} className="inline-flex items-center gap-3">
              <button
                type="button"
                disabled={isLoading}
                onClick={() => handleExample(example.data)}
                className="cursor-pointer font-medium text-[#0F5C5C] underline-offset-4 transition-colors hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5C5C] disabled:opacity-50"
              >
                {example.label}
              </button>
              {idx < EXAMPLE_PROFILES.length - 1 && (
                <span aria-hidden="true" className="text-[#CBD2D9]">
                  ·
                </span>
              )}
            </span>
          ))}
        </div>
      </div>

      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="year-of-study"
            className="block text-sm font-medium text-[#111827]"
          >
            Year of Study
          </label>
          <select
            id="year-of-study"
            value={profile.yearOfStudy}
            onChange={(e) =>
              handleFieldChange("yearOfStudy", e.target.value as YearOfStudy)
            }
            disabled={isLoading}
            className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#CBD2D9] bg-white px-3.5 py-2.5 text-sm text-[#111827] transition-colors focus:border-[#0F5C5C] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0F5C5C]/25 disabled:bg-[#F6F7F8]"
          >
            {YEAR_OF_STUDY_OPTIONS.map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="department"
            className="block text-sm font-medium text-[#111827]"
          >
            Department / Degree
          </label>
          <input
            id="department"
            type="text"
            maxLength={120}
            value={profile.department}
            onChange={(e) => handleFieldChange("department", e.target.value)}
            disabled={isLoading}
            placeholder="BCA, B.Sc CS, ECE, B.Com"
            className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#CBD2D9] bg-white px-3.5 py-2.5 text-sm text-[#111827] placeholder:text-[#94A3B8] transition-colors focus:border-[#0F5C5C] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0F5C5C]/25 disabled:bg-[#F6F7F8]"
          />
        </div>

        <div>
          <label
            htmlFor="interests"
            className="block text-sm font-medium text-[#111827]"
          >
            Interests
          </label>
          <textarea
            id="interests"
            rows={3}
            maxLength={500}
            value={profile.interests}
            onChange={(e) => handleFieldChange("interests", e.target.value)}
            disabled={isLoading}
            placeholder="building websites, design, solving puzzles"
            className="mt-1.5 w-full resize-y rounded-lg border border-[#CBD2D9] bg-white px-3.5 py-2.5 text-sm leading-relaxed text-[#111827] placeholder:text-[#94A3B8] transition-colors focus:border-[#0F5C5C] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0F5C5C]/25 disabled:bg-[#F6F7F8]"
          />
        </div>

        <div>
          <label
            htmlFor="current-skills"
            className="block text-sm font-medium text-[#111827]"
          >
            Current Skills
          </label>
          <textarea
            id="current-skills"
            rows={3}
            maxLength={500}
            value={profile.skills}
            onChange={(e) => handleFieldChange("skills", e.target.value)}
            disabled={isLoading}
            placeholder="HTML, basic Python, Canva"
            className="mt-1.5 w-full resize-y rounded-lg border border-[#CBD2D9] bg-white px-3.5 py-2.5 text-sm leading-relaxed text-[#111827] placeholder:text-[#94A3B8] transition-colors focus:border-[#0F5C5C] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0F5C5C]/25 disabled:bg-[#F6F7F8]"
          />
        </div>
      </div>

      {validationError && (
        <p
          role="alert"
          className="mt-4 rounded-lg border border-[#E8C5C5] bg-[#FDF5F5] px-4 py-3 text-sm text-[#7A1F1F]"
        >
          {validationError}
        </p>
      )}

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-[#64748B]">
          Generates 3 career paths, a skills table, a 30-day roadmap, and one resume tip.
        </p>

        <div className="flex items-center gap-3">
          {hasContent && !isLoading && (
            <button
              type="button"
              onClick={() => {
                setValidationError(null);
                onReset();
              }}
              className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-[#CBD2D9] bg-white px-4 py-2.5 text-sm font-medium text-[#4B5563] transition-colors hover:bg-[#F6F7F8] hover:text-[#111827] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5C5C]"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Reset</span>
            </button>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[#0F5C5C] px-6 py-2.5 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#0B4747] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5C5C] disabled:cursor-not-allowed disabled:opacity-75 sm:w-auto"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Building Your Plan…</span>
              </>
            ) : (
              <>
                <span>Get My Career Plan</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </>
            )}
          </button>
        </div>
      </div>
    </form>
  );
}
