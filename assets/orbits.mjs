export const tau = 2 * Math.PI;
export const initialK = 0.95;
export const orbitCount = 160;
export const steps = 360;
export const seed = 0x5a17da;
export const wrap = value => ((value % tau) + tau) % tau;

export function orbits(k, visit) {
  let state = seed;
  function sample() {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 2 ** 32;
  }
  for (let i = 0; i < orbitCount; i++) {
    let x = tau * sample();
    let p = tau * ((i + sample()) / orbitCount - 0.5);
    for (let j = 0; j < steps; j++) {
      p = wrap(p + k * Math.sin(x) + Math.PI) - Math.PI;
      x = wrap(x + p);
      visit(x / tau, 0.5 - p / tau, i % 3);
    }
  }
}
