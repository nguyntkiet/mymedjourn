/* ==========================================================================
   MyMedJourn — Tab 9 Assets: 3D Medical Subject Emblems & Endocrine Map SVG
   ========================================================================== */

(function (M) {
  "use strict";
  const T9 = (M._t9 = M._t9 || {});

const SUBJECT_EMBLEMS = {
  thyroid: `<svg viewBox="0 0 64 64" width="46" height="46" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs>
      <linearGradient id="em-thy-trach" x1="22" y1="8" x2="42" y2="8" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#94a3b8" stop-opacity="0.55"/>
        <stop offset="45%" stop-color="#e2e8f0" stop-opacity="0.9"/>
        <stop offset="100%" stop-color="#64748b" stop-opacity="0.5"/>
      </linearGradient>
      <radialGradient id="em-thy-lobe-l" cx="38%" cy="32%" r="68%">
        <stop offset="0%" stop-color="#fef08a"/>
        <stop offset="35%" stop-color="#f59e0b"/>
        <stop offset="80%" stop-color="#c2410c"/>
        <stop offset="100%" stop-color="#7c2d12"/>
      </radialGradient>
      <radialGradient id="em-thy-lobe-r" cx="62%" cy="32%" r="68%">
        <stop offset="0%" stop-color="#fef08a"/>
        <stop offset="35%" stop-color="#f59e0b"/>
        <stop offset="80%" stop-color="#c2410c"/>
        <stop offset="100%" stop-color="#7c2d12"/>
      </radialGradient>
      <linearGradient id="em-thy-isth" x1="20" y1="30" x2="44" y2="38" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#d97706"/>
        <stop offset="50%" stop-color="#fbbf24"/>
        <stop offset="100%" stop-color="#b45309"/>
      </linearGradient>
    </defs>
    <!-- Translucent tracheal cartilage column & rings -->
    <rect x="25.5" y="7" width="13" height="50" rx="6.5" fill="url(#em-thy-trach)" stroke="#cbd5e1" stroke-opacity="0.4" stroke-width="0.9"/>
    <path d="M26 12.5c3.5 1.3 8.5 1.3 12 0M26 17.5c3.5 1.3 8.5 1.3 12 0M26 22.5c3.5 1.3 8.5 1.3 12 0M26 42.5c3.5 1.3 8.5 1.3 12 0M26 47.5c3.5 1.3 8.5 1.3 12 0M26 52.5c3.5 1.3 8.5 1.3 12 0" stroke="#f8fafc" stroke-opacity="0.55" stroke-width="1.4" stroke-linecap="round"/>
    <!-- Thyroid cartilage notch -->
    <path d="M23.5 11.5c2.5-2.2 5.5-2.2 8.5-.4 3-1.8 6-1.8 8.5.4-.5 4.2-2.2 6.8-8.5 6.8s-8-2.6-8.5-6.8z" fill="#cbd5e1" fill-opacity="0.35" stroke="#e2e8f0" stroke-opacity="0.55" stroke-width="1"/>
    <!-- Left & Right Thyroid Lobes + Isthmus -->
    <path d="M24 27c2.4 1.6 5.5 2 8 2s5.6-.4 8-2v10.5c-2.5-1.2-5.3-1.6-8-1.6s-5.5.4-8 1.6V27z" fill="url(#em-thy-isth)"/>
    <path d="M25.5 21.5c-1.8-2.5-5.6-3.2-9.2-1.2-4.6 2.5-7.8 9.2-7.3 16.2.4 6 3.5 11.2 8.2 12.2 3.8.8 7.5-1.8 8.8-6.4 1.2-4.4 1.4-10.2.8-15.6-.2-2-.6-3.8-1.3-5.2z" fill="url(#em-thy-lobe-l)"/>
    <path d="M38.5 21.5c1.8-2.5 5.6-3.2 9.2-1.2 4.6 2.5 7.8 9.2 7.3 16.2-.4 6-3.5 11.2-8.2 12.2-3.8.8-7.5-1.8-8.8-6.4-1.2-4.4-1.4-10.2-.8-15.6.2-2 .6-3.8 1.3-5.2z" fill="url(#em-thy-lobe-r)"/>
    <!-- Specular highlights & subtle vascular accents -->
    <path d="M16.2 25.5c-2.4 2.8-3.8 7.4-3.3 12.2" stroke="#fef9c3" stroke-opacity="0.72" stroke-width="2" stroke-linecap="round"/>
    <path d="M47.8 25.5c2.4 2.8 3.8 7.4 3.3 12.2" stroke="#fef9c3" stroke-opacity="0.58" stroke-width="2" stroke-linecap="round"/>
    <path d="M20.5 31c-1.6 3-2.2 6.5-1.6 9.8M43.5 31c1.6 3 2.2 6.5 1.6 9.8" stroke="#991b1b" stroke-opacity="0.35" stroke-width="1.1" stroke-linecap="round"/>
    <circle cx="32" cy="8.5" r="2.2" fill="#fde047" fill-opacity="0.85"/>
  </svg>`,
  nutrition: `<svg viewBox="0 0 64 64" width="46" height="46" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs>
      <radialGradient id="em-nut-apple" cx="34%" cy="28%" r="72%">
        <stop offset="0%" stop-color="#bbf7d0"/>
        <stop offset="32%" stop-color="#4ade80"/>
        <stop offset="72%" stop-color="#16a34a"/>
        <stop offset="100%" stop-color="#14532d"/>
      </radialGradient>
      <linearGradient id="em-nut-leaf" x1="30" y1="7" x2="50" y2="21" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#86efac"/>
        <stop offset="55%" stop-color="#22c55e"/>
        <stop offset="100%" stop-color="#15803d"/>
      </linearGradient>
      <radialGradient id="em-nut-slice" cx="50%" cy="45%" r="55%">
        <stop offset="0%" stop-color="#fef9c3"/>
        <stop offset="75%" stop-color="#dcfce7"/>
        <stop offset="100%" stop-color="#4ade80"/>
      </radialGradient>
    </defs>
    <!-- Glossy apple body -->
    <path d="M32 19.5c-3.8-2.6-9.5-2.2-13.8 1.4-5.5 4.6-7.4 13.8-4.1 22.2 2.9 7.4 8.8 12.4 14 12.4 2.3 0 3.1-1.1 3.9-1.1s1.6 1.1 3.9 1.1c5.2 0 11.1-5 14-12.4 3.3-8.4 1.4-17.6-4.1-22.2-4.3-3.6-10-4-13.8-1.4z" fill="url(#em-nut-apple)"/>
    <!-- Specular shine -->
    <path d="M18.5 26.5c-2.5 3.6-3.1 9-1.7 13.6" stroke="#ffffff" stroke-opacity="0.65" stroke-width="2.6" stroke-linecap="round"/>
    <!-- Stem & fresh emerald leaf -->
    <path d="M32 20c-.3-4.6 1.3-8.4 4.2-11" stroke="#a16207" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M33.2 16.5c2.2-6.8 8.8-10.2 15.8-8.8-.8 6.8-6.4 11.4-13.8 10.6" fill="url(#em-nut-leaf)"/>
    <path d="M35.5 15.8c3.6-2.8 7.5-4.4 11.2-5.4" stroke="#dcfce7" stroke-opacity="0.7" stroke-width="1.1" stroke-linecap="round"/>
    <!-- Sliced metabolic fruit accent -->
    <circle cx="43.5" cy="41.5" r="10.5" fill="url(#em-nut-slice)" stroke="#16a34a" stroke-width="1.6"/>
    <circle cx="43.5" cy="41.5" r="7.5" fill="#fefce8" fill-opacity="0.7"/>
    <ellipse cx="41.5" cy="41" rx="1.1" ry="1.8" transform="rotate(-15 41.5 41)" fill="#713f12"/>
    <ellipse cx="45.5" cy="41" rx="1.1" ry="1.8" transform="rotate(15 45.5 41)" fill="#713f12"/>
    <!-- Luminous metabolic sparkle -->
    <path d="M16 14l1.2 3 3 1.2-3 1.2-1.2 3-1.2-3-3-1.2 3-1.2 1.2-3z" fill="#86efac"/>
  </svg>`,
  heart: `<svg viewBox="0 0 64 64" width="46" height="46" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs>
      <radialGradient id="em-hrt-glow" cx="38%" cy="34%" r="65%">
        <stop offset="0%" stop-color="#a5f3fc"/>
        <stop offset="40%" stop-color="#22d3ee"/>
        <stop offset="85%" stop-color="#0891b2"/>
        <stop offset="100%" stop-color="#155e75"/>
      </radialGradient>
      <linearGradient id="em-hrt-steel" x1="12" y1="8" x2="52" y2="54" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#f8fafc"/>
        <stop offset="45%" stop-color="#cbd5e1"/>
        <stop offset="100%" stop-color="#475569"/>
      </linearGradient>
      <radialGradient id="em-hrt-bell" cx="35%" cy="30%" r="70%">
        <stop offset="0%" stop-color="#ffffff"/>
        <stop offset="45%" stop-color="#94a3b8"/>
        <stop offset="100%" stop-color="#334155"/>
      </radialGradient>
    </defs>
    <!-- Glowing cyan-teal heart backdrop -->
    <path d="M33 50.5S15 39.6 15 26.2a10.2 10.2 0 0 1 18-6.5 10.2 10.2 0 0 1 18 6.5c0 13.4-18 24.3-18 24.3z" fill="url(#em-hrt-glow)" fill-opacity="0.88"/>
    <path d="M20.5 23.5c-1.8 2-2.4 5-1.4 7.8" stroke="#ecfeff" stroke-opacity="0.7" stroke-width="2" stroke-linecap="round"/>
    <!-- ECG Trace -->
    <path d="M17.5 32.5h6.2l2.6-6.8 3.8 12.2 3.2-8.2 2.2 2.8h9" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
    <!-- Metallic Stethoscope binaurals & braided dark tubing -->
    <path d="M15 9.5v10.2a9 9 0 0 0 18 0V9.5" stroke="url(#em-hrt-steel)" stroke-width="2.8" stroke-linecap="round"/>
    <circle cx="15" cy="9" r="2.2" fill="#f1f5f9"/>
    <circle cx="33" cy="9" r="2.2" fill="#f1f5f9"/>
    <path d="M24 28.8v11.5a11.5 11.5 0 0 0 23 0v-6.5" stroke="#1e293b" stroke-width="4.2" stroke-linecap="round"/>
    <path d="M24 28.8v11.5a11.5 11.5 0 0 0 23 0v-6.5" stroke="#64748b" stroke-opacity="0.55" stroke-width="1.4" stroke-dasharray="2 2" stroke-linecap="round"/>
    <!-- Glossy silver chestpiece -->
    <circle cx="47" cy="31" r="6.8" fill="url(#em-hrt-bell)" stroke="#e2e8f0" stroke-width="1.2"/>
    <circle cx="47" cy="31" r="3.6" fill="#0e7490" stroke="#67e8f9" stroke-width="1"/>
  </svg>`,
  orthopedics: `<svg viewBox="0 0 64 64" width="46" height="46" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs>
      <linearGradient id="em-ort-bone" x1="14" y1="10" x2="50" y2="54" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#ffffff"/>
        <stop offset="38%" stop-color="#e2e8f0"/>
        <stop offset="78%" stop-color="#94a3b8"/>
        <stop offset="100%" stop-color="#64748b"/>
      </linearGradient>
      <radialGradient id="em-ort-rim" cx="35%" cy="30%" r="70%">
        <stop offset="0%" stop-color="#c7d2fe" stop-opacity="0.65"/>
        <stop offset="100%" stop-color="#4f46e5" stop-opacity="0.1"/>
      </radialGradient>
    </defs>
    <!-- Subtle indigo ambient joint glow -->
    <circle cx="32" cy="32" r="24" fill="url(#em-ort-rim)"/>
    <!-- 3D Ivory-shaded Femur / Humerus bone -->
    <g transform="rotate(-32 32 32)">
      <path d="M24.5 11.5a5.5 5.5 0 0 1 7.5 2.1 5.5 5.5 0 0 1 7.5-2.1c2.8 1.6 3.5 5.4 1.5 8l-2.6 3.2v18.6l2.6 3.2c2 2.6 1.3 6.4-1.5 8a5.5 5.5 0 0 1-7.5-2.1 5.5 5.5 0 0 1-7.5 2.1c-2.8-1.6-3.5-5.4-1.5-8l2.6-3.2V22.7l-2.6-3.2c-2-2.6-1.3-6.4 1.5-8z" fill="url(#em-ort-bone)" stroke="#c7d2fe" stroke-opacity="0.5" stroke-width="0.9"/>
      <!-- Cortical bone sheen -->
      <path d="M28.8 22v20" stroke="#ffffff" stroke-opacity="0.78" stroke-width="2.2" stroke-linecap="round"/>
      <!-- Articular cartilage highlights -->
      <path d="M24.5 13.5c1.5-1.2 3.5-1 4.8.4M35 13.9c1.3-1.4 3.3-1.6 4.8-.4" stroke="#a5b4fc" stroke-opacity="0.85" stroke-width="1.5" stroke-linecap="round"/>
      <path d="M24.5 50.5c1.5 1.2 3.5 1 4.8-.4M35 50.1c1.3 1.4 3.3 1.6 4.8.4" stroke="#818cf8" stroke-opacity="0.75" stroke-width="1.5" stroke-linecap="round"/>
    </g>
  </svg>`,
  epidemiology: `<svg viewBox="0 0 64 64" width="46" height="46" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs>
      <radialGradient id="em-epi-core" cx="35%" cy="30%" r="68%">
        <stop offset="0%" stop-color="#bae6fd"/>
        <stop offset="35%" stop-color="#38bdf8"/>
        <stop offset="78%" stop-color="#2563eb"/>
        <stop offset="100%" stop-color="#1e3a8a"/>
      </radialGradient>
      <linearGradient id="em-epi-spike" x1="10" y1="10" x2="50" y2="50" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#7dd3fc"/>
        <stop offset="100%" stop-color="#1d4ed8"/>
      </linearGradient>
    </defs>
    <!-- Spikes -->
    <path d="M30 8v9M30 47v9M6 32h9M45 32h9M13 15l6.5 6.5M40.5 42.5L47 49M47 15l-6.5 6.5M19.5 42.5L13 49" stroke="url(#em-epi-spike)" stroke-width="3" stroke-linecap="round"/>
    <circle cx="30" cy="8" r="3.2" fill="#93c5fd"/>
    <circle cx="30" cy="56" r="3.2" fill="#3b82f6"/>
    <circle cx="6" cy="32" r="3.2" fill="#93c5fd"/>
    <circle cx="54" cy="32" r="3.2" fill="#3b82f6"/>
    <circle cx="13" cy="15" r="2.8" fill="#bae6fd"/>
    <circle cx="47" cy="49" r="2.8" fill="#2563eb"/>
    <circle cx="47" cy="15" r="2.8" fill="#60a5fa"/>
    <circle cx="13" cy="49" r="2.8" fill="#3b82f6"/>
    <!-- 3D Virion Globe -->
    <circle cx="30" cy="32" r="15.5" fill="url(#em-epi-core)" stroke="#bae6fd" stroke-opacity="0.45" stroke-width="1"/>
    <!-- Specular & surface proteins -->
    <ellipse cx="24" cy="25" rx="5.5" ry="3.2" transform="rotate(-28 24 25)" fill="#ffffff" fill-opacity="0.38"/>
    <circle cx="35" cy="28" r="2.6" fill="#1e40af" fill-opacity="0.45"/>
    <circle cx="26" cy="37" r="3.2" fill="#1e40af" fill-opacity="0.38"/>
    <circle cx="36" cy="38" r="1.8" fill="#93c5fd" fill-opacity="0.55"/>
    <!-- Satellite micro-virion -->
    <circle cx="52" cy="15" r="4.2" fill="url(#em-epi-core)"/>
    <circle cx="53.5" cy="47" r="3.2" fill="url(#em-epi-core)"/>
  </svg>`,
  population: `<svg viewBox="0 0 64 64" width="46" height="46" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs>
      <linearGradient id="em-pop-bar1" x1="10" y1="44" x2="54" y2="52" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#fda4af"/>
        <stop offset="50%" stop-color="#f43f5e"/>
        <stop offset="100%" stop-color="#be123c"/>
      </linearGradient>
      <linearGradient id="em-pop-bar2" x1="15" y1="35" x2="49" y2="43" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#fed7aa"/>
        <stop offset="50%" stop-color="#fb923c"/>
        <stop offset="100%" stop-color="#ea580c"/>
      </linearGradient>
      <linearGradient id="em-pop-bar3" x1="21" y1="26" x2="43" y2="34" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#fef08a"/>
        <stop offset="55%" stop-color="#fbbf24"/>
        <stop offset="100%" stop-color="#d97706"/>
      </linearGradient>
      <radialGradient id="em-pop-head" cx="38%" cy="32%" r="65%">
        <stop offset="0%" stop-color="#fff1f2"/>
        <stop offset="50%" stop-color="#fb7185"/>
        <stop offset="100%" stop-color="#9f1239"/>
      </radialGradient>
    </defs>
    <!-- Layered 3D age pyramid -->
    <rect x="10" y="45" width="44" height="7.5" rx="3.75" fill="url(#em-pop-bar1)"/>
    <rect x="15.5" y="35.5" width="33" height="7.5" rx="3.75" fill="url(#em-pop-bar2)"/>
    <rect x="21.5" y="26" width="21" height="7.5" rx="3.75" fill="url(#em-pop-bar3)"/>
    <!-- Top specular lines -->
    <path d="M13 46.8h38M18.5 37.3h27M24.5 27.8h15" stroke="#ffffff" stroke-opacity="0.4" stroke-width="1.1" stroke-linecap="round"/>
    <!-- Sculpted community figures -->
    <circle cx="32" cy="14.5" r="5" fill="url(#em-pop-head)"/>
    <circle cx="19" cy="18.5" r="3.8" fill="url(#em-pop-head)" fill-opacity="0.88"/>
    <circle cx="45" cy="18.5" r="3.8" fill="url(#em-pop-head)" fill-opacity="0.88"/>
  </svg>`,
  surgery: `<svg viewBox="0 0 64 64" width="46" height="46" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs>
      <linearGradient id="em-srg-steel" x1="10" y1="10" x2="54" y2="54" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#ffffff"/>
        <stop offset="40%" stop-color="#cbd5e1"/>
        <stop offset="80%" stop-color="#64748b"/>
        <stop offset="100%" stop-color="#334155"/>
      </linearGradient>
      <linearGradient id="em-srg-blade" x1="36" y1="10" x2="54" y2="28" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#f8fafc"/>
        <stop offset="60%" stop-color="#e2e8f0"/>
        <stop offset="100%" stop-color="#94a3b8"/>
      </linearGradient>
      <linearGradient id="em-srg-crimson" x1="14" y1="14" x2="48" y2="48" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#fda4af"/>
        <stop offset="60%" stop-color="#f43f5e"/>
        <stop offset="100%" stop-color="#9f1239"/>
      </linearGradient>
    </defs>
    <!-- Anatomical Forceps / Scissors -->
    <path d="M16 14l26 26" stroke="url(#em-srg-steel)" stroke-width="3.6" stroke-linecap="round"/>
    <path d="M14 17l24 24" stroke="url(#em-srg-crimson)" stroke-opacity="0.7" stroke-width="1.6" stroke-linecap="round"/>
    <circle cx="44.5" cy="44.5" r="5.2" stroke="url(#em-srg-steel)" stroke-width="3"/>
    <circle cx="37" cy="49" r="4.2" stroke="url(#em-srg-crimson)" stroke-width="2.6"/>
    <!-- Metallic Surgical Scalpel -->
    <path d="M12.5 50.5l22.5-22.5 3.6 3.6-20 20c-1.8 1.8-4.5 1.5-6.1-1.1z" fill="url(#em-srg-steel)" stroke="#f8fafc" stroke-opacity="0.4" stroke-width="0.8"/>
    <!-- Beveled razor blade -->
    <path d="M35 28l11.5-15c1.2-1.5 3.5-1.2 4 .6.5 1.8-.3 4.2-2.2 6.1L38.6 31.6 35 28z" fill="url(#em-srg-blade)" stroke="#ffffff" stroke-opacity="0.7" stroke-width="0.8"/>
    <!-- Knurled grip ridges & crimson accent -->
    <path d="M19.5 43.5l3.5 3.5M23 40l3.5 3.5M26.5 36.5l3.5 3.5" stroke="#fb7185" stroke-width="1.5" stroke-linecap="round"/>
  </svg>`,
  cardiology: `<svg viewBox="0 0 64 64" width="46" height="46" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs>
      <radialGradient id="em-car-hrt" cx="35%" cy="30%" r="70%">
        <stop offset="0%" stop-color="#fda4af"/>
        <stop offset="45%" stop-color="#e11d48"/>
        <stop offset="100%" stop-color="#881337"/>
      </radialGradient>
    </defs>
    <path d="M32 53S11 40.5 11 25.5a11.5 11.5 0 0 1 21-6.8 11.5 11.5 0 0 1 21 6.8C53 40.5 32 53 32 53z" fill="url(#em-car-hrt)"/>
    <path d="M17.5 23c-1.8 2-2.5 5-1.5 8" stroke="#ffe4e6" stroke-opacity="0.65" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M15 33h7.5l3.2-7.5 4.3 13 3.8-8.8 2.5 3.3H49" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`,
  neurology: `<svg viewBox="0 0 64 64" width="46" height="46" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs>
      <radialGradient id="em-neu-brain" cx="38%" cy="32%" r="68%">
        <stop offset="0%" stop-color="#ddd6fe"/>
        <stop offset="45%" stop-color="#8b5cf6"/>
        <stop offset="100%" stop-color="#4c1d95"/>
      </radialGradient>
    </defs>
    <path d="M32 12c-10 0-17.5 7-17.5 16.5 0 5.5 2.6 10.2 6.6 13.4V51h21.8v-9.1c4-3.2 6.6-7.9 6.6-13.4C49.5 19 42 12 32 12z" fill="url(#em-neu-brain)"/>
    <path d="M32 12v31M22 24c3.2 0 5.5 2.2 5.5 5.5M42 24c-3.2 0-5.5 2.2-5.5 5.5M23 35c3 0 5-1.5 5-4M41 35c-3 0-5-1.5-5-4" stroke="#ede9fe" stroke-opacity="0.75" stroke-width="2.2" stroke-linecap="round"/>
  </svg>`,
  pediatrics: `<svg viewBox="0 0 64 64" width="46" height="46" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs>
      <radialGradient id="em-ped-grad" cx="35%" cy="30%" r="70%">
        <stop offset="0%" stop-color="#fde68a"/>
        <stop offset="50%" stop-color="#f59e0b"/>
        <stop offset="100%" stop-color="#b45309"/>
      </radialGradient>
    </defs>
    <circle cx="32" cy="21" r="9.5" fill="url(#em-ped-grad)"/>
    <path d="M16 50c0-8.8 7.2-16 16-16s16 7.2 16 16" fill="url(#em-ped-grad)" fill-opacity="0.88"/>
    <path d="M27.5 17.5c1.5-1.5 3.5-2 5.5-1.5" stroke="#fffbeb" stroke-opacity="0.7" stroke-width="2" stroke-linecap="round"/>
  </svg>`,
  obstetrics: `<svg viewBox="0 0 64 64" width="46" height="46" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs>
      <radialGradient id="em-obs-grad" cx="35%" cy="30%" r="70%">
        <stop offset="0%" stop-color="#fbcfe8"/>
        <stop offset="50%" stop-color="#ec4899"/>
        <stop offset="100%" stop-color="#9d174d"/>
      </radialGradient>
    </defs>
    <circle cx="32" cy="30" r="16" fill="url(#em-obs-grad)"/>
    <circle cx="32" cy="30" r="6.5" fill="#fdf2f8" fill-opacity="0.85"/>
  </svg>`,
  pharmacology: `<svg viewBox="0 0 64 64" width="46" height="46" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs>
      <linearGradient id="em-pha-cap1" x1="16" y1="16" x2="36" y2="36" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#a5f3fc"/>
        <stop offset="100%" stop-color="#0284c7"/>
      </linearGradient>
      <linearGradient id="em-pha-cap2" x1="28" y1="28" x2="48" y2="48" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#f8fafc"/>
        <stop offset="100%" stop-color="#94a3b8"/>
      </linearGradient>
    </defs>
    <g transform="rotate(-35 32 32)">
      <rect x="13" y="21" width="38" height="22" rx="11" fill="url(#em-pha-cap2)"/>
      <path d="M24 21h8v22h-8a11 11 0 0 1 0-22z" fill="url(#em-pha-cap1)"/>
      <path d="M18 26.5h26" stroke="#ffffff" stroke-opacity="0.55" stroke-width="2.4" stroke-linecap="round"/>
    </g>
  </svg>`,
  anatomy: `<svg viewBox="0 0 64 64" width="46" height="46" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs>
      <linearGradient id="em-ana-grad" x1="20" y1="10" x2="44" y2="54" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#f8fafc"/>
        <stop offset="55%" stop-color="#cbd5e1"/>
        <stop offset="100%" stop-color="#64748b"/>
      </linearGradient>
    </defs>
    <rect x="24" y="10" width="9" height="44" rx="4.5" fill="url(#em-ana-grad)"/>
    <path d="M33 18c8 0 13 3 13 6M33 28c9 0 14 3 14 6M33 38c8 0 12 2.5 12 5.5" stroke="#e2e8f0" stroke-width="4" stroke-linecap="round"/>
  </svg>`,
  physiology: `<svg viewBox="0 0 64 64" width="46" height="46" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs>
      <linearGradient id="em-phy-grad" x1="8" y1="32" x2="56" y2="32" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#67e8f9"/>
        <stop offset="50%" stop-color="#38bdf8"/>
        <stop offset="100%" stop-color="#818cf8"/>
      </linearGradient>
    </defs>
    <path d="M8 34h10l5-16 7 28 6-18 4 6h16" stroke="url(#em-phy-grad)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`,
  stethoscope: `<svg viewBox="0 0 64 64" width="46" height="46" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs>
      <linearGradient id="em-ste-grad" x1="14" y1="10" x2="50" y2="54" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#f8fafc"/>
        <stop offset="50%" stop-color="#94a3b8"/>
        <stop offset="100%" stop-color="#475569"/>
      </linearGradient>
    </defs>
    <path d="M16 12v13a11 11 0 0 0 22 0V12" stroke="url(#em-ste-grad)" stroke-width="3.4" stroke-linecap="round"/>
    <path d="M27 36v5a11.5 11.5 0 0 0 23 0v-9" stroke="#334155" stroke-width="4" stroke-linecap="round"/>
    <circle cx="50" cy="27" r="5.5" fill="url(#em-ste-grad)" stroke="#e2e8f0" stroke-width="1.2"/>
  </svg>`
};

function getExamPrepIconSvg(type) {
  return SUBJECT_EMBLEMS[type] || SUBJECT_EMBLEMS.stethoscope;
}

function renderEndocrineMapSvg(selectedGland) {
  const hl = (id) => (selectedGland === id ? "is-selected" : "");
  // Unified 185x270 viewBox: right-hand 5 rows sit at y = 27, 81, 135, 189, 243 (10%, 30%, 50%, 70%, 90%)
  return `
    <svg class="ep-gland-svg" viewBox="0 0 185 270" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Bản đồ các tuyến nội tiết">
      <g pointer-events="none">
        <!-- Human head, neck & torso silhouette -->
        <path d="M90 16c21 0 35 16 35 36 0 14-7 26-17 31v13c18 6 38 19 44 45l9 58c2 11-5 20-16 20H35c-11 0-18-9-16-20l9-58c6-26 26-39 44-45V83c-10-5-17-17-17-31 0-20 14-36 35-36z" stroke="rgba(148,163,184,0.34)" stroke-width="1.5" fill="rgba(15,23,42,0.22)"/>
        <!-- Subtle kidney anatomical landmarks -->
        <path d="M62 162c0-7 5-12 10-12 5 0 9 5 9 13 0 9-4 17-9 17-6 0-10-6-10-18z" stroke="rgba(148,163,184,0.22)" stroke-width="1.1" fill="rgba(148,163,184,0.06)"/>
        <path d="M118 162c0-7-5-12-10-12-5 0-9 5-9 13 0 9 4 17 9 17 6 0 10-6 10-18z" stroke="rgba(148,163,184,0.22)" stroke-width="1.1" fill="rgba(148,163,184,0.06)"/>
      </g>

      <!-- 1. Tuyến yên (Pituitary: base of brain / sella turcica) -> y = 27 -->
      <g class="ep-gland-node ${hl("pituitary")}" data-ep-gland="pituitary" tabindex="0" role="button" aria-label="Tuyến yên: Bài 1, 8">
        <circle cx="90" cy="50" r="8" fill="rgba(52,211,153,0.14)"/>
        <ellipse cx="90" cy="50" rx="5.2" ry="4.2" fill="rgba(52,211,153,0.45)" stroke="#34d399" stroke-width="1.5"/>
        <polyline class="ep-gland-line" points="95,50 132,50 148,27 185,27" stroke="#34d399"/>
        <circle class="ep-gland-anchor" cx="95" cy="50" r="2.5" fill="#34d399"/>
      </g>

      <!-- 2. Tuyến giáp (Thyroid: butterfly bilobed in lower neck) -> y = 81 -->
      <g class="ep-gland-node ${hl("thyroid")}" data-ep-gland="thyroid" tabindex="0" role="button" aria-label="Tuyến giáp: Bài 2, 7, 9, 13">
        <path d="M77 95c-5 0-9 5-9 11s4 11 9 11c3 0 6-2 8-5h10c2 3 5 5 8 5 5 0 9-5 9-11s-4-11-9-11c-3 0-6 2-8 5H85c-2-3-5-5-8-5z" fill="rgba(245,158,11,0.3)" stroke="#f59e0b" stroke-width="1.5"/>
        <polyline class="ep-gland-line" points="112,102 138,102 152,81 185,81" stroke="#f59e0b"/>
        <circle class="ep-gland-anchor" cx="112" cy="102" r="2.5" fill="#f59e0b"/>
      </g>

      <!-- 3. Tuyến cận giáp (Parathyroid: 4 posterior-medial poles) -> y = 135 -->
      <g class="ep-gland-node ${hl("parathyroid")}" data-ep-gland="parathyroid" tabindex="0" role="button" aria-label="Tuyến cận giáp: Bài 5">
        <circle cx="81" cy="99" r="2.8" fill="#fbbf24" stroke="#1e293b" stroke-width="0.9"/>
        <circle cx="99" cy="99" r="2.8" fill="#fbbf24" stroke="#1e293b" stroke-width="0.9"/>
        <circle cx="81" cy="113" r="2.8" fill="#fbbf24" stroke="#1e293b" stroke-width="0.9"/>
        <circle cx="99" cy="113" r="2.8" fill="#fbbf24" stroke="#1e293b" stroke-width="0.9"/>
        <polyline class="ep-gland-line" points="102,113 136,113 152,135 185,135" stroke="#fbbf24"/>
        <circle class="ep-gland-anchor" cx="102" cy="113" r="2.4" fill="#fbbf24"/>
      </g>

      <!-- 4. Tuyến thượng thận (Adrenal caps on superior renal poles) -> y = 189 -->
      <g class="ep-gland-node ${hl("adrenal")}" data-ep-gland="adrenal" tabindex="0" role="button" aria-label="Tuyến thượng thận: Bài 3, 7, 10, 11, 14">
        <path d="M62 152c2-6 8-9 13-7 5 2 7 6 5 10-4-1-12-1-18-3z" fill="rgba(56,189,248,0.34)" stroke="#38bdf8" stroke-width="1.4"/>
        <path d="M118 152c-2-6-8-9-13-7-5 2-7 6-5 10 4-1 12-1 18-3z" fill="rgba(56,189,248,0.34)" stroke="#38bdf8" stroke-width="1.4"/>
        <polyline class="ep-gland-line" points="117,151 142,151 156,189 185,189" stroke="#38bdf8"/>
        <circle class="ep-gland-anchor" cx="117" cy="151" r="2.5" fill="#38bdf8"/>
      </g>

      <!-- 5. Tuyến tụy (Pancreas: retroperitoneal oblique organ) -> y = 243 -->
      <g class="ep-gland-node ${hl("pancreas")}" data-ep-gland="pancreas" tabindex="0" role="button" aria-label="Tuyến tụy: Bài 4, 12, 15">
        <path d="M72 184c12-6 33-12 45-7 5 2 4 10-3 12-13 4-32 7-42 3-5-2-5-6 0-8z" fill="rgba(74,222,128,0.32)" stroke="#4ade80" stroke-width="1.4"/>
        <polyline class="ep-gland-line" points="115,184 136,184 156,243 185,243" stroke="#4ade80"/>
        <circle class="ep-gland-anchor" cx="115" cy="184" r="2.5" fill="#4ade80"/>
      </g>
    </svg>
  `;
}

  M.getExamPrepIconSvg = getExamPrepIconSvg;
  M.renderEndocrineMapSvg = renderEndocrineMapSvg;
  T9.getExamPrepIconSvg = getExamPrepIconSvg;
  T9.renderEndocrineMapSvg = renderEndocrineMapSvg;
})(window.MMJ = window.MMJ || {});
