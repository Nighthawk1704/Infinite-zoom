// src/scenes.ts
import { SceneConfig } from './types';

/**
 * Space Journey scenes:
 * 0: starfield (far)
 * 1: star (zoom into a star/sun)
 * 2: nebula (gas cloud)
 * 3: spiral galaxy (wide)
 * 4: planet (surface close-up)
 * 5: atom (micro-zoom / dust -> molecules)
 */
export const scenes: SceneConfig[] = [
  { id: 'starfield', anchor: [0.5, 0.5], transitionLogRange: 1.0, procedural: true },
  { id: 'star',      anchor: [0.5, 0.45], transitionLogRange: 1.0, procedural: true },
  { id: 'nebula',    anchor: [0.5, 0.5], transitionLogRange: 1.1, procedural: true },
  { id: 'galaxy',    anchor: [0.5, 0.5], transitionLogRange: 1.3, procedural: true },
  { id: 'planet',    anchor: [0.5, 0.52], transitionLogRange: 1.1, procedural: true },
  { id: 'atom',      anchor: [0.5, 0.5], transitionLogRange: 1.0, procedural: true }
];
