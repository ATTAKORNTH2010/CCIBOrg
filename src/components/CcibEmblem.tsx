import React from "react";

interface CcibEmblemProps {
  className?: string;
}

/**
 * Custom scalable vector emblem inspired by CCIB (บช.สอท.) official branding:
 * Official ccib.go.th Royal Navy (#273880), Police Gold (#F1C232), and Cyber Cyan (#00BCD4).
 */
export function CcibEmblem({ className = "w-10 h-10" }: CcibEmblemProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="ตราประจำกองบัญชาการตำรวจสืบสวนสอบสวนอาชญากรรมทางเทคโนโลยี"
    >
      {/* Outer Shield with Gold Trim */}
      <path
        d="M32 4L56 13.5V31.5C56 46.2 45.6 56.6 32 61C18.4 56.6 8 46.2 8 31.5V13.5L32 4Z"
        fill="#1F2D66"
        stroke="#F1C232"
        strokeWidth="2.6"
      />
      {/* Inner Navy Shield */}
      <path
        d="M32 8.5L51.5 16.2V31.2C51.5 43.3 43.1 52.1 32 56C20.9 52.1 12.5 43.3 12.5 31.2V16.2L32 8.5Z"
        fill="#273880"
        stroke="#00BCD4"
        strokeOpacity="0.55"
        strokeWidth="1.2"
      />
      {/* Cyber Circuit Lines */}
      <path
        d="M18 24H24L27 27M46 24H40L37 27M18 39H24L27 36M46 39H40L37 36"
        stroke="#00BCD4"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeOpacity="0.8"
      />
      <circle cx="17.5" cy="24" r="1.6" fill="#00BCD4" />
      <circle cx="46.5" cy="24" r="1.6" fill="#00BCD4" />
      <circle cx="17.5" cy="39" r="1.6" fill="#00BCD4" />
      <circle cx="46.5" cy="39" r="1.6" fill="#00BCD4" />

      {/* Central Royal Police-inspired 8-point Gold Emblem */}
      <polygon
        points="32,16 35,24 43,21 38,29 45,32 38,35 43,43 35,40 32,48 29,40 21,43 26,35 19,32 26,29 21,21 29,24"
        fill="#F1C232"
      />
      <circle
        cx="32"
        cy="32"
        r="6.2"
        fill="#273880"
        stroke="#F1C232"
        strokeWidth="1.5"
      />
      {/* Digital Lock / Cyber Core */}
      <rect
        x="29.2"
        y="31.2"
        width="5.6"
        height="4.4"
        rx="1"
        fill="#00BCD4"
      />
      <path
        d="M30.4 31.2V29.8C30.4 28.9 31.1 28.2 32 28.2C32.9 28.2 33.6 28.9 33.6 29.8V31.2"
        stroke="#F1C232"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}
