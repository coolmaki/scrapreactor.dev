export type SitePath =
  | "/"
  | "/apps"
  | "/account/create"
  | "/account/switch"
  | "/account/settings"
  | "/forge"
  | "/fission"
  | "/crypto"
  | "/sudoku";

export type Navigate = (event: MouseEvent, path: SitePath) => void;
