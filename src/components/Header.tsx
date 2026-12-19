import { useState } from "react";
import { Menu, X } from "lucide-react";

interface HeaderProps {
  hasPlan: boolean;
  onStartPlan: () => void;
}

export default function Header({ hasPlan, onStartPlan }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  const navItems = [
    { label: "Profile", href: "#profile-section" },
    { label: "Career Plan", href: hasPlan ? "#career-plan-section" : "#profile-section" },
    { label: "30-Day Plan", href: hasPlan ? "#roadmap-section" : "#profile-section" },
    { label: "Compare", href: "#compare-section" },
  ];

  const handleAction = () => {
    setMenuOpen(false);
    onStartPlan();
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#E2E6EA] bg-[#FFFFFF]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-5 sm:px-8">
        <a
          href="#top"
          className="font-display shrink-0 whitespace-nowrap text-xl font-semibold tracking-tight text-[#111827] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0F5C5C]"
        >
          CareerBot
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-7 md:flex"
        >
          {navItems.map((item) => (
            <a
              key={item.label}
              href={item.href}
              className="shrink-0 whitespace-nowrap text-sm font-medium text-[#4B5563] underline-offset-4 transition-colors duration-150 hover:text-[#111827] hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0F5C5C]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-3">
          <button
            type="button"
            onClick={handleAction}
            className="hidden min-h-[40px] shrink-0 cursor-pointer items-center justify-center whitespace-nowrap rounded-lg bg-[#0F5C5C] px-4 py-2 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#0B4747] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5C5C] md:inline-flex"
          >
            {hasPlan ? "Update Profile" : "Start Planning"}
          </button>

          <button
            type="button"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
            className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#E2E6EA] text-[#111827] transition-colors hover:bg-[#F6F7F8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5C5C] md:hidden"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="border-t border-[#E2E6EA] bg-[#FFFFFF] px-5 py-4 md:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {navItems.map((item) => (
              <a
                key={item.label}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="flex min-h-[44px] items-center rounded-md px-2 text-sm font-medium text-[#111827] transition-colors hover:bg-[#F6F7F8]"
              >
                {item.label}
              </a>
            ))}
            <button
              type="button"
              onClick={handleAction}
              className="mt-2 inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-lg bg-[#0F5C5C] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#0B4747]"
            >
              {hasPlan ? "Update Profile" : "Start Planning"}
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
