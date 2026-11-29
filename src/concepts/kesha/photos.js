// The photographs in ./photos, by file name, and their measured sizes.
const files = import.meta.glob('./photos/*.{jpg,webp}', { eager: true, query: '?url', import: 'default' });
export const URLS = Object.fromEntries(Object.entries(files).map(([path, url]) => [path.replace('./photos/', '').replace(/\.[a-z]+$/, ''), url]));
export const MEASURED = Object.values(import.meta.glob('./photos/sizes.json', { eager: true, import: 'default' }))[0] ?? {};

export const photoUrl = (name) => URLS[name] ?? null;
