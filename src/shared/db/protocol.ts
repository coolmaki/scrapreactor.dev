export type ProofVfs = 'opfs-sahpool' | 'opfs';

export type ProofCommand =
  | { type: 'open'; vfs: ProofVfs }
  | { type: 'read' | 'close' | 'export' }
  | { type: 'save'; text: string }
  | { type: 'import'; bytes: Uint8Array };

export type ProofRequest = ProofCommand & { id: number };

export type ProofResponse = {
  id: number;
  result?: string | Uint8Array;
  error?: string;
};
