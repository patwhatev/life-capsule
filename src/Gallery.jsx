import React, { useCallback, useContext, useEffect, useMemo, useState } from "react";
import FadeImg from "./FadeImg";
import { RoomContext, useIsMobile } from "./room";

const pad = n => String(n).padStart(2, "0");

// a photo is a URL, or { src, caption } once it has a blurb
const toPhoto = p => (typeof p === "string" ? { src: p } : p);

// desktop: each photo hangs alone in a viewport-tall slot, caption under its right edge.
// mobile: one photo at a time, tap right for next / left for previous.
function Gallery({ images: list, label = "" }) {
  const mobile = useIsMobile();
  const images = useMemo(() => list.map(toPhoto), [list]);
  return mobile
    ? <TapViewer images={images} label={label} />
    : <Wall images={images} label={label} />;
}

function Wall({ images, label }) {
  return (
    <div className="wall">
      {images.map(({ src, caption }, i) => (
        <div className="slot" key={i}>
          <figure>
            <FadeImg src={src} alt={caption || `${label} photo ${i + 1}`} />
            {caption && <figcaption>{caption}</figcaption>}
          </figure>
        </div>
      ))}
    </div>
  );
}

function TapViewer({ images, label }) {
  const setRoom = useContext(RoomContext);
  const [idx, setIdx] = useState(0);
  const [shown, setShown] = useState(images[0]);  // the photo on screen, lags idx during the fade
  const [fading, setFading] = useState(false);
  const n = images.length;

  const step = useCallback(d => {
    setIdx(i => Math.max(0, Math.min(n - 1, i + d)));
  }, [n]);

  // a new set starts at its first photo
  useEffect(() => { setIdx(0); setShown(images[0]); }, [images]);

  // cross-fade to the new photo, deepen the room, warm the cache for the next one
  useEffect(() => {
    setRoom(n > 1 ? (idx / (n - 1)) * 120 : 0);
    if (images[idx + 1]) new Image().src = images[idx + 1].src;
    if (images[idx] === shown) return;
    setFading(true);
    const t = setTimeout(() => { setShown(images[idx]); setFading(false); }, 140);
    return () => clearTimeout(t);
  }, [idx, images, n, setRoom, shown]);

  useEffect(() => {
    const onKey = e => {
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [step]);

  return (
    <div className="viewer">
      <div className="view">
        <img
          className={fading ? "is-fading" : ""}
          src={shown.src}
          alt={shown.caption || `${label} photo ${idx + 1} of ${n}`}
        />
        <button className="zone prev" aria-label="Previous photo" onClick={() => step(-1)} />
        <button className="zone next" aria-label="Next photo" onClick={() => step(1)} />
      </div>
      <p className={`cap${fading ? " is-fading" : ""}`}>{shown.caption}</p>
      <div className="foot">
        <span>{pad(idx + 1)} / {pad(n)}</span>
        <span className="ticks" aria-hidden="true">
          {images.map((_, i) => <i key={i} className={i <= idx ? "on" : ""} />)}
        </span>
      </div>
    </div>
  );
}

export default Gallery;
