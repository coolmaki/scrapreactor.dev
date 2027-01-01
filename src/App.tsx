import {
  createEffect,
  createSignal,
  lazy,
  Loading,
  Match,
  onSettled,
  Show,
  Switch,
} from "solid-js";
import type { JSX } from "@solidjs/web";
import HomePage from "@/pages/HomePage";
import AppsPage from "@/pages/AppsPage";
import AccountCreate from "@/pages/AccountCreate";
import AccountSwitch from "@/pages/AccountSwitch";
import AccountSettings from "@/pages/AccountSettings";
import type { Navigate } from "@/shared/navigation";
import { addKnownAccount, getLastAccount, setLastAccount } from "@/shared/account";
import { DBClient } from "@/shared/db/client";

const ForgePage = lazy(() => import("@/apps/forge/ForgePage"));
const FissionPage = lazy(() => import("@/apps/fission/FissionPage"));
const CryptoPage = lazy(() => import("@/apps/crypto/CryptoPage"));
const SudokuPage = lazy(() => import("@/apps/sudoku/SudokuPage"));

function SiteShell(props: { children: JSX.Element }) {
  return (
    <div class="site-shell">
      <a class="skip-link" href="#content">
        Skip to content
      </a>
      <main id="content" class="site-main">
        {props.children}
      </main>
    </div>
  );
}

const PUBLIC_PATHS = ["/", "/account/create", "/account/switch"];

/** App paths that should be tracked as recently accessed. */
const APP_PATHS: Record<string, string> = {
  "/forge": "Forge",
  "/fission": "Fission",
  "/crypto": "Crypto",
  "/sudoku": "Sudoku",
};

export default function App() {
  const [path, setPath] = createSignal(window.location.pathname);
  const [username, setUsername] = createSignal<string | null>(getLastAccount());
  const [dbClient, setDbClient] = createSignal<DBClient | null>(null);
  const [pinnedApps, setPinnedApps] = createSignal<string[]>([]);
  const [recentApps, setRecentApps] = createSignal<string[]>([]);

  // Account guard: redirect based on account presence.
  onSettled(() => {
    const current = window.location.pathname;
    const account = getLastAccount();

    if (!account && !PUBLIC_PATHS.includes(current)) {
      window.history.replaceState(null, "", "/");
      setPath("/");
      return;
    } else if (account && current === "/") {
      window.history.replaceState(null, "", "/apps");
      setPath("/apps");
      return;
    }

    // Synthetic history entry: when arriving directly at a deep-linked
    // app page, insert /apps before it so the back button lands on the
    // app catalog instead of leaving the site.
    if (account && current in APP_PATHS && !sessionStorage.getItem("syntheticBackInserted")) {
      sessionStorage.setItem("syntheticBackInserted", "1");
      window.history.replaceState(null, "", "/apps");
      window.history.pushState(null, "", current);
    }
  });

  // Initialize DB client when username changes.
  createEffect(
    () => {
      const name = username();
      const prev = dbClient();
      return { name, prev };
    },
    ({ name, prev }) => {
      if (prev) {
        prev.stop();
        setDbClient(null);
      }
      if (!name) return;

      const client = new DBClient();
      let cancelled = false;

      client
        .open(name)
        .then(() => {
          if (cancelled) {
            client.stop();
            return;
          }
          setDbClient(client);
        })
        .catch((err: unknown) => {
          if (cancelled) return;
          console.error("Failed to open account database:", err);
          client.stop();
          setUsername(null);
          setLastAccount(null as unknown as string);
          window.history.replaceState(null, "", "/");
          setPath("/");
        });

      onSettled(() => {
        cancelled = true;
      });
    },
  );

  const trackRecent = (next: string) => {
    const name = APP_PATHS[next];
    if (!name) return;
    setRecentApps((prev) => {
      if (prev.includes(name)) return prev;
      return [name, ...prev];
    });
  };

  // Popstate listener.
  onSettled(() => {
    const onPopState = () => {
      const next = window.location.pathname;
      setPath(next);
      trackRecent(next);
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  });

  const navigate: Navigate = (event, next) => {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return;
    event.preventDefault();
    if (window.location.pathname !== next) window.history.pushState(null, "", next);
    setPath(next);
    trackRecent(next);
    window.scrollTo(0, 0);
  };

  const createAccount = (name: string) => {
    addKnownAccount(name);
    setLastAccount(name);
    setUsername(name);
    window.history.pushState(null, "", "/apps");
    setPath("/apps");
  };

  const switchAccount = (name: string) => {
    setLastAccount(name);
    setUsername(name);
    window.history.pushState(null, "", "/apps");
    setPath("/apps");
  };

  const togglePin = (name: string) => {
    setPinnedApps((prev) => {
      if (prev.includes(name)) return prev.filter((n) => n !== name);
      return [...prev, name];
    });
  };

  return (
    <Switch
      fallback={
        <SiteShell>
          <div class="not-found">
            <h1>Nothing at this address.</h1>
            <p>That app isn't on the bench yet.</p>
            <a href="/apps" onClick={(event) => navigate(event, "/apps")}>
              Browse apps
            </a>
          </div>
        </SiteShell>
      }
    >
      <Match when={path() === "/"}>
        <SiteShell>
          <HomePage onNavigate={navigate} />
        </SiteShell>
      </Match>
      <Match when={path() === "/account/create"}>
        <SiteShell>
          <AccountCreate onNavigate={navigate} onCreateAccount={createAccount} />
        </SiteShell>
      </Match>
      <Match when={path() === "/account/switch"}>
        <SiteShell>
          <AccountSwitch onNavigate={navigate} onSwitchAccount={switchAccount} />
        </SiteShell>
      </Match>
      <Match when={path() === "/account/settings"}>
        <SiteShell>
          <AccountSettings />
        </SiteShell>
      </Match>
      <Match when={path() === "/apps"}>
        <SiteShell>
          <Show
            when={username()}
            fallback={
              <div class="route-loading" role="status">
                Opening…
              </div>
            }
          >
            <AppsPage
              username={username()!}
              pinnedApps={pinnedApps()}
              recentApps={recentApps()}
              onTogglePin={togglePin}
              onNavigate={navigate}
            />
          </Show>
        </SiteShell>
      </Match>
      <Match when={path() === "/forge"}>
        <SiteShell>
          <Loading
            fallback={
              <p class="route-loading" role="status">
                Opening Forge…
              </p>
            }
          >
            <ForgePage />
          </Loading>
        </SiteShell>
      </Match>
      <Match when={path() === "/fission"}>
        <SiteShell>
          <Loading
            fallback={
              <p class="route-loading" role="status">
                Opening Fission…
              </p>
            }
          >
            <FissionPage />
          </Loading>
        </SiteShell>
      </Match>
      <Match when={path() === "/crypto"}>
        <SiteShell>
          <Loading
            fallback={
              <p class="route-loading" role="status">
                Opening Crypto…
              </p>
            }
          >
            <CryptoPage />
          </Loading>
        </SiteShell>
      </Match>
      <Match when={path() === "/sudoku"}>
        <SiteShell>
          <Loading
            fallback={
              <p class="route-loading" role="status">
                Opening Sudoku…
              </p>
            }
          >
            <SudokuPage />
          </Loading>
        </SiteShell>
      </Match>
    </Switch>
  );
}
