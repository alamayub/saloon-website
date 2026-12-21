import { useState } from "react";
import { Sparkles } from "lucide-react";

interface ImageWithFallbackProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function ImageWithFallback({
  src,
  alt,
  className = "",
  fallbackLabel = "Sajha Salon",
}: ImageWithFallbackProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#EBF3F1] via-slate-100 to-slate-200 text-[#0F5C4D] ${className}`}
        role="img"
        aria-label={alt}
      >
        <Sparkles className="w-6 h-6 opacity-60" aria-hidden="true" />
        <span className="mt-2 text-xs font-medium text-slate-600">
          {fallbackLabel}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
