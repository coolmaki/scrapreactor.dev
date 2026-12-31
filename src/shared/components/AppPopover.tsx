import { onSettled } from "solid-js";
import type { AppManifest } from "@/shared/apps";
import { isTouchDevice } from "@/shared/device";

export type PopoverCallbacks = {
  onOpen: () => void;
  onTogglePin: () => void;
  onClose: () => void;
};

export default function AppPopover(props: {
  app: AppManifest;
  pinned: boolean;
  x: number;
  y: number;
  callbacks: PopoverCallbacks;
}) {
  onSettled(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") props.callbacks.onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  });

  return (
    <>
      <div class="app-popover-backdrop" onClick={() => props.callbacks.onClose()} />
      {isTouchDevice ? (
        <div class="app-bottom-sheet" role="dialog" aria-label={props.app.name}>
          <h3>{props.app.name}</h3>
          <p>{props.app.description}</p>
          <div class="popover-actions">
            <button type="button" class="popover-btn popover-open" onClick={props.callbacks.onOpen}>
              Open
            </button>
            <button
              type="button"
              class="popover-btn popover-pin"
              onClick={props.callbacks.onTogglePin}
            >
              {props.pinned ? "Unpin" : "Pin"}
            </button>
          </div>
        </div>
      ) : (
        <div
          class="app-popover"
          role="dialog"
          aria-label={props.app.name}
          style={{ left: `${props.x}px`, top: `${props.y + 4}px` }}
        >
          <h3>{props.app.name}</h3>
          <p>{props.app.description}</p>
          <div class="popover-actions">
            <button type="button" class="popover-btn popover-open" onClick={props.callbacks.onOpen}>
              Open
            </button>
            <button
              type="button"
              class="popover-btn popover-pin"
              onClick={props.callbacks.onTogglePin}
            >
              {props.pinned ? "Unpin" : "Pin"}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
