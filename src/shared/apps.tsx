import type { JSX } from "@solidjs/web";

export type AppManifest = {
  name: string;
  description: string;
  icon: () => JSX.Element;
  path: string;
  releasedAt?: string;
};

const APPS: AppManifest[] = [
  {
    name: "Forge",
    description: "Track load and reps across every gym session, with analytics on your progress.",
    icon: () => (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
        <defs>
          <filter id="s-fit-literal" x="-30%" y="-30%" width="160%" height="170%">
            <feDropShadow dx="0" dy="10" stdDeviation="10" flood-color="#000" flood-opacity=".22" />
          </filter>
          <clipPath id="k-fit-literal">
            <rect width="512" height="512" rx="116" />
          </clipPath>
        </defs>
        <g clip-path="url(#k-fit-literal)">
          <rect width="512" height="512" fill="#F2643D" />
          <path d="M0 360 C160 280 320 460 512 340 V512 H0Z" fill="#D9452B" />
          <g transform="rotate(-35 256 256)">
            <g filter="url(#s-fit-literal)">
              <rect x="120" y="236" width="272" height="40" rx="20" fill="#FFB49A" />
            </g>
            <g filter="url(#s-fit-literal)">
              <rect x="128" y="160" width="56" height="192" rx="24" fill="#FFF6EF" />
              <rect x="328" y="160" width="56" height="192" rx="24" fill="#FFF6EF" />
            </g>
            <g filter="url(#s-fit-literal)">
              <rect x="80" y="196" width="48" height="120" rx="20" fill="#FFC857" />
              <rect x="384" y="196" width="48" height="120" rx="20" fill="#FFC857" />
            </g>
          </g>
        </g>
      </svg>
    ),
    path: "/forge",
  },
  {
    name: "Fission",
    description:
      "Split a goal or concept into connected nodes for mind mapping, project management and progress tracking.",
    icon: () => (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
        <defs>
          <filter id="s-fission" x="-30%" y="-30%" width="160%" height="170%">
            <feDropShadow dx="0" dy="10" stdDeviation="10" flood-color="#000" flood-opacity=".22" />
          </filter>
          <clipPath id="k-fission">
            <rect width="512" height="512" rx="116" />
          </clipPath>
        </defs>
        <g clip-path="url(#k-fission)">
          <rect width="512" height="512" fill="#5B55D6" />
          <path d="M0 360 C160 280 320 460 512 340 V512 H0Z" fill="#3E37A8" />
          <path
            d="M112 368 L208 272 L176 128 M208 272 L320 208 L408 104 M320 208 L392 376"
            fill="none"
            stroke="#A9A4F5"
            stroke-width="13"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <g filter="url(#s-fission)">
            <circle cx="112" cy="368" r="30" fill="#5FE0C7" />
            <circle cx="208" cy="272" r="52" fill="#FFF6EF" />
            <circle cx="176" cy="128" r="28" fill="#FFC857" />
            <circle cx="320" cy="208" r="44" fill="#5FE0C7" />
            <circle cx="408" cy="104" r="34" fill="#FFC857" />
            <circle cx="392" cy="376" r="30" fill="#A9A4F5" />
          </g>
        </g>
      </svg>
    ),
    path: "/fission",
  },
  {
    name: "Crypto",
    description: "A suite of encryption tools.",
    icon: () => (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
        <defs>
          <filter id="s-crypto-lock-mask" x="-30%" y="-30%" width="160%" height="170%">
            <feDropShadow dx="0" dy="10" stdDeviation="10" flood-color="#000" flood-opacity=".22" />
          </filter>
          <clipPath id="k-crypto-lock-mask">
            <rect width="512" height="512" rx="116" />
          </clipPath>
        </defs>
        <g clip-path="url(#k-crypto-lock-mask)">
          <rect width="512" height="512" fill="#34425A" />
          <path d="M0 360 C160 280 320 460 512 340 V512 H0Z" fill="#232E42" />
          <g filter="url(#s-crypto-lock-mask)">
            <path
              d="M176 252 V184 C176 78 336 78 336 184 V252"
              fill="none"
              stroke="#AEB9CC"
              stroke-width="44"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
            <rect x="104" y="232" width="304" height="188" rx="56" fill="#FFF8EE" />
          </g>
          <path
            d="M176 300 L176 352"
            fill="none"
            stroke="#232E42"
            stroke-width="13"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <path
            d="M153 313 L199 339"
            fill="none"
            stroke="#232E42"
            stroke-width="13"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <path
            d="M153 339 L199 313"
            fill="none"
            stroke="#232E42"
            stroke-width="13"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <path
            d="M256 300 L256 352"
            fill="none"
            stroke="#232E42"
            stroke-width="13"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <path
            d="M233 313 L279 339"
            fill="none"
            stroke="#232E42"
            stroke-width="13"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <path
            d="M233 339 L279 313"
            fill="none"
            stroke="#232E42"
            stroke-width="13"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <path
            d="M336 300 L336 352"
            fill="none"
            stroke="#232E42"
            stroke-width="13"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <path
            d="M313 313 L359 339"
            fill="none"
            stroke="#232E42"
            stroke-width="13"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <path
            d="M313 339 L359 313"
            fill="none"
            stroke="#232E42"
            stroke-width="13"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </g>
      </svg>
    ),
    path: "/crypto",
  },
  {
    name: "Sudoku",
    description: "Play Sudoku puzzles.",
    icon: () => (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
        <defs>
          <filter id="s-sudoku-jetbrains" x="-30%" y="-30%" width="160%" height="170%">
            <feDropShadow dx="0" dy="10" stdDeviation="10" flood-color="#000" flood-opacity=".22" />
          </filter>
          <clipPath id="k-sudoku-jetbrains">
            <rect width="512" height="512" rx="116" />
          </clipPath>
        </defs>
        <g clip-path="url(#k-sudoku-jetbrains)">
          <rect width="512" height="512" fill="#139C8C" />
          <path d="M0 360 C160 280 320 460 512 340 V512 H0Z" fill="#0C7569" />
          <g filter="url(#s-sudoku-jetbrains)">
            <rect x="112" y="112" width="88" height="88" rx="18" fill="#FFC857" />
            <rect x="212" y="112" width="88" height="88" rx="18" fill="#8FE3D3" />
            <rect x="312" y="112" width="88" height="88" rx="18" fill="#FFF8EE" />
            <rect x="112" y="212" width="88" height="88" rx="18" fill="#FFF8EE" />
            <rect x="212" y="212" width="88" height="88" rx="18" fill="#FFC857" />
            <rect x="312" y="212" width="88" height="88" rx="18" fill="#8FE3D3" />
            <rect x="112" y="312" width="88" height="88" rx="18" fill="#8FE3D3" />
            <rect x="212" y="312" width="88" height="88" rx="18" fill="#FFF8EE" />
            <rect x="312" y="312" width="88" height="88" rx="18" fill="#FFC857" />
          </g>
          <path
            transform="translate(137.4 178) scale(0.062 -0.062)"
            d="M300 -10Q223 -10 166.0 16.0Q109 42 78.0 89.0Q47 136 47 200H197Q197 163 225.5 141.5Q254 120 303 120Q350 120 376.5 141.0Q403 162 403 199Q403 231 383.0 254.0Q363 277 327 285L253 302Q160 324 108.5 383.5Q57 443 57 529Q57 593 86.5 640.5Q116 688 170.0 714.0Q224 740 298 740Q410 740 475.5 684.5Q541 629 541 535H391Q391 570 366.5 590.0Q342 610 296 610Q253 610 230.0 590.5Q207 571 207 535Q207 503 225.5 480.5Q244 458 278 450L356 432Q453 410 503.0 352.5Q553 295 553 206Q553 142 521.5 93.0Q490 44 433.5 17.0Q377 -10 300 -10Z"
            fill="#0A4F47"
          />
          <path
            transform="translate(237.4 178) scale(0.062 -0.062)"
            d="M300 -10Q189 -10 124.5 50.0Q60 110 60 214V730H210V215Q210 169 233.5 144.5Q257 120 300 120Q342 120 366.0 144.5Q390 169 390 215V730H540V214Q540 111 475.5 50.5Q411 -10 300 -10Z"
            fill="#0A4F47"
          />
          <path
            transform="translate(237.4 278) scale(0.062 -0.062)"
            d="M63 0V730H300Q376 730 432.5 701.0Q489 672 520.5 619.5Q552 567 552 496V235Q552 165 520.5 112.0Q489 59 432.5 29.5Q376 0 300 0ZM213 140H300Q346 140 374.0 166.0Q402 192 402 235V496Q402 538 374.0 564.0Q346 590 300 590H213Z"
            fill="#0A4F47"
          />
          <path
            transform="translate(337.4 278) scale(0.062 -0.062)"
            d="M300 -10Q227 -10 173.0 17.5Q119 45 89.5 94.5Q60 144 60 210V520Q60 586 89.5 635.5Q119 685 173.0 712.5Q227 740 300 740Q374 740 427.5 712.5Q481 685 510.5 635.5Q540 586 540 520V210Q540 144 510.5 94.5Q481 45 427.5 17.5Q374 -10 300 -10ZM300 120Q345 120 367.5 143.5Q390 167 390 210V520Q390 564 368.0 587.0Q346 610 300 610Q254 610 232.0 587.0Q210 564 210 520V210Q210 167 232.5 143.5Q255 120 300 120Z"
            fill="#0A4F47"
          />
          <path
            transform="translate(137.4 378) scale(0.062 -0.062)"
            d="M65 0V730H215V447H286L406 730H569L419 381L575 0H410L286 309H215V0Z"
            fill="#0A4F47"
          />
          <path
            transform="translate(337.4 378) scale(0.062 -0.062)"
            d="M300 -10Q189 -10 124.5 50.0Q60 110 60 214V730H210V215Q210 169 233.5 144.5Q257 120 300 120Q342 120 366.0 144.5Q390 169 390 215V730H540V214Q540 111 475.5 50.5Q411 -10 300 -10Z"
            fill="#0A4F47"
          />
        </g>
      </svg>
    ),
    path: "/sudoku",
  },
];

export function getApps(): AppManifest[] {
  return APPS;
}

export function getApp(name: string): AppManifest | undefined {
  return APPS.find((a) => a.name === name);
}
