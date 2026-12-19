export default function Footer() {
  return (
    <footer className="border-t border-[#E2E6EA] bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-5 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <div>
          <p className="font-display text-base font-semibold text-[#111827]">
            CareerBot
          </p>
          <p className="mt-1 text-sm text-[#4B5563]">
            This is general guidance, not a guarantee of a job or salary.
          </p>
        </div>

        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap items-center gap-5 text-sm text-[#64748B]"
        >
          <a
            href="#profile-section"
            className="transition-colors hover:text-[#111827]"
          >
            Profile
          </a>
          <a
            href="#compare-section"
            className="transition-colors hover:text-[#111827]"
          >
            Compare Careers
          </a>
        </nav>
      </div>
    </footer>
  );
}
