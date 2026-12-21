export interface BrandMarkProps {
  className?: string;
  /**
   * "badge" (default) renders the solid emerald rounded emblem with the lotus mark.
   * "mono" renders the currentColor silhouette for monochrome inline placements.
   */
  variant?: "badge" | "mono";
}

export function BrandMark({
  className = "w-6 h-6",
  variant = "badge",
}: BrandMarkProps) {
  if (variant === "mono") {
    return (
      <svg
        viewBox="0 0 64 64"
        fill="none"
        className={className}
        aria-hidden="true"
      >
        <path
          d="M32 10C22.5 19.5 22.5 35.5 32 45C41.5 35.5 41.5 19.5 32 10Z"
          fill="currentColor"
        />
        <path
          d="M31 45.2C19.5 45.2 11 38 9 27.5C19 28.5 27 33.8 31 45.2Z"
          fill="currentColor"
          fillOpacity="0.65"
        />
        <path
          d="M33 45.2C44.5 45.2 53 38 55 27.5C45 28.5 37 33.8 33 45.2Z"
          fill="currentColor"
          fillOpacity="0.65"
        />
        <path
          d="M20 51H44"
          stroke="currentColor"
          strokeWidth="3.6"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <rect width="64" height="64" rx="16" fill="#0F5C4D" />
      <path
        d="M32 14C23.5 22.5 23.5 36.5 32 45C40.5 36.5 40.5 22.5 32 14Z"
        fill="#FFFFFF"
      />
      <path
        d="M31.2 45.2C20.5 45.2 13 38.5 11.5 29C20.5 29.8 27.8 34.5 31.2 45.2Z"
        fill="#A7F3D0"
      />
      <path
        d="M32.8 45.2C43.5 45.2 51 38.5 52.5 29C43.5 29.8 36.2 34.5 32.8 45.2Z"
        fill="#A7F3D0"
      />
      <path
        d="M22 50H42"
        stroke="#FFFFFF"
        strokeOpacity="0.7"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
    </svg>
  );
}
