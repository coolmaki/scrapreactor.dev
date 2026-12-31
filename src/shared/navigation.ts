export type SitePath =
  | "/"
  | "/apps"
  | "/account/create"
  | "/account/switch"
  | "/account/settings"
  | "/fit";

export type Navigate = (event: MouseEvent, path: SitePath) => void;
