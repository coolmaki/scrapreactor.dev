import { createSignal, Show } from "solid-js";
import type { Navigate } from "@/shared/navigation";
import { isValidUsername } from "@/shared/account";

/**
 * Filter raw input to only [a-z0-9-], no consecutive dashes, no leading dash.
 */
function filterUsername(raw: string): string {
  let out = raw.toLocaleLowerCase().replace(/[^a-z0-9-]/g, "");
  out = out.replace(/--+/g, "-");
  out = out.replace(/^-/, "");
  return out;
}

export default function AccountCreate(props: {
  onNavigate: Navigate;
  onCreateAccount: (name: string) => void;
}) {
  const [name, setName] = createSignal("");
  const valid = () => isValidUsername(name());

  const handleCreate = () => {
    const trimmed = name().trim();
    if (!isValidUsername(trimmed)) return;
    props.onCreateAccount(trimmed);
  };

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
      <h1>Create Account</h1>
      <p class="account-sub">Choose a username to get started.</p>
      <div class="account-form">
        <input
          id="create-username"
          type="text"
          autocomplete="off"
          placeholder="your-name"
          value={name()}
          onInput={(e) => {
            const next = filterUsername(e.currentTarget.value);
            e.currentTarget.value = next;
            setName(next);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" && valid()) handleCreate();
            if (e.key === "-") {
              const input = e.currentTarget as HTMLInputElement;
              const pos = input.selectionStart ?? 0;
              if (pos === 0 || input.value[pos - 1] === "-") {
                e.preventDefault();
              }
            }
          }}
        />
        <button type="button" class="account-submit" disabled={!valid()} onClick={handleCreate}>
          Create
        </button>
      </div>
      <Show when={name() && !valid()}>
        <p class="account-hint">
          Lowercase letters, numbers, and single dashes. At least 2 characters. Can't start or end
          with a dash.
        </p>
      </Show>
    </div>
  );
}
