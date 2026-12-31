const LAST_KEY = "lastAccount";
const KNOWN_KEY = "knownAccounts";

export function getLastAccount(): string | null {
  return localStorage.getItem(LAST_KEY);
}

export function setLastAccount(username: string): void {
  localStorage.setItem(LAST_KEY, username);
}

export function getKnownAccounts(): string[] {
  try {
    const raw = localStorage.getItem(KNOWN_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function addKnownAccount(username: string): void {
  const accounts = getKnownAccounts();
  if (!accounts.includes(username)) {
    accounts.push(username);
    localStorage.setItem(KNOWN_KEY, JSON.stringify(accounts));
  }
}

/**
 * kebab-case: lowercase alphanumeric + dashes, one dash max consecutively,
 * can't start/end with dash. Minimum 2 characters.
 */
export function isValidUsername(name: string): boolean {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(name) && name.length >= 2;
}
