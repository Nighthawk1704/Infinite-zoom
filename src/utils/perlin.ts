export function pseudoNoise1D(x: number) {
  const v = Math.sin(x * 127.1) * 43758.5453123;
  return v - Math.floor(v);
}
