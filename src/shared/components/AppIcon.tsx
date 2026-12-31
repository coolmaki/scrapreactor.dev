import type { AppManifest } from "@/shared/apps";

export default function AppIcon(props: { app: AppManifest; size?: number }) {
  return (
    <div
      class="app-icon"
      style={{ width: `${props.size ?? 4.5}rem`, height: `${props.size ?? 4.5}rem` }}
      role="img"
      aria-label={props.app.name}
    >
      {props.app.icon()}
    </div>
  );
}
