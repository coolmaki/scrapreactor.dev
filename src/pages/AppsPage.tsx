import { createEffect, createMemo, createSignal, For, onSettled, Show } from "solid-js";
import { ArrowLeftRight, Settings, Gauge, Star, LayoutGrid } from "@/shared/components/Icons";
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

type Tab = "dashboard" | "favourites" | "all";
const TAB_ORDER: Tab[] = ["dashboard", "favourites", "all"];

export default function AppsPage(props: AppsProps) {
  const allApps = getApps();
  const [activeTab, setActiveTab] = createSignal<Tab>("all");
  const [query, setQuery] = createSignal("");
  const [popoverApp, setPopoverApp] = createSignal<AppManifest | null>(null);
  const [popoverPos, setPopoverPos] = createSignal({ x: 0, y: 0 });

  // Desktop hover timers
  let hoverTimer: ReturnType<typeof setTimeout> | null = null;
  let closeTimer: ReturnType<typeof setTimeout> | null = null;
  // Touch long-press timer
  let longPressTimer: ReturnType<typeof setTimeout> | null = null;
  // Mouse position tracking for desktop popover placement
  let mouseX = 0;
  let mouseY = 0;

  const pinnedApps = createMemo(() => allApps.filter((a) => props.pinnedApps.includes(a.name)));

  const recent = createMemo(() => {
    return props.recentApps
      .map((name) => allApps.find((a) => a.name === name))
      .filter((a): a is AppManifest => a != null)
      .slice(0, 5);
  });

  const allFiltered = createMemo(() => {
    const term = query().trim().toLocaleLowerCase();
    let apps = [...allApps];
    if (term) {
      apps = apps.filter((a) => `${a.name} ${a.description}`.toLocaleLowerCase().includes(term));
    }
    apps.sort((a, b) => (b.releasedAt ?? "").localeCompare(a.releasedAt ?? ""));
    return apps;
  });

  const closePopover = () => setPopoverApp(null);

  const panelClass = (tab: Tab) => {
    const current = activeTab();
    const ti = TAB_ORDER.indexOf(tab);
    const ai = TAB_ORDER.indexOf(current);
    return {
      "catalog-panel": true,
      active: ti === ai,
      "slide-left": ti < ai,
      "slide-right": ti > ai,
    };
  };

  // Sliding tab indicator
  let tabBarRef: HTMLElement | undefined;
  const [indicatorStyle, setIndicatorStyle] = createSignal({ left: "0px", width: "0px" });

  const updateIndicator = () => {
    const bar = tabBarRef;
    if (!bar) return;
    const activeBtn = bar.querySelector<HTMLElement>(".tab-bar-btn.active");
    if (!activeBtn) return;
    const barRect = bar.getBoundingClientRect();
    const btnRect = activeBtn.getBoundingClientRect();
    setIndicatorStyle({
      left: `${btnRect.left - barRect.left}px`,
      width: `${btnRect.width}px`,
    });
  };

  createEffect(
    () => activeTab(),
    () => void requestAnimationFrame(updateIndicator),
  );

  onSettled(() => {
    const bar = tabBarRef;
    if (!bar) return;
    const ro = new ResizeObserver(() => updateIndicator());
    ro.observe(bar);
    updateIndicator();
    return () => ro.disconnect();
  });

  const openPopover = (app: AppManifest, x: number, y: number) => {
    setPopoverApp(app);
    setPopoverPos({ x, y });
  };

  const cancelHoverTimers = () => {
    if (hoverTimer) {
      clearTimeout(hoverTimer);
      hoverTimer = null;
    }
    if (closeTimer) {
      clearTimeout(closeTimer);
      closeTimer = null;
    }
  };

  // Desktop: hover to open
  const handleMouseMove = (e: MouseEvent) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  };

  const handleIconEnter = (app: AppManifest) => {
    cancelHoverTimers();
    hoverTimer = setTimeout(() => openPopover(app, mouseX, mouseY), 400);
  };

  const handleIconLeave = () => {
    if (hoverTimer) {
      clearTimeout(hoverTimer);
      hoverTimer = null;
    }
    if (popoverApp()) {
      closeTimer = setTimeout(() => closePopover(), 200);
    }
  };

  const handlePopoverEnter = () => {
    if (closeTimer) {
      clearTimeout(closeTimer);
      closeTimer = null;
    }
  };

  const handlePopoverLeave = () => {
    closeTimer = setTimeout(() => closePopover(), 200);
  };

  // Touch: long-press to open
  const startLongPress = (app: AppManifest) => {
    longPressTimer = setTimeout(() => openPopover(app, 0, 0), 600);
  };

  const cancelLongPress = () => {
    if (longPressTimer) {
      clearTimeout(longPressTimer);
      longPressTimer = null;
    }
  };

  // Per-item handlers: hover on desktop, long-press on touch
  const iconHoverHandlers = (app: AppManifest) =>
    isTouchDevice
      ? ({
          onPointerDown: () => startLongPress(app),
          onPointerUp: cancelLongPress,
          onPointerLeave: cancelLongPress,
        } as const)
      : ({
          onMouseMove: handleMouseMove,
          onMouseEnter: () => handleIconEnter(app),
          onMouseLeave: handleIconLeave,
        } as const);

  const AppGridItem = (app: AppManifest) => (
    <div class="app-grid-item" {...iconHoverHandlers(app)}>
      <a
        href={app.path}
        class="app-grid-link"
        onClick={(e) => props.onNavigate(e, app.path as Parameters<Navigate>[1])}
        aria-label={app.name}
      >
        <AppIcon app={app} />
      </a>
    </div>
  );

  return (
    <div class="catalog" onMouseMove={isTouchDevice ? undefined : handleMouseMove}>
      {/* Top bar */}
      <div class="apps-topbar">
        <button
          class="topbar-btn"
          type="button"
          aria-label="Switch account"
          onClick={(e) => props.onNavigate(e, "/account/switch")}
        >
          <ArrowLeftRight size={20} strokeWidth={1.5} />
        </button>
        <span class="topbar-welcome">Welcome, {props.username}.</span>
        <button
          class="topbar-btn"
          type="button"
          aria-label="Settings"
          onClick={(e) => props.onNavigate(e, "/account/settings")}
        >
          <Settings size={20} strokeWidth={1.5} />
        </button>
      </div>

      {/* Tab content */}
      <div class="catalog-content">
        {/* Dashboard */}
        <div class={panelClass("dashboard")}>
          <div class="dashboard-placeholder">
            <Gauge size={64} strokeWidth={1} />
            <p class="dashboard-lead">Your activity and progress at a glance.</p>
            <p class="dashboard-hint">Widgets ship post-MVP.</p>
          </div>
        </div>

        {/* Favourites */}
        <div class={panelClass("favourites")}>
          <Show
            when={pinnedApps().length > 0}
            fallback={<p class="empty-line">Pin an app to add it here.</p>}
          >
            <div class="app-grid">
              <For each={pinnedApps()}>{AppGridItem}</For>
            </div>
          </Show>
        </div>

        {/* All Apps */}
        <div class={panelClass("all")}>
          <Show when={recent().length > 0}>
            <SectionHeader text="[Recent]" />
            <div class="app-grid">
              <For each={recent()}>{AppGridItem}</For>
            </div>
          </Show>
          <SectionHeader text="[All]" />
          <div class="app-grid">
            <For
              each={allFiltered()}
              fallback={<p class="empty-line">No apps match "{query()}".</p>}
            >
              {AppGridItem}
            </For>
          </div>
        </div>
      </div>

      {/* Search bar — only on All Apps tab, above tab bar */}
      <Show when={activeTab() === "all"}>
        <div class="catalog-search-bar">
          <input
            id="app-search"
            type="search"
            autocomplete="off"
            placeholder="Search apps…"
            value={query()}
            onInput={(e) => setQuery(e.currentTarget.value)}
          />
        </div>
      </Show>

      {/* Bottom tab bar */}
      <nav class="tab-bar" ref={(el) => (tabBarRef = el)} aria-label="App views">
        <div class="tab-bar-indicator" style={indicatorStyle()} />
        <button
          type="button"
          class={["tab-bar-btn", { active: activeTab() === "dashboard" }]}
          aria-label="Dashboard"
          aria-current={activeTab() === "dashboard" ? "page" : undefined}
          onClick={() => setActiveTab("dashboard")}
        >
          <Gauge size={40} strokeWidth={1.5} />
        </button>
        <button
          type="button"
          class={["tab-bar-btn", { active: activeTab() === "favourites" }]}
          aria-label="Favourites"
          aria-current={activeTab() === "favourites" ? "page" : undefined}
          onClick={() => setActiveTab("favourites")}
        >
          <Star size={40} strokeWidth={1.5} />
        </button>
        <button
          type="button"
          class={["tab-bar-btn", { active: activeTab() === "all" }]}
          aria-label="All Apps"
          aria-current={activeTab() === "all" ? "page" : undefined}
          onClick={() => setActiveTab("all")}
        >
          <LayoutGrid size={40} strokeWidth={1.5} />
        </button>
      </nav>

      {/* Popover */}
      <Show when={popoverApp()}>
        {(app) => (
          <AppPopover
            app={app()}
            pinned={props.pinnedApps.includes(app().name)}
            x={popoverPos().x}
            y={popoverPos().y}
            callbacks={{
              onTogglePin: () => {
                props.onTogglePin(app().name);
                closePopover();
              },
              onClose: () => {
                cancelHoverTimers();
                closePopover();
              },
              onHoverEnter: handlePopoverEnter,
              onHoverLeave: handlePopoverLeave,
            }}
          />
        )}
      </Show>
    </div>
  );
}
