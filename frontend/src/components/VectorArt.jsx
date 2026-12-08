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
