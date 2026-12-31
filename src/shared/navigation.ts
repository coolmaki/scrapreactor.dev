export type SitePath = "/" | "/tools" | "/fit" | "/storage-proof";

export type Navigate = (event: MouseEvent, path: SitePath) => void;
