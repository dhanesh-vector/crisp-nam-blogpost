/**
 * Main diagrams module - imports and initializes all visualizations
 */

import { initCarousel } from './carousel';
import { initNeuralNetwork } from './neural-network';
import { initArchitectureDiagram } from './architecture';
import { initCustomTOC } from './toc';
import { initNamStructure } from './nam-architecture';

// Initialize all visualizations
export function initVisualizations() {
  try { initCarousel(); } catch (e) { console.error(e); }
  try { initNeuralNetwork(); } catch (e) { console.error(e); }
  try { initCustomTOC(); } catch (e) { console.error(e); }
  try { initArchitectureDiagram('arch-diagram'); } catch (e) { console.error(e); }
  try { initNamStructure('nam-structure-diagram'); } catch (e) { console.error(e); }
}
