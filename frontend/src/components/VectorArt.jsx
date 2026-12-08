export function HeroLogisticsVector() {
  return (
    <svg
      viewBox="0 0 460 280"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ width: '100%', height: 'auto', maxWidth: '460px', display: 'block' }}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="routeGrad" x1="40" y1="200" x2="410" y2="70" gradientUnits="userSpaceOnUse">
          <stop stopColor="#2563EB" />
          <stop offset="0.5" stopColor="#6366F1" />
          <stop offset="1" stopColor="#06B6D4" />
        </linearGradient>
        <linearGradient id="boxGrad" x1="170" y1="70" x2="290" y2="195" gradientUnits="userSpaceOnUse">
          <stop stopColor="#3B82F6" />
          <stop offset="1" stopColor="#4F46E5" />
        </linearGradient>
        <linearGradient id="boxTopGrad" x1="170" y1="55" x2="285" y2="115" gradientUnits="userSpaceOnUse">
          <stop stopColor="#60A5FA" />
          <stop offset="1" stopColor="#818CF8" />
        </linearGradient>
      </defs>

      {/* Subtle Grid Backdrop */}
      <rect x="16" y="16" width="428" height="248" rx="24" fill="url(#routeGrad)" fillOpacity="0.06" stroke="currentColor" strokeOpacity="0.08" />

      {/* Animated Route Path */}
      <path
        d="M68 206 C 130 198, 145 110, 230 132 C 310 152, 330 78, 392 74"
        stroke="url(#routeGrad)"
        strokeWidth="3.5"
        strokeLinecap="round"
        className="dash-animate"
      />

      {/* Origin Hub Pin */}
      <g transform="translate(46, 184)">
        <circle cx="22" cy="22" r="20" fill="#2563EB" fillOpacity="0.16" />
        <circle cx="22" cy="22" r="10" fill="#2563EB" />
        <circle cx="22" cy="22" r="4" fill="#FFFFFF" />
      </g>

      {/* Destination Hub Pin */}
      <g transform="translate(370, 52)">
        <circle cx="22" cy="22" r="20" fill="#06B6D4" fillOpacity="0.18" />
        <circle cx="22" cy="22" r="10" fill="#06B6D4" />
        <circle cx="22" cy="22" r="4" fill="#FFFFFF" />
      </g>

      {/* Floating 3D Isometric Parcel */}
      <g className="float-svg">
        {/* Shadow */}
        <ellipse cx="230" cy="202" rx="54" ry="11" fill="#0F172A" fillOpacity="0.14" />

        {/* Box Body */}
        <path d="M174 102 L230 130 L230 186 L174 158 Z" fill="#2563EB" />
        <path d="M286 102 L230 130 L230 186 L286 158 Z" fill="url(#boxGrad)" />
        {/* Box Top */}
        <path d="M230 74 L286 102 L230 130 L174 102 Z" fill="url(#boxTopGrad)" />
        {/* Packing Tape */}
        <path d="M202 88 L258 116 L246 122 L190 94 Z" fill="#FFFFFF" fillOpacity="0.72" />
        <path d="M246 122 L258 116 L258 144 L246 150 Z" fill="#FFFFFF" fillOpacity="0.45" />

        {/* Express Badge */}
        <rect x="258" y="64" width="76" height="24" rx="12" fill="#F59E0B" />
        <text x="296" y="80" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="800" fontFamily="Inter, sans-serif">
          EXPRESS
        </text>
      </g>
    </svg>
  );
}

export function AuthShieldVector({ mode }) {
  return (
    <svg width="46" height="46" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <linearGradient id="shieldG" x1="6" y1="6" x2="42" y2="42" gradientUnits="userSpaceOnUse">
          <stop stopColor="#2563EB" />
          <stop offset="1" stopColor="#6366F1" />
        </linearGradient>
      </defs>
      <rect width="48" height="48" rx="14" fill="url(#shieldG)" fillOpacity="0.14" />
      <path
        d="M24 9L37 14.5V23.5C37 31.4 31.4 38.2 24 40C16.6 38.2 11 31.4 11 23.5V14.5L24 9Z"
        fill="url(#shieldG)"
      />
      {mode === 'login' ? (
        <path d="M19 24.5L22.5 28L30 20.5" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      ) : (
        <path d="M24 19V29M19 24H29" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
      )}
    </svg>
  );
}

export function EmptyParcelsVector() {
  return (
    <svg width="96" height="96" viewBox="0 0 96 96" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ margin: '0 auto 1rem', display: 'block' }} aria-hidden="true">
      <circle cx="48" cy="48" r="42" fill="#3B82F6" fillOpacity="0.1" />
      <path d="M26 36L48 25L70 36V60L48 71L26 60V36Z" stroke="#3B82F6" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M26 36L48 47L70 36" stroke="#3B82F6" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M48 47V71" stroke="#3B82F6" strokeWidth="2.5" />
    </svg>
  );
}

export function BrandLogo({ size = 38 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 44 44"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="brand-logo-svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="logoBg" x1="2" y1="2" x2="42" y2="42" gradientUnits="userSpaceOnUse">
          <stop stopColor="#38BDF8" />
          <stop offset="0.5" stopColor="#2563EB" />
          <stop offset="1" stopColor="#4F46E5" />
        </linearGradient>
        <linearGradient id="logoCubeTop" x1="12" y1="11" x2="32" y2="21" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFFFFF" />
          <stop offset="1" stopColor="#DBEAFE" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="40" height="40" rx="13" fill="url(#logoBg)" />
      <rect x="2.75" y="2.75" width="38.5" height="38.5" rx="12.25" stroke="#FFFFFF" strokeOpacity="0.35" strokeWidth="1.5" />
      {/* Isometric Courier Box + Speed Wing */}
      <path d="M22 10.5L32.5 16.2L22 21.8L11.5 16.2L22 10.5Z" fill="url(#logoCubeTop)" />
      <path d="M11.5 16.2L22 21.8V33.5L11.5 27.8V16.2Z" fill="#E0F2FE" fillOpacity="0.92" />
      <path d="M32.5 16.2L22 21.8V33.5L32.5 27.8V16.2Z" fill="#BFDBFE" fillOpacity="0.95" />
      {/* Speed Ribbon */}
      <path d="M16.5 13.4L27 19.1" stroke="#38BDF8" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M7.5 19.5H10.5M6 23.5H10" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" strokeOpacity="0.85" />
    </svg>
  );
}
