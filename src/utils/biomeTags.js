export function biomeName(id) {
  return id.split(":").at(-1).replace(/[_/]/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export function resolveBiomeTag(raw, tags) {
  const name = raw.trim().toLowerCase().replace(/\s+/g, "_");
  const root = name.startsWith("#") ? (name.includes(":") ? name : `#minecraft:${name.slice(1)}`)
    : [`#cobblemon:${name}`, `#cobblemon:is_${name}`, `#minecraft:${name}`, `#minecraft:is_${name}`]
      .find((key) => Object.hasOwn(tags, key)) ?? `#cobblemon:${name}`;
  const biomes = new Set();
  const included = new Set();
  const unresolved = new Set();
  const active = new Set();
  const visited = new Set();
  function visit(key) {
    if (active.has(key) || !Object.hasOwn(tags, key)) {
      unresolved.add(key);
      return;
    }
    if (visited.has(key)) return;
    visited.add(key);
    active.add(key);
    for (const entry of tags[key]) {
      const id = typeof entry === "string" ? entry : entry.id;
      const normalized = id.includes(":") ? id : id.startsWith("#") ? `#minecraft:${id.slice(1)}` : `minecraft:${id}`;
      if (normalized.startsWith("#")) {
        if (normalized !== root) included.add(normalized);
        visit(normalized);
      } else {
        biomes.add(normalized);
      }
    }
    active.delete(key);
  }
  visit(root);
  return { biomes: [...biomes].sort(), included: [...included].sort(), unresolved: [...unresolved].sort() };
}
