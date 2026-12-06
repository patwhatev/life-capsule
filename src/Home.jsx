import React, { useEffect, useMemo, useRef, useState } from "react";
import FadeImg from "./FadeImg";
import posts from "./posts.json";

// split the story into sentences so it can be told one line at a time
const sentences = text =>
  text.match(/[^.!?]+[.!?]+["')\]]*|[^.!?]+$/g).map(s => s.trim()).filter(Boolean);

// the first print hangs dead-centre on the screen; below it the story is told one
// sentence at a time: the sentence nearest the middle of the screen is lit,
// the rest fall back, and the page's scroll-red makes the room blush as it goes on
function Home() {
  const lines = useMemo(() => sentences(posts.test.text), []);
  const [lit, setLit] = useState(-1);
  const refs = useRef([]);

  useEffect(() => {
    // light whichever sentence sits nearest the middle of the screen
    // (none while the photo still fills the view)
    // only a handful of sentences, so measuring on every scroll is cheap
    const update = () => {
      const mid = window.innerHeight / 2;
      let best = -1, bestDist = window.innerHeight * 0.45;
      refs.current.forEach((el, i) => {
        if (!el) return;
        const r = el.getBoundingClientRect();
        const d = Math.abs(r.top + r.height / 2 - mid);
        if (d < bestDist) { best = i; bestDist = d; }
      });
      setLit(best);
    };
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [lines]);

  return (
    <div className="home">
      <div className="home-print">
        <FadeImg src={posts.test.photos[0]} loading="eager" fetchPriority="high" />
      </div>
      <div className="confession">
        {lines.map((line, i) => (
          <p
            key={i}
            data-i={i}
            ref={el => (refs.current[i] = el)}
            className={i === lit ? "is-lit" : ""}
          >
            {line}
          </p>
        ))}
        <div className="confession-end" aria-hidden="true">+</div>
      </div>
    </div>
  );
}

export default Home;
