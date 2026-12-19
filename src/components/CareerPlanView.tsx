import { useState } from "react";
import {
  Check,
  Copy,
  Printer,
  ArrowLeftRight,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import type { CareerPlanResponse } from "../types";

interface CareerPlanViewProps {
  plan: CareerPlanResponse;
  checkedTasks: Record<string, boolean>;
  onToggleTask: (taskKey: string) => void;
  onComparePaths: (careerA: string, careerB: string) => void;
}

function formatPlainTextPlan(plan: CareerPlanResponse): string {
  const lines: string[] = [
    `CareerBot Plan — ${plan.profileSummary.yearOfStudy} · ${plan.profileSummary.department}`,
    "",
    "TOP 3 SUITABLE CAREER PATHS",
  ];

  plan.topPaths.forEach((p) => {
    lines.push(
      `${p.rank}. ${p.title}${p.isBestMatch ? " (Best Match)" : ""}\n   ${p.reason}`
    );
  });

  lines.push("", "SKILLS TO LEARN");
  plan.skillsMatrix.forEach((row) => {
    lines.push(
      `- ${row.careerTitle}\n  Core Skills: ${row.coreSkills.join(", ")}\n  Tools / Tech: ${row.toolsAndTech.join(", ")}\n  Beginner Project: ${row.beginnerProject}`
    );
  });

  lines.push(
    "",
    `30-DAY STARTER PLAN: ${plan.thirtyDayPlan.targetCareer}`,
    plan.thirtyDayPlan.overview
  );
  plan.thirtyDayPlan.weeks.forEach((week) => {
    lines.push(`\nWeek ${week.weekNumber}: ${week.title}\nGoal: ${week.goal}`);
    week.tasks.forEach((t) => lines.push(`  [ ] ${t}`));
  });

  lines.push(
    "",
    `RESUME TIP: ${plan.resumeTip.headline}`,
    plan.resumeTip.advice,
    "",
    "Disclaimer: This is general guidance, not a guarantee of a job or salary."
  );

  return lines.join("\n");
}

export default function CareerPlanView({
  plan,
  checkedTasks,
  onToggleTask,
  onComparePaths,
}: CareerPlanViewProps) {
  const [copied, setCopied] = useState(false);
  const [openWeeks, setOpenWeeks] = useState<Record<number, boolean>>({
    1: true,
    2: true,
    3: true,
    4: true,
  });

  const totalTasks = plan.thirtyDayPlan.weeks.reduce(
    (sum, week) => sum + week.tasks.length,
    0
  );
  const completedTasks = plan.thirtyDayPlan.weeks.reduce((sum, week) => {
    return (
      sum +
      week.tasks.filter((_, idx) =>
        Boolean(checkedTasks[`w${week.weekNumber}-t${idx}`])
      ).length
    );
  }, 0);

  const progressPercent =
    totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(formatPlainTextPlan(plan));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const toggleWeek = (weekNumber: number) => {
    setOpenWeeks((prev) => ({
      ...prev,
      [weekNumber]: !prev[weekNumber],
    }));
  };

  const bestPath = plan.topPaths[0];
  const secondPath = plan.topPaths[1];

  return (
    <div className="space-y-14">
      {/* Header row with actions */}
      <div className="flex flex-col gap-4 border-b border-[#E2E6EA] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-[#64748B]">
            <span>{plan.profileSummary.yearOfStudy}</span>
            <span className="mx-2 text-[#CBD2D9]" aria-hidden="true">
              ·
            </span>
            <span>{plan.profileSummary.department}</span>
          </p>
          <h2 className="font-display mt-1.5 text-3xl font-semibold tracking-tight text-[#111827] text-balance">
            Your Personalized Career Plan
          </h2>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2.5">
          {bestPath && secondPath && (
            <button
              type="button"
              onClick={() => onComparePaths(bestPath.title, secondPath.title)}
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg border border-[#CBD2D9] bg-white px-3.5 py-2 text-xs font-medium text-[#111827] transition-colors hover:bg-[#F6F7F8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5C5C]"
            >
              <ArrowLeftRight className="h-3.5 w-3.5 text-[#0F5C5C]" aria-hidden="true" />
              <span>Compare #1 &amp; #2</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg border border-[#CBD2D9] bg-white px-3.5 py-2 text-xs font-medium text-[#111827] transition-colors hover:bg-[#F6F7F8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5C5C]"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#0F5C5C]" aria-hidden="true" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5 text-[#64748B]" aria-hidden="true" />
                <span>Copy Summary</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg border border-[#CBD2D9] bg-white px-3.5 py-2 text-xs font-medium text-[#111827] transition-colors hover:bg-[#F6F7F8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5C5C]"
          >
            <Printer className="h-3.5 w-3.5 text-[#64748B]" aria-hidden="true" />
            <span>Print Plan</span>
          </button>
        </div>
      </div>

      {/* (a) Top 3 Suitable Career Paths */}
      <section aria-labelledby="top-paths-heading" className="print-break-inside-avoid">
        <div className="mb-5">
          <h3
            id="top-paths-heading"
            className="font-display text-2xl font-semibold tracking-tight text-[#111827]"
          >
            01. Top Three Suitable Career Paths
          </h3>
          <p className="mt-1 text-sm text-[#4B5563]">
            Ranked by how naturally they build on your current skills and interests.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {plan.topPaths.map((pathItem) => {
            const isBest = pathItem.isBestMatch;
            return (
              <article
                key={pathItem.rank}
                className={`flex flex-col rounded-xl border p-6 ${
                  isBest
                    ? "border-[#0F5C5C]/40 bg-[#EBF3F3]"
                    : "border-[#E2E6EA] bg-white"
                }`}
              >
                <div
                  className={`flex items-center justify-between border-b pb-3 text-xs ${
                    isBest
                      ? "border-[#0F5C5C]/20 font-semibold text-[#0F5C5C]"
                      : "border-[#E2E6EA] font-medium text-[#64748B]"
                  }`}
                >
                  <span className="font-mono tabular-nums">
                    Path 0{pathItem.rank}
                  </span>
                  {isBest && <span>Best Match</span>}
                </div>

                <h4 className="font-display mt-4 text-xl font-semibold leading-snug text-[#111827]">
                  {pathItem.title}
                </h4>
                <p className="mt-2.5 flex-1 text-sm leading-relaxed text-[#374151]">
                  {pathItem.reason}
                </p>
              </article>
            );
          })}
        </div>
      </section>

      {/* (b) Skills-to-Learn Table */}
      <section aria-labelledby="skills-matrix-heading" className="print-break-inside-avoid">
        <div className="mb-5">
          <h3
            id="skills-matrix-heading"
            className="font-display text-2xl font-semibold tracking-tight text-[#111827]"
          >
            02. Skills &amp; Starter Projects Table
          </h3>
          <p className="mt-1 text-sm text-[#4B5563]">
            Compare what to learn next and one realistic beginner project for each path.
          </p>
        </div>

        {/* Desktop table */}
        <div className="hidden overflow-hidden rounded-xl border border-[#E2E6EA] bg-white md:block">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#E2E6EA] bg-[#F9FAFB] text-xs font-semibold text-[#4B5563]">
                  <th scope="col" className="w-[21%] px-6 py-4">
                    Career Path
                  </th>
                  <th scope="col" className="w-[25%] px-6 py-4">
                    Core Skills to Learn
                  </th>
                  <th scope="col" className="w-[23%] px-6 py-4">
                    Tools &amp; Tech
                  </th>
                  <th scope="col" className="w-[31%] px-6 py-4">
                    Beginner Project Idea
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E6EA]">
                {plan.skillsMatrix.map((row, idx) => (
                  <tr
                    key={`${row.careerTitle}-${idx}`}
                    className={`align-top transition-colors ${
                      idx === 0 ? "bg-[#EBF3F3]/45" : "hover:bg-[#F9FAFB]"
                    }`}
                  >
                    <td className="px-6 py-5">
                      <p className="font-semibold text-[#111827]">
                        {row.careerTitle}
                      </p>
                      {idx === 0 && (
                        <p className="mt-1 text-xs font-medium text-[#0F5C5C]">
                          Best Match
                        </p>
                      )}
                    </td>
                    <td className="px-6 py-5 text-[#374151]">
                      <ul className="space-y-1">
                        {row.coreSkills.map((skill) => (
                          <li key={skill} className="leading-snug">
                            {skill}
                          </li>
                        ))}
                      </ul>
                    </td>
                    <td className="px-6 py-5 text-[#374151]">
                      <p className="leading-relaxed">
                        {row.toolsAndTech.join(" · ")}
                      </p>
                    </td>
                    <td className="px-6 py-5 leading-relaxed text-[#374151]">
                      {row.beginnerProject}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Mobile stacked rows */}
        <div className="space-y-4 md:hidden">
          {plan.skillsMatrix.map((row, idx) => (
            <div
              key={`${row.careerTitle}-mobile-${idx}`}
              className={`rounded-xl border p-5 ${
                idx === 0
                  ? "border-[#0F5C5C]/40 bg-[#EBF3F3]/70"
                  : "border-[#E2E6EA] bg-white"
              }`}
            >
              <div className="border-b border-[#E2E6EA] pb-3">
                <p className="font-semibold text-[#111827]">{row.careerTitle}</p>
                {idx === 0 && (
                  <p className="mt-0.5 text-xs font-medium text-[#0F5C5C]">
                    Best Match
                  </p>
                )}
              </div>
              <dl className="mt-3.5 space-y-3 text-sm">
                <div>
                  <dt className="text-xs font-medium text-[#64748B]">
                    Core Skills to Learn
                  </dt>
                  <dd className="mt-1 leading-relaxed text-[#374151]">
                    {row.coreSkills.join(" · ")}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-[#64748B]">
                    Tools &amp; Tech
                  </dt>
                  <dd className="mt-1 leading-relaxed text-[#374151]">
                    {row.toolsAndTech.join(" · ")}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-[#64748B]">
                    Beginner Project Idea
                  </dt>
                  <dd className="mt-1 leading-relaxed text-[#374151]">
                    {row.beginnerProject}
                  </dd>
                </div>
              </dl>
            </div>
          ))}
        </div>
      </section>

      {/* (c) 30-Day Week-wise Learning Plan */}
      <section
        id="roadmap-section"
        aria-labelledby="roadmap-heading"
        className="scroll-mt-24 print-break-inside-avoid"
      >
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h3
              id="roadmap-heading"
              className="font-display text-2xl font-semibold tracking-tight text-[#111827]"
            >
              03. 30-Day Plan for {plan.thirtyDayPlan.targetCareer}
            </h3>
            <p className="mt-1 max-w-2xl text-sm leading-relaxed text-[#4B5563]">
              {plan.thirtyDayPlan.overview}
            </p>
          </div>

          <div className="shrink-0 sm:text-right">
            <p className="font-mono text-xs font-medium tabular-nums text-[#0F5C5C]">
              {completedTasks} / {totalTasks} tasks complete
            </p>
            <div
              className="mt-2 h-1.5 w-44 overflow-hidden rounded-full bg-[#E2E6EA]"
              role="progressbar"
              aria-valuenow={progressPercent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="30-day roadmap completion"
            >
              <div
                className="h-full bg-[#0F5C5C] transition-transform duration-200 origin-left"
                style={{ transform: `scaleX(${progressPercent / 100})` }}
              />
            </div>
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {plan.thirtyDayPlan.weeks.map((week) => {
            const isOpen = openWeeks[week.weekNumber] !== false;
            const weekDone = week.tasks.filter((_, idx) =>
              Boolean(checkedTasks[`w${week.weekNumber}-t${idx}`])
            ).length;

            return (
              <article
                key={week.weekNumber}
                className="rounded-xl border border-[#E2E6EA] bg-white p-6"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="font-mono text-xs font-medium tabular-nums text-[#64748B]">
                      Week 0{week.weekNumber}
                      <span className="mx-2 text-[#CBD2D9]" aria-hidden="true">
                        ·
                      </span>
                      <span>
                        {weekDone}/{week.tasks.length} done
                      </span>
                    </p>
                    <h4 className="font-display mt-1.5 text-lg font-semibold text-[#111827]">
                      {week.title}
                    </h4>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleWeek(week.weekNumber)}
                    aria-expanded={isOpen}
                    aria-label={`${isOpen ? "Collapse" : "Expand"} Week ${week.weekNumber}`}
                    className="no-print inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-md text-[#64748B] transition-colors hover:bg-[#F6F7F8] hover:text-[#111827] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5C5C]"
                  >
                    {isOpen ? (
                      <ChevronUp className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>

                <p className="mt-2 border-b border-[#E2E6EA] pb-4 text-sm leading-relaxed text-[#4B5563]">
                  <span className="font-medium text-[#111827]">Goal:</span>{" "}
                  {week.goal}
                </p>

                {isOpen && (
                  <ul className="mt-4 space-y-2.5">
                    {week.tasks.map((task, idx) => {
                      const taskKey = `w${week.weekNumber}-t${idx}`;
                      const checked = Boolean(checkedTasks[taskKey]);
                      return (
                        <li key={taskKey}>
                          <label className="flex cursor-pointer items-start gap-3 rounded-lg p-1.5 -mx-1.5 transition-colors hover:bg-[#F6F7F8]">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => onToggleTask(taskKey)}
                              className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer rounded border-[#CBD2D9] accent-[#0F5C5C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5C5C]"
                            />
                            <span
                              className={`text-sm leading-relaxed ${
                                checked
                                  ? "text-[#64748B] line-through"
                                  : "text-[#1F2937]"
                              }`}
                            >
                              {task}
                            </span>
                          </label>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </article>
            );
          })}
        </div>
      </section>

      {/* (d) One Practical Resume Tip */}
      <section aria-labelledby="resume-tip-heading" className="print-break-inside-avoid">
        <div className="rounded-xl border border-[#0F5C5C]/25 bg-[#EBF3F3] p-6 sm:p-8">
          <p className="text-xs font-semibold text-[#0F5C5C]">
            04. Practical Resume Tip
          </p>
          <h3
            id="resume-tip-heading"
            className="font-display mt-2 text-2xl font-semibold tracking-tight text-[#111827]"
          >
            {plan.resumeTip.headline}
          </h3>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[#2D3B3B] sm:text-[15px]">
            {plan.resumeTip.advice}
          </p>
        </div>
      </section>
    </div>
  );
}
