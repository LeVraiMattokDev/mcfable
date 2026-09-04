import { GAME_NAME } from '@rebornmc/core';
import { createDemoScene } from '@rebornmc/render';

function required<T extends Element>(selector: string, type: new () => T): T {
  const element = document.querySelector(selector);
  if (!(element instanceof type)) throw new Error(`élément introuvable : ${selector}`);
  return element;
}

const canvas = required('#game', HTMLCanvasElement);
const title = required('#title', HTMLDivElement);
const fpsLabel = required('#fps', HTMLDivElement);

title.textContent = `${GAME_NAME} · phase 0`;

const scene = createDemoScene(canvas);
scene.start();

setInterval(() => {
  fpsLabel.textContent = `fps: ${scene.fps.toFixed(0)}`;
}, 500);
