/* Labyrinttirobotti kirjoitukseen 1.1.2027. Fysiikka, ohjelmakieli ja labyrintit tulevat suoraan Robo-repon koodista.
   Kokoaminen, kun Robo on tämän repon vieressä:
   npx esbuild lahde/robotti.ts --bundle --minify --format=iife --global-name=Robotti --outfile=sivu/robotti.js */
import { PRACTICE } from '../../Robo/src/practice';
import { parse } from '../../Robo/src/program';
import { advance, DT, fresh, start, type World } from '../../Robo/src/world';

const P = PRACTICE.labyrintti, TASK = P.tasks.find((t) => t.id === 'uusi')!, CODE = parse(TASK.solution, P.sensors);
if (!CODE.ok) throw new Error(CODE.message);
const RULES = { check: TASK.check, sideAngle: P.sideAngle, bumpEnds: P.bumpEnds }, SPEED = 8;

function begin(seed: number): World { const w = fresh(TASK.setup(seed)); start(w, RULES, CODE.body); return w; }
const grid = (w: number, h: number) => { let d = ''; for (let x = 10; x < w; x += 10) d += `M${x} 0V${h}`; for (let y = 10; y < h; y += 10) d += `M0 ${y}H${w}`; return d; };
const wheel = (y: number, c: string) => `<rect x="-6" y="${y - 2.2}" width="12" height="4.4" rx="1.4" class="${c}"/>`;
const ROBOT = `<circle r="10.4" fill="#fff" stroke="#1a1d24"/><path d="M0-9.9A9.9 9.9 0 0 1 0 9.9z" fill="#dfe6ec"/>${wheel(-8, 'v')}${wheel(8, 'o')}<rect x="-6.6" y="-3.8" width="8" height="7.6" rx="1" fill="#1a1d24"/><path d="M-5-2h4M-5 0h2.6M-5 2h4" stroke="#8a97a5" stroke-width=".7"/><circle cx="6.2" cy="-2.9" r="1.9" fill="#1a1d24"/><circle cx="6.2" cy="2.9" r="1.9" fill="#1a1d24"/><circle cx="6.8" cy="-3.3" r=".6" fill="#fff"/><circle cx="6.8" cy="2.5" r=".6" fill="#fff"/>`;

export function svg(w: World, floor = true) {
  const { walls, goal } = w.setup, { w: W, h: H } = w.size, g = goal!;
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Labyrintti ylhäältä. Robotin pyörien jäljet kulkevat lähdöstä maaliin.">`
    + (floor ? `<rect width="${W}" height="${H}" class="lattia"/><path d="${grid(W, H)}" class="ruudut"/>` : '')
    + `<circle cx="${g.x}" cy="${g.y}" r="${g.r}" class="maali"/>`
    + walls.map((r) => `<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" class="seina"/>`).join('')
    + `<path class="jalki v" d="${w.trails.left}"/><path class="jalki o" d="${w.trails.right}"/><g class="robo" transform="${place(w)}">${ROBOT}</g></svg>`;
}
const place = ({ pose: p }: World) => `translate(${p.x.toFixed(2)} ${p.y.toFixed(2)}) rotate(${(p.heading * 180 / Math.PI).toFixed(1)})`;
export function finish(seed: number) { const w = begin(seed); while (w.program && w.time < 900) advance(w, RULES); return w; }

export function mount(el: HTMLElement) {
  const arena = el.querySelector<HTMLElement>('.kentta')!, text = el.querySelector<HTMLElement>('p')!, button = el.querySelector('button')!;
  const sec = (t: number) => t.toFixed(1).replace('.', ',') + ' s', still = matchMedia('(prefers-reduced-motion: reduce)');
  let w = finish(Number(el.dataset.seed)), run = 0;
  arena.innerHTML = svg(w); text.textContent = `Maalissa, ${sec(w.time)}`;
  button.onclick = () => {
    const seed = Math.floor(Math.random() * 1e9), me = ++run;
    if (still.matches) { w = finish(seed); arena.innerHTML = svg(w); text.textContent = `Maalissa, ${sec(w.time)}`; return; }
    w = begin(seed); arena.innerHTML = svg(w); text.textContent = 'Robotti etsii reittiä…';
    const [left, right] = arena.querySelectorAll('.jalki'), robot = arena.querySelector('.robo')!; let last = performance.now(), rest = 0;
    const tick = (now: number) => {
      if (me !== run || !el.isConnected) return;
      rest += Math.min(.1, (now - last) / 1000) * SPEED; last = now;
      while (rest >= DT && w.program) { advance(w, RULES); rest -= DT; }
      left.setAttribute('d', w.trails.left); right.setAttribute('d', w.trails.right); robot.setAttribute('transform', place(w));
      if (w.program) requestAnimationFrame(tick); else text.textContent = `Maalissa, ${sec(w.time)}`;
    };
    requestAnimationFrame(tick);
  };
}
