import type { JSX } from "@solidjs/web";

export type AppManifest = {
  name: string;
  description: string;
  icon: () => JSX.Element;
  path: string;
  released: boolean;
  releasedAt?: string;
};

const APPS: AppManifest[] = [
  {
    name: "Fit",
    description: "Gym progress tracker",
    icon: () => (
      <svg
        width="32"
        height="32"
        viewBox="0 0 32 32"
        fill="none"
        stroke="var(--text)"
        stroke-width="2"
        stroke-linecap="round"
      >
        <circle cx="10" cy="16" r="3" />
        <circle cx="22" cy="16" r="3" />
        <line x1="13" y1="16" x2="19" y2="16" />
      </svg>
    ),
    path: "/fit",
    released: true,
    releasedAt: "2026-01-01",
  },
];

export function getApps(): AppManifest[] {
  return APPS;
}

export function getApp(name: string): AppManifest | undefined {
  return APPS.find((a) => a.name === name);
}
