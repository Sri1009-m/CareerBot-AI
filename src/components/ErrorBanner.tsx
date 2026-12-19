import { AlertCircle, RotateCcw } from "lucide-react";

interface ErrorBannerProps {
  message: string;
  onRetry?: () => void;
  retryLabel?: string;
}

export default function ErrorBanner({
  message,
  onRetry,
  retryLabel = "Try Again",
}: ErrorBannerProps) {
  return (
    <div
      role="alert"
      className="rounded-xl border border-[#E8C5C5] bg-[#FDF5F5] p-5 sm:p-6"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <AlertCircle
            className="mt-0.5 h-5 w-5 shrink-0 text-[#9F2A2A]"
            aria-hidden="true"
          />
          <div>
            <p className="text-sm font-semibold text-[#7A1F1F]">
              Unable to complete request
            </p>
            <p className="mt-1 text-sm leading-relaxed text-[#5C2525]">
              {message}
            </p>
          </div>
        </div>

        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex min-h-[42px] shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-[#D4A7A7] bg-white px-4 py-2 text-sm font-medium text-[#7A1F1F] transition-colors duration-150 hover:bg-[#FCECEC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9F2A2A]"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>{retryLabel}</span>
          </button>
        )}
      </div>
    </div>
  );
}
