export default function PlanSkeleton() {
  return (
    <div
      aria-live="polite"
      aria-busy="true"
      className="space-y-12"
    >
      <div className="flex items-center justify-between border-b border-[#E2E6EA] pb-4">
        <div className="space-y-2">
          <div className="h-7 w-64 animate-pulse rounded-md bg-[#E2E6EA]" />
          <div className="h-4 w-80 max-w-full animate-pulse rounded-md bg-[#EAEEF1]" />
        </div>
        <p className="hidden text-sm text-[#64748B] sm:block">
          Drafting your personalized roadmap…
        </p>
      </div>

      {/* Top 3 Paths skeleton */}
      <div className="grid gap-5 md:grid-cols-3">
        {[0, 1, 2].map((idx) => (
          <div
            key={idx}
            className={`rounded-xl border p-6 ${
              idx === 0
                ? "border-[#BCD4D4] bg-[#EBF3F3]/60"
                : "border-[#E2E6EA] bg-white"
            }`}
          >
            <div className="h-3.5 w-24 animate-pulse rounded bg-[#D5DCE1]" />
            <div className="mt-4 h-6 w-3/4 animate-pulse rounded bg-[#DDE2E7]" />
            <div className="mt-3 space-y-2">
              <div className="h-4 w-full animate-pulse rounded bg-[#E6EAEE]" />
              <div className="h-4 w-5/6 animate-pulse rounded bg-[#E6EAEE]" />
            </div>
          </div>
        ))}
      </div>

      {/* Skills matrix skeleton */}
      <div className="overflow-hidden rounded-xl border border-[#E2E6EA] bg-white">
        <div className="border-b border-[#E2E6EA] bg-[#F9FAFB] px-6 py-4">
          <div className="h-5 w-48 animate-pulse rounded bg-[#DDE2E7]" />
        </div>
        <div className="divide-y divide-[#E2E6EA]">
          {[0, 1, 2].map((row) => (
            <div
              key={row}
              className="grid gap-4 px-6 py-5 md:grid-cols-4"
            >
              <div className="h-4 w-3/4 animate-pulse rounded bg-[#DDE2E7]" />
              <div className="h-4 w-full animate-pulse rounded bg-[#E6EAEE]" />
              <div className="h-4 w-5/6 animate-pulse rounded bg-[#E6EAEE]" />
              <div className="h-4 w-full animate-pulse rounded bg-[#E6EAEE]" />
            </div>
          ))}
        </div>
      </div>

      {/* 30-day plan skeleton */}
      <div className="grid gap-5 md:grid-cols-2">
        {[0, 1, 2, 3].map((week) => (
          <div
            key={week}
            className="rounded-xl border border-[#E2E6EA] bg-white p-6"
          >
            <div className="h-3.5 w-20 animate-pulse rounded bg-[#DDE2E7]" />
            <div className="mt-3 h-5 w-2/3 animate-pulse rounded bg-[#DDE2E7]" />
            <div className="mt-2 h-4 w-full animate-pulse rounded bg-[#E6EAEE]" />
            <div className="mt-5 space-y-2.5">
              <div className="h-4 w-11/12 animate-pulse rounded bg-[#ECEFF2]" />
              <div className="h-4 w-4/5 animate-pulse rounded bg-[#ECEFF2]" />
              <div className="h-4 w-10/12 animate-pulse rounded bg-[#ECEFF2]" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
