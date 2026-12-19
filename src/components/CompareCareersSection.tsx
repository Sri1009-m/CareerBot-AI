import { type FormEvent, useState } from "react";
import { Loader2, ArrowLeftRight, Compass } from "lucide-react";
import type { CompareCareersResponse } from "../types";
import ErrorBanner from "./ErrorBanner";

interface CompareCareersSectionProps {
  careerA: string;
  careerB: string;
  onChangeCareerA: (value: string) => void;
  onChangeCareerB: (value: string) => void;
  onCompare: (careerA: string, careerB: string) => void;
  result: CompareCareersResponse | null;
  isLoading: boolean;
  error: string | null;
}

const COMPARE_IMAGE_PATH = "/src/assets/images/career_compare_desk_1797695807059.jpg";

const EXAMPLE_PAIRS: Array<[string, string]> = [
  ["Front-end Developer", "UI/UX Designer"],
  ["Data Analyst", "Business Analyst"],
  ["Cloud Engineer", "Cybersecurity Analyst"],
];

export default function CompareCareersSection({
  careerA,
  careerB,
  onChangeCareerA,
  onChangeCareerB,
  onCompare,
  result,
  isLoading,
  error,
}: CompareCareersSectionProps) {
  const [validationError, setValidationError] = useState<string | null>(null);
  const [imageError, setImageError] = useState(false);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const cleanA = careerA.trim();
    const cleanB = careerB.trim();

    if (cleanA.length < 2 || cleanB.length < 2) {
      setValidationError(
        "Please enter both Career A and Career B to compare them side by side."
      );
      return;
    }

    if (cleanA.toLowerCase() === cleanB.toLowerCase()) {
      setValidationError(
        "Please enter two different career paths so we can highlight their differences."
      );
      return;
    }

    setValidationError(null);
    onCompare(cleanA, cleanB);
  };

  const handleSelectPair = (pairA: string, pairB: string) => {
    setValidationError(null);
    onChangeCareerA(pairA);
    onChangeCareerB(pairB);
  };

  return (
    <section
      id="compare-section"
      aria-labelledby="compare-heading"
      className="scroll-mt-24 border-t border-[#E2E6EA] bg-[#FFFFFF]"
    >
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
        <div className="grid items-stretch gap-8 lg:grid-cols-12">
          <div className="flex flex-col justify-between lg:col-span-7">
            <div>
              <h2
                id="compare-heading"
                className="font-display text-3xl font-semibold tracking-tight text-[#111827] text-balance"
              >
                Compare Two Careers Side by Side
              </h2>
              <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-[#4B5563] sm:text-[15px]">
                Torn between two roles? Enter any pair to see how their day-to-day work,
                technical depth, entry-level roles, and first steps differ.
              </p>

              <form onSubmit={handleSubmit} noValidate className="mt-7 space-y-5">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="career-a"
                      className="block text-sm font-medium text-[#111827]"
                    >
                      Career A
                    </label>
                    <input
                      id="career-a"
                      type="text"
                      maxLength={100}
                      value={careerA}
                      onChange={(e) => {
                        setValidationError(null);
                        onChangeCareerA(e.target.value);
                      }}
                      disabled={isLoading}
                      placeholder="Front-end Developer"
                      className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#CBD2D9] bg-white px-3.5 py-2.5 text-sm text-[#111827] placeholder:text-[#94A3B8] transition-colors focus:border-[#0F5C5C] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0F5C5C]/25 disabled:bg-[#F6F7F8]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="career-b"
                      className="block text-sm font-medium text-[#111827]"
                    >
                      Career B
                    </label>
                    <input
                      id="career-b"
                      type="text"
                      maxLength={100}
                      value={careerB}
                      onChange={(e) => {
                        setValidationError(null);
                        onChangeCareerB(e.target.value);
                      }}
                      disabled={isLoading}
                      placeholder="UI/UX Designer"
                      className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#CBD2D9] bg-white px-3.5 py-2.5 text-sm text-[#111827] placeholder:text-[#94A3B8] transition-colors focus:border-[#0F5C5C] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0F5C5C]/25 disabled:bg-[#F6F7F8]"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-[#64748B]">
                  <span>Quick pairs:</span>
                  {EXAMPLE_PAIRS.map(([a, b], idx) => (
                    <span key={`${a}-${b}`} className="inline-flex items-center gap-3">
                      <button
                        type="button"
                        disabled={isLoading}
                        onClick={() => handleSelectPair(a, b)}
                        className="cursor-pointer font-medium text-[#0F5C5C] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5C5C] disabled:opacity-50"
                      >
                        {a} vs {b}
                      </button>
                      {idx < EXAMPLE_PAIRS.length - 1 && (
                        <span aria-hidden="true" className="text-[#CBD2D9]">
                          ·
                        </span>
                      )}
                    </span>
                  ))}
                </div>

                {validationError && (
                  <p
                    role="alert"
                    className="rounded-lg border border-[#E8C5C5] bg-[#FDF5F5] px-4 py-3 text-sm text-[#7A1F1F]"
                  >
                    {validationError}
                  </p>
                )}

                <div className="pt-1">
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[#0F5C5C] px-6 py-2.5 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#0B4747] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5C5C] disabled:cursor-not-allowed disabled:opacity-75 sm:w-auto"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        <span>Comparing Roles…</span>
                      </>
                    ) : (
                      <>
                        <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
                        <span>Compare Two Careers</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>

          <div className="hidden overflow-hidden rounded-2xl border border-[#E2E6EA] bg-[#EEF1F3] lg:col-span-5 lg:block">
            {imageError ? (
              <div className="flex h-full min-h-[260px] flex-col items-center justify-center bg-gradient-to-br from-[#EBF3F3] to-[#E2E6EA] p-8 text-center">
                <Compass className="h-8 w-8 text-[#0F5C5C]" aria-hidden="true" />
                <p className="font-display mt-3 text-lg font-semibold text-[#111827]">
                  Weighing your next move
                </p>
              </div>
            ) : (
              <img
                src={COMPARE_IMAGE_PATH}
                alt="Overhead view of two notebooks and a drafting compass arranged side by side on a desk"
                referrerPolicy="no-referrer"
                onError={() => setImageError(true)}
                className="h-full w-full object-cover"
              />
            )}
          </div>
        </div>

        {/* Comparison Results Area */}
        <div className="mt-10">
          {error && !isLoading && (
            <ErrorBanner
              message={error}
              onRetry={() => onCompare(careerA.trim(), careerB.trim())}
            />
          )}

          {isLoading && (
            <div
              aria-live="polite"
              aria-busy="true"
              className="overflow-hidden rounded-xl border border-[#E2E6EA] bg-[#F6F7F8]"
            >
              <div className="border-b border-[#E2E6EA] px-6 py-4">
                <div className="h-5 w-72 max-w-full animate-pulse rounded bg-[#DDE2E7]" />
              </div>
              <div className="divide-y divide-[#E2E6EA] bg-white">
                {[0, 1, 2, 3, 4, 5].map((i) => (
                  <div
                    key={i}
                    className="grid gap-4 px-6 py-4 md:grid-cols-12"
                  >
                    <div className="h-4 w-3/4 animate-pulse rounded bg-[#DDE2E7] md:col-span-3" />
                    <div className="h-4 w-full animate-pulse rounded bg-[#E6EAEE] md:col-span-4" />
                    <div className="h-4 w-11/12 animate-pulse rounded bg-[#E6EAEE] md:col-span-5" />
                  </div>
                ))}
              </div>
            </div>
          )}

          {result && !isLoading && (
            <div className="print-break-inside-avoid space-y-4">
              {result.summary && (
                <p className="max-w-3xl text-sm leading-relaxed text-[#374151] sm:text-[15px]">
                  {result.summary}
                </p>
              )}

              {/* Desktop table */}
              <div className="hidden overflow-hidden rounded-xl border border-[#E2E6EA] bg-white md:block">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#E2E6EA] bg-[#F9FAFB]">
                      <th
                        scope="col"
                        className="w-[24%] px-6 py-4 text-xs font-semibold text-[#64748B]"
                      >
                        Criteria
                      </th>
                      <th
                        scope="col"
                        className="w-[38%] px-6 py-4 font-display text-base font-semibold text-[#111827]"
                      >
                        {result.careerA}
                      </th>
                      <th
                        scope="col"
                        className="w-[38%] px-6 py-4 font-display text-base font-semibold text-[#0F5C5C]"
                      >
                        {result.careerB}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E6EA]">
                    {result.rows.map((row) => (
                      <tr key={row.criterion} className="align-top hover:bg-[#F9FAFB]">
                        <th
                          scope="row"
                          className="px-6 py-4 font-medium text-[#111827]"
                        >
                          {row.criterion}
                        </th>
                        <td className="px-6 py-4 leading-relaxed text-[#374151]">
                          {row.careerAValue}
                        </td>
                        <td className="px-6 py-4 leading-relaxed text-[#374151]">
                          {row.careerBValue}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile stacked comparison */}
              <div className="space-y-4 md:hidden">
                {result.rows.map((row) => (
                  <div
                    key={row.criterion}
                    className="rounded-xl border border-[#E2E6EA] bg-white p-5"
                  >
                    <h3 className="border-b border-[#E2E6EA] pb-2.5 text-sm font-semibold text-[#111827]">
                      {row.criterion}
                    </h3>
                    <div className="mt-3 space-y-3 text-sm">
                      <div>
                        <p className="text-xs font-medium text-[#64748B]">
                          {result.careerA}
                        </p>
                        <p className="mt-1 leading-relaxed text-[#374151]">
                          {row.careerAValue}
                        </p>
                      </div>
                      <div className="border-t border-[#F0F2F4] pt-3">
                        <p className="text-xs font-medium text-[#0F5C5C]">
                          {result.careerB}
                        </p>
                        <p className="mt-1 leading-relaxed text-[#374151]">
                          {row.careerBValue}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
