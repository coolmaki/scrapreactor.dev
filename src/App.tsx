import { createSignal, lazy, Loading, Match, onSettled, Switch } from 'solid-js';
import type { JSX } from '@solidjs/web';
import HomePage from './pages/HomePage';
import ToolsPage from './pages/ToolsPage';
import type { Navigate } from './shared/navigation';

const FitPage = lazy(() => import('./modules/fit/FitPage'));
const StorageProof = lazy(() => import('./pages/StorageProof'));

function SiteShell(props: { path: string; onNavigate: Navigate; children: JSX.Element }) {
  return (
    <div class="site-shell">
      <a class="skip-link" href="#content">Skip to content</a>
      <header class="site-header">
        <a class="wordmark" href="/" aria-label="scrapreactor.dev" translate="no" onClick={(event) => props.onNavigate(event, '/')}>
          scrapreactor<span>.dev</span>
        </a>
        <nav aria-label="Main navigation" class="main-nav">
          <a href="/" aria-current={props.path === '/' ? 'page' : undefined} onClick={(event) => props.onNavigate(event, '/')}>Home</a>
          <a href="/tools" aria-current={props.path === '/tools' ? 'page' : undefined} onClick={(event) => props.onNavigate(event, '/tools')}>Tools</a>
        </nav>
      </header>
      <main id="content" class="site-main">{props.children}</main>
      <footer class="site-footer">
        <span>Useful things, kept close.</span>
        <a href="/storage-proof" onClick={(event) => props.onNavigate(event, '/storage-proof')}>Storage proof</a>
      </footer>
    </div>
  );
}

export default function App() {
  const [path, setPath] = createSignal(window.location.pathname);
  const [pinned, setPinned] = createSignal(false);
  const [recent, setRecent] = createSignal(window.location.pathname === '/fit');

  onSettled(() => {
    const onPopState = () => {
      const next = window.location.pathname;
      setPath(next);
      if (next === '/fit') setRecent(true);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  });

  const navigate: Navigate = (event, next) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (window.location.pathname !== next) window.history.pushState(null, '', next);
    setPath(next);
    if (next === '/fit') setRecent(true);
    window.scrollTo(0, 0);
  };

  const togglePin = () => setPinned((value) => !value);

  return (
    <Switch fallback={
      <SiteShell path={path()} onNavigate={navigate}>
        <div class="not-found">
          <h1>Nothing at this address.</h1>
          <p>That tool isn't on the bench yet.</p>
          <a href="/tools" onClick={(event) => navigate(event, '/tools')}>Browse tools</a>
        </div>
      </SiteShell>
    }>
      <Match when={path() === '/'}>
        <SiteShell path={path()} onNavigate={navigate}>
          <HomePage onNavigate={navigate} />
        </SiteShell>
      </Match>
      <Match when={path() === '/tools'}>
        <SiteShell path={path()} onNavigate={navigate}>
          <ToolsPage pinned={pinned()} recent={recent()} onPin={togglePin} onNavigate={navigate} />
        </SiteShell>
      </Match>
      <Match when={path() === '/fit'}>
        <SiteShell path={path()} onNavigate={navigate}>
          <Loading fallback={<p class="route-loading" role="status">Opening Fit…</p>}>
            <FitPage />
          </Loading>
        </SiteShell>
      </Match>
      <Match when={path() === '/storage-proof'}>
        <Loading fallback={<p class="route-loading" role="status">Opening storage proof…</p>}>
          <StorageProof onNavigate={navigate} />
        </Loading>
      </Match>
    </Switch>
  );
}
