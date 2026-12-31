import { For, Show } from "solid-js";
import type { Navigate } from "@/shared/navigation";
import { getKnownAccounts, getLastAccount } from "@/shared/account";

export default function AccountSwitch(props: {
  onNavigate: Navigate;
  onSwitchAccount: (name: string) => void;
}) {
  const known = getKnownAccounts();
  const last = getLastAccount();

  return (
    <div class="account-page">
      <a
        class="back-link"
        href="/"
        onClick={(e) => {
          e.preventDefault();
          window.history.back();
        }}
      >
        ← Back
      </a>
      <h1>Switch Account</h1>
      <p class="account-sub">Select an account or create a new one.</p>
      <ul class="account-list" role="listbox" aria-label="Known accounts">
        <For each={known}>
          {(name) => (
            <li
              class={["account-item", { current: last === name }]}
              role="option"
              aria-selected={last === name ? "true" : "false"}
              tabindex="0"
              onClick={() => {
                if (last !== name) props.onSwitchAccount(name);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" && last !== name) props.onSwitchAccount(name);
              }}
            >
              <span class="account-name">{name}</span>
              <Show when={last === name}>
                <span class="account-current-label">current</span>
              </Show>
            </li>
          )}
        </For>
      </ul>
      <a
        class="create-link"
        href="/account/create"
        onClick={(e) => props.onNavigate(e, "/account/create")}
      >
        Create new account
      </a>
    </div>
  );
}
