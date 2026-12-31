import { createMemo, createSignal, For, Show } from "solid-js";
import type { Navigate } from "@/shared/navigation";

type ToolsProps = {
  pinned: boolean;
  recent: boolean;
  onPin: () => void;
  onNavigate: Navigate;
};

const tools = [
  {
    name: "Fit",
    description: "Gym progress tracker",
    keywords: "fit gym training workouts progress",
  },
];

function ToolRow(props: Pick<ToolsProps, "pinned" | "onPin" | "onNavigate">) {
  return (
    <div class="tool-row">
      <a href="/fit" class="tool-link" onClick={(event) => props.onNavigate(event, "/fit")}>
        <span class="tool-name">Fit</span>
        <span class="tool-description">Gym progress tracker</span>
      </a>
      <button
        class="pin-button"
        type="button"
        aria-label={props.pinned ? "Unpin Fit" : "Pin Fit"}
        aria-pressed={props.pinned ? "true" : "false"}
        onClick={() => props.onPin()}
      >
        {props.pinned ? "Pinned" : "Pin"}
      </button>
    </div>
  );
}

export default function ToolsPage(props: ToolsProps) {
  const [query, setQuery] = createSignal("");
  const matching = createMemo(() => {
    const term = query().trim().toLocaleLowerCase();
    return tools.filter((tool) =>
      `${tool.name} ${tool.description} ${tool.keywords}`.toLocaleLowerCase().includes(term),
    );
  });

  return (
    <div class="catalog">
      <header class="catalog-intro">
        <h1>Tools</h1>
        <p>Small utilities for work you want to keep close.</p>
      </header>
      <section class="catalog-section" aria-labelledby="pinned-heading">
        <div class="section-heading">
          <h2 id="pinned-heading">Pinned</h2>
          <span>Quick access</span>
        </div>
        <Show
          when={props.pinned}
          fallback={<p class="empty-line">Nothing pinned yet. Pin a tool from the list below.</p>}
        >
          <ToolRow pinned={props.pinned} onPin={props.onPin} onNavigate={props.onNavigate} />
        </Show>
      </section>
      <section class="catalog-section" aria-labelledby="recent-heading">
        <div class="section-heading">
          <h2 id="recent-heading">Recent</h2>
          <span>Opened this visit</span>
        </div>
        <Show
          when={props.recent}
          fallback={<p class="empty-line">Open a tool and it will appear here for this visit.</p>}
        >
          <ToolRow pinned={props.pinned} onPin={props.onPin} onNavigate={props.onNavigate} />
        </Show>
      </section>
      <section class="catalog-section catalog-all" aria-labelledby="all-heading">
        <div class="section-heading">
          <h2 id="all-heading">All tools</h2>
          <span>{matching().length} available</span>
        </div>
        <label class="search-label" for="tool-search">
          Search tools
        </label>
        <input
          id="tool-search"
          type="search"
          name="tool-search"
          autocomplete="off"
          placeholder="Fit, training…"
          value={query()}
          onInput={(event) => setQuery(event.currentTarget.value)}
        />
        <div class="search-results" aria-live="polite">
          <For
            each={matching()}
            fallback={<p class="empty-line">No tools match “{query()}”. Try a different search.</p>}
          >
            {() => (
              <ToolRow pinned={props.pinned} onPin={props.onPin} onNavigate={props.onNavigate} />
            )}
          </For>
        </div>
      </section>
    </div>
  );
}
