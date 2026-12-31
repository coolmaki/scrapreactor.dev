import { createMemo, createSignal, For, Show } from "solid-js";
import type { Navigate } from "@/shared/navigation";
import { getApps, type AppManifest } from "@/shared/apps";
import AppIcon from "@/shared/components/AppIcon";
import SectionHeader from "@/shared/components/SectionHeader";
import AppPopover from "@/shared/components/AppPopover";
import { isTouchDevice } from "@/shared/device";

type AppsProps = {
  username: string;
  pinnedApps: string[];
  recentApps: string[];
  onTogglePin: (name: string) => void;
  onNavigate: Navigate;
};

export default function AppsPage(props: AppsProps) {
  const allApps = getApps();
  const [activeTab, setActiveTab] = createSignal<"all" | "coming">("all");
  const [query, setQuery] = createSignal("");
  const [popoverApp, setPopoverApp] = createSignal<AppManifest | null>(null);
  const [popoverPos, setPopoverPos] = createSignal({ x: 0, y: 0 });
  let longPressTimer: ReturnType<typeof setTimeout> | null = null;

  const pinnedApps = createMemo(() => allApps.filter((a) => props.pinnedApps.includes(a.name)));

  const filteredApps = createMemo(() => {
    const term = query().trim().toLocaleLowerCase();
    const recentSet = new Set(props.recentApps);
    let apps = allApps.filter((a) => a.released);
    if (term) {
      apps = apps.filter((a) => `${a.name} ${a.description}`.toLocaleLowerCase().includes(term));
    }
    const sorted = [...apps];
    sorted.sort((a, b) => {
      const aRecent = recentSet.has(a.name) ? 1 : 0;
      const bRecent = recentSet.has(b.name) ? 1 : 0;
      if (aRecent !== bRecent) return bRecent - aRecent;
      return (b.releasedAt ?? "").localeCompare(a.releasedAt ?? "");
    });
    return sorted;
  });

  const comingApps = createMemo(() => allApps.filter((a) => !a.released));

  const closePopover = () => setPopoverApp(null);

  const openPopover = (app: AppManifest, x: number, y: number) => {
    setPopoverApp(app);
    setPopoverPos({ x, y });
  };

  const handleContextMenu = (app: AppManifest, e: MouseEvent) => {
    e.preventDefault();
    openPopover(app, e.clientX, e.clientY);
  };

  const startLongPress = (app: AppManifest) => {
    longPressTimer = setTimeout(() => openPopover(app, 0, 0), 600);
  };

  const cancelLongPress = () => {
    if (longPressTimer) {
      clearTimeout(longPressTimer);
      longPressTimer = null;
    }
  };

  return (
    <div class="catalog">
      {/* Top bar */}
      <div class="apps-topbar">
        <button
          class="topbar-btn"
          type="button"
          aria-label="Switch account"
          onClick={(e) => props.onNavigate(e, "/account/switch")}
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M4 7h12l-3-3" />
            <path d="M16 13H4l3 3" />
          </svg>
        </button>
        <span class="topbar-welcome">Welcome, {props.username}.</span>
        <button
          class="topbar-btn"
          type="button"
          aria-label="Settings"
          onClick={(e) => props.onNavigate(e, "/account/settings")}
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linecap="round"
          >
            <circle cx="10" cy="10" r="3" />
            <path d="M10 2v2m0 12v2M2 10h2m12 0h2M4.93 4.93l1.41 1.41m7.32 7.32l1.41 1.41M4.93 15.07l1.41-1.41m7.32-7.32l1.41-1.41" />
          </svg>
        </button>
      </div>

      {/* Pinned section */}
      <section class="catalog-section" aria-labelledby="pinned-heading">
        <SectionHeader text="[Pinned]" />
        <Show
          when={pinnedApps().length > 0}
          fallback={<p class="empty-line">Pin an app to keep it here.</p>}
        >
          <div class="app-grid">
            <For each={pinnedApps()}>
              {(app) => (
                <div
                  class="app-grid-item"
                  onContextMenu={(e) => handleContextMenu(app, e)}
                  onPointerDown={isTouchDevice ? () => startLongPress(app) : undefined}
                  onPointerUp={isTouchDevice ? cancelLongPress : undefined}
                  onPointerLeave={isTouchDevice ? cancelLongPress : undefined}
                >
                  <a
                    href={app.path}
                    class="app-grid-link"
                    onClick={(e) => props.onNavigate(e, app.path as Parameters<Navigate>[1])}
                    aria-label={app.name}
                  >
                    <AppIcon app={app} />
                  </a>
                </div>
              )}
            </For>
          </div>
        </Show>
      </section>

      {/* Tabs in section header */}
      <section class="catalog-section">
        <SectionHeader>
          <button
            class={["tab", { active: activeTab() === "all" }]}
            role="tab"
            aria-selected={activeTab() === "all" ? "true" : "false"}
            onClick={() => setActiveTab("all")}
          >
            [All]
          </button>
          <button
            class={["tab", { active: activeTab() === "coming" }]}
            role="tab"
            aria-selected={activeTab() === "coming" ? "true" : "false"}
            onClick={() => setActiveTab("coming")}
          >
            [Coming Soon]
          </button>
        </SectionHeader>

        {/* All tab */}
        <Show when={activeTab() === "all"}>
          <input
            id="app-search"
            type="search"
            autocomplete="off"
            placeholder="Search apps…"
            value={query()}
            onInput={(e) => setQuery(e.currentTarget.value)}
          />
          <div class="app-grid" style={{ "margin-top": "1rem" }}>
            <For
              each={filteredApps()}
              fallback={<p class="empty-line">No apps match "{query()}".</p>}
            >
              {(app) => (
                <div
                  class="app-grid-item"
                  onContextMenu={(e) => handleContextMenu(app, e)}
                  onPointerDown={isTouchDevice ? () => startLongPress(app) : undefined}
                  onPointerUp={isTouchDevice ? cancelLongPress : undefined}
                  onPointerLeave={isTouchDevice ? cancelLongPress : undefined}
                >
                  <a
                    href={app.path}
                    class="app-grid-link"
                    onClick={(e) => props.onNavigate(e, app.path as Parameters<Navigate>[1])}
                    aria-label={app.name}
                  >
                    <AppIcon app={app} />
                  </a>
                </div>
              )}
            </For>
          </div>
        </Show>

        {/* Coming Soon tab */}
        <Show when={activeTab() === "coming"}>
          <Show
            when={comingApps().length > 0}
            fallback={<p class="empty-line">Nothing in the pipeline yet.</p>}
          >
            <div class="app-grid">
              <For each={comingApps()}>
                {(app) => (
                  <div
                    class="app-grid-item app-grid-disabled"
                    aria-label={`${app.name} (coming soon)`}
                  >
                    <AppIcon app={app} />
                  </div>
                )}
              </For>
            </div>
          </Show>
        </Show>
      </section>

      {/* Popover */}
      <Show when={popoverApp()}>
        {(app) => (
          <AppPopover
            app={app()}
            pinned={props.pinnedApps.includes(app().name)}
            x={popoverPos().x}
            y={popoverPos().y}
            callbacks={{
              onOpen: () => {
                const a = app();
                closePopover();
                const event = new MouseEvent("click") as unknown as MouseEvent;
                props.onNavigate(event, a.path as Parameters<Navigate>[1]);
              },
              onTogglePin: () => {
                props.onTogglePin(app().name);
                closePopover();
              },
              onClose: closePopover,
            }}
          />
        )}
      </Show>
    </div>
  );
}
