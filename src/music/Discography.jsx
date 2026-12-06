import React, { useRef, useState } from "react";
import { MOBILE_QUERY } from "../room";
import albumsByArtist from "./albums.json";

// Bandcamp cover sizes: _7 is 160px, _16 is 700px
const art = (id, size) => (id ? `https://f4.bcbits.com/img/a${id}_${size}.jpg` : null);

const time = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

// Bandcamp's slimmest player, recoloured to the site: no artwork, no tracklist, transparent
const playerSrc = (albumId, trackId) =>
  `https://bandcamp.com/EmbeddedPlayer/album=${albumId}/size=small/bgcol=000000/linkcol=ffffff/artwork=none/transparent=true/` +
  (trackId ? `track=${trackId}/` : "");

// albums listed like the main nav; the open album's tracks nest under it like a subnav
function Discography({ artist }) {
  const albums = albumsByArtist[artist] || [];
  const [openId, setOpenId] = useState(albums[0] && albums[0].id);
  const [trackId, setTrackId] = useState(null);
  const open = albums.find(a => a.id === openId);
  const player = useRef(null);

  if (!albums.length) return null;

  const pickAlbum = id => { setOpenId(id); setTrackId(null); };

  // on a phone the strip sits above a long tracklist; bring it back into view to press play
  const pickTrack = id => {
    setTrackId(id);
    if (window.matchMedia(MOBILE_QUERY).matches && player.current) {
      player.current.scrollIntoView({ block: "center", behavior: "smooth" });
    }
  };

  return (
    <div className="disco">
      {open && (
        <div className="disco-now">
          {open.art && <img className="disco-cover" src={art(open.art, 16)} alt={`${open.title} cover`} />}
          <p className="disco-title">{open.title}</p>
          <p className="disco-meta">{open.artist}{open.year ? ` · ${open.year}` : ""}</p>
          <iframe
            key={`${open.id}-${trackId}`}
            ref={player}
            className="disco-player"
            title={`${open.title} player`}
            src={playerSrc(open.id, trackId)}
            seamless
          />
          <p className="disco-hint">
            {trackId ? "Press play to start from this song" : "Press play to hear the whole album"} ·{" "}
            <a href={open.url} target="_blank" rel="noreferrer">Bandcamp ↗</a>
          </p>
        </div>
      )}

      <ul className="disco-list">
        {albums.map(a => (
          <li key={a.id}>
            <button
              className={`disco-album${a.id === openId ? " active" : ""}`}
              aria-expanded={a.id === openId}
              onClick={() => pickAlbum(a.id)}
            >
              {a.title}
              {a.year && <span className="disco-year">{a.year}</span>}
            </button>
            {a.id === openId && (
              <ol className="disco-tracks">
                {a.tracks.map(t => (
                  <li key={t.id}>
                    <button
                      className={`disco-track${t.id === trackId ? " active" : ""}`}
                      onClick={() => pickTrack(t.id)}
                    >
                      <span>{t.title}</span>
                      <span className="disco-time">{time(t.duration)}</span>
                    </button>
                  </li>
                ))}
              </ol>
            )}
            {a.id === openId && a.video && (
              <div className="disco-video">
                <iframe
                  src={a.video}
                  title={`${a.title} video`}
                  allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                  allowFullScreen
                />
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default Discography;
