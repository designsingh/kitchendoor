// Shard key for the venue directory. Used by scripts/build-directory.mjs (writes shards), functions (reads them)
// and the client (loads a shard to start a review). Plain JS so all three can import it.
export function shardOf(id) {
  let h = 0x811c9dc5;
  for (let i = 0; i < id.length; i++) {
    h ^= id.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return (h % 256).toString(16).padStart(2, '0');
}
