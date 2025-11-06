// src/types.ts
export type SceneConfig = {
  id: string;
  anchor: [number, number]; // normalized [0..1]
  transitionLogRange: number;
  procedural?: boolean;
};
