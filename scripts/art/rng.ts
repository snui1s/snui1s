/** Park–Miller minimal standard generator, same as the mock's rnd(). Returns [0, 1). */
export function createRng(seed: number): () => number {
  let s = Math.max(1, Math.floor(seed) % 2147483647);
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
