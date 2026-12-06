import React, { useState } from "react";

// lazy image that stays invisible until fully downloaded + decoded, then fades in,
// so progressive JPEGs never paint half-filled
function FadeImg({ className = "", ...props }) {
  const [loaded, setLoaded] = useState(false);

  const reveal = e => {
    const img = e.currentTarget;
    const show = () => setLoaded(true);
    // the bytes are all here once onLoad fires; decode() just avoids a paint hitch.
    // If decode never settles (some browsers stall it for offscreen images), show anyway.
    const fallback = setTimeout(show, 800);
    const decoded = img.decode ? img.decode().catch(() => {}) : Promise.resolve();
    decoded.then(() => { clearTimeout(fallback); show(); });
  };

  return (
    <img
      alt=""
      loading="lazy"
      decoding="async"
      {...props}
      className={`fade-img${loaded ? " is-loaded" : ""} ${className}`.trim()}
      onLoad={reveal}
    />
  );
}

export default FadeImg;
