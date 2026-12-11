import type { DeviceModel } from "@/data/catalog";

/** Line icons used on listing cards so pages stay light; 3D appears on detail pages. */
export function DeviceGlyph({ model, className = "size-12" }: { model: DeviceModel; className?: string }) {
  const common = { className, viewBox: "0 0 48 48", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true };
  switch (model) {
    case "face-terminal":
      return (
        <svg {...common}>
          <rect x="14" y="6" width="20" height="36" rx="3" />
          <circle cx="24" cy="21" r="5" />
          <path d="M18 31c2-3 10-3 12 0" />
          <circle cx="24" cy="11" r="1" fill="currentColor" />
        </svg>
      );
    case "fingerprint-terminal":
      return (
        <svg {...common}>
          <rect x="6" y="12" width="36" height="24" rx="3" />
          <rect x="11" y="17" width="12" height="9" rx="1" />
          <path d="M31 19h5M31 23h5M31 27h5M11 30h12" />
        </svg>
      );
    case "controller":
      return (
        <svg {...common}>
          <rect x="8" y="8" width="32" height="32" rx="2" />
          <rect x="13" y="13" width="22" height="22" rx="1" />
          <path d="M17 31h14M17 27h6" />
          <circle cx="31" cy="18" r="1.5" fill="currentColor" />
        </svg>
      );
    case "flap-barrier":
      return (
        <svg {...common}>
          <rect x="4" y="18" width="10" height="24" rx="1.5" />
          <rect x="34" y="18" width="10" height="24" rx="1.5" />
          <path d="M14 26l9-6M34 26l-9-6" />
        </svg>
      );
    case "tripod-turnstile":
      return (
        <svg {...common}>
          <rect x="8" y="16" width="12" height="26" rx="1.5" />
          <path d="M20 24h18M20 24l10 10M20 24l10-10" />
        </svg>
      );
    case "boom-barrier":
      return (
        <svg {...common}>
          <rect x="6" y="22" width="10" height="20" rx="1.5" />
          <path d="M16 26h26M22 26v-3M30 26v-3M38 26v-3" />
          <circle cx="11" cy="18" r="2" />
        </svg>
      );
    case "dome-camera":
      return (
        <svg {...common}>
          <path d="M8 24a16 16 0 0 1 32 0Z" />
          <path d="M6 24h36" />
          <circle cx="24" cy="18" r="4" />
        </svg>
      );
    case "bullet-camera":
      return (
        <svg {...common}>
          <rect x="8" y="18" width="26" height="12" rx="3" />
          <path d="M34 20l8-3v14l-8-3M14 30v8h8" />
          <circle cx="14" cy="24" r="1.5" fill="currentColor" />
        </svg>
      );
    case "smart-lock":
      return (
        <svg {...common}>
          <rect x="17" y="6" width="14" height="36" rx="4" />
          <circle cx="24" cy="30" r="3" />
          <path d="M21 14h6M21 18h6M21 22h6" />
        </svg>
      );
    case "metal-detector":
      return (
        <svg {...common}>
          <path d="M10 42V12a4 4 0 0 1 4-4h20a4 4 0 0 1 4 4v30" />
          <path d="M16 20h4M16 26h4M16 32h4M28 14h8" />
        </svg>
      );
    case "xray-scanner":
      return (
        <svg {...common}>
          <rect x="6" y="16" width="30" height="18" rx="2" />
          <path d="M4 34h40M14 22v6M18 22v6M22 22v6M36 20h6v8" />
        </svg>
      );
    case "software":
      return (
        <svg {...common}>
          <rect x="6" y="10" width="36" height="22" rx="2" />
          <path d="M4 38h40M14 26v-6M20 26v-10M26 26v-4M32 26v-12" />
        </svg>
      );
  }
}
