// Builds src/music/albums.json from Bandcamp album IDs.
//
//   node scripts/fetch-albums.mjs            refresh metadata for every album already listed
//   node scripts/fetch-albums.mjs --seed     first run: read IDs out of the old embed iframes in src/music/*.jsx
//
// To add an album later: append { "id": <bandcamp album id> } under the artist in albums.json
// and run the script again. The album id is the number in any Bandcamp embed code (album=123...).
// Extra fields you add by hand, like "video": "<youtube embed url>", are kept on refresh.

import { readFileSync, writeFileSync, readdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import { execFileSync } from "node:child_process";

const OUT = "src/music/albums.json";
const MUSIC_DIR = "src/music";

function seedFromEmbeds() {
  const seed = {};
  for (const f of readdirSync(MUSIC_DIR).filter(f => f.endsWith(".jsx"))) {
    const ids = [...readFileSync(join(MUSIC_DIR, f), "utf8").matchAll(/EmbeddedPlayer\/album=(\d+)/g)].map(m => +m[1]);
    if (ids.length) seed[f.replace(/\.jsx$/, "").toLowerCase()] = ids.map(id => ({ id }));
  }
  return seed;
}

const decode = s => s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");

async function fetchAlbum(id) {
  // Node's fetch gets a bot-check page from Bandcamp; curl gets the real embed page
  const html = execFileSync("curl", ["-sL", "--fail", "-A", "Mozilla/5.0", `https://bandcamp.com/EmbeddedPlayer/album=${id}/size=large/`], {
    encoding: "utf8",
    maxBuffer: 8e6,
  });
  const m = html.match(/data-player-data="([^"]*)"/);
  if (!m) throw new Error(`album ${id}: no player data`);
  const d = JSON.parse(decode(m[1]));
  return {
    id,
    title: d.album_title,
    artist: d.artist,
    url: d.linkback,
    art: d.album_art_id,
    year: d.publish_date ? new Date(d.publish_date).getUTCFullYear() : null,
    tracks: d.tracks.map(t => ({ id: t.id, title: t.title, duration: Math.round(t.duration) })),
  };
}

const seed = process.argv.includes("--seed") || !existsSync(OUT)
  ? seedFromEmbeds()
  : JSON.parse(readFileSync(OUT, "utf8"));

const out = {};
for (const [artist, albums] of Object.entries(seed)) {
  out[artist] = [];
  for (const album of albums) {
    try {
      // keep hand-added fields (e.g. "video") and refresh the rest from Bandcamp
      out[artist].push({ ...album, ...(await fetchAlbum(album.id)) });
      process.stdout.write(".");
    } catch (e) {
      console.error(`\n${artist}: ${e.message}`);
    }
    await new Promise(r => setTimeout(r, 300)); // be gentle
  }
}
writeFileSync(OUT, JSON.stringify(out, null, 2) + "\n");
console.log(`\nwrote ${OUT}: ${Object.values(out).flat().length} albums`);
