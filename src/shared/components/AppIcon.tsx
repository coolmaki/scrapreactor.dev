import type { AppManifest } from "@/shared/apps";

export default function AppIcon(props: { app: AppManifest; size?: number }) {
  return (
    <div
      class="app-icon"
      style={{ width: `${props.size ?? 56}px`, height: `${props.size ?? 56}px` }}
      role="img"
      aria-label={props.app.name}
    >
      {props.app.icon()}
    </div>
  );
}
