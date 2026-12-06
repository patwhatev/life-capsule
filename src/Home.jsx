import React, { useCallback, useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
import FadeImg from "./FadeImg";
import posts from "./posts.json";
import { RoomContext, useIsMobile } from "./room";

const PHOTO = posts.test.photos[0];
const TEXT = posts.test.text;

function Home() {
  return useIsMobile() ? <MobileHome /> : <DesktopHome />;
}

// desktop: the print lands dead-centre on the screen, the text follows in a reading column
function DesktopHome() {
  return (
    <div className="home">
      <div className="home-print">
        <FadeImg src={PHOTO} loading="eager" fetchPriority="high" />
      </div>
      <div className="hometext">
        <p>{TEXT}</p>
      </div>
    </div>
  );
}

// ---------- mobile: the loop ----------
// One lap = the photo (dead-centre on the screen), the text, a row of crosses. It repeats
// forever in both directions. The first few laps are exact copies. After that, little
// things start to drift: a word, a mirrored print, a cross that isn't a cross. Every
// visit is seeded differently, so no two runs drift the same way. A lap that has gone
// far enough may carry the clue: a line that sends you up to the name, which opens
// the menu (see Main). Nothing is announced and nothing is large.

const COPIES = 12;   // laps kept in the page at once; the window slides as you go
const MID = 5;       // landing lap sits here so you can scroll up from the start too
const SLACK = 96;    // spare height per lap, so a changed word never shifts the loop

// a small seeded random number per (visit, lap, what)
const VISIT = Math.floor(Math.random() * 1e9);
function rand(lap, salt) {
  let h = (VISIT ^ Math.imul(lap + 7919, 2654435761) ^ Math.imul(salt + 1, 40503)) >>> 0;
  h = Math.imul(h ^ (h >>> 16), 2246822507) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 3266489909) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

// words that slip; each is tried on its own roll
const SLIPS = [
  ["where my grandma died", "where my grandma dies"],
  ["over and over.", "over and over and over."],
  ["no one else was in the dream", "no one else was in the dream yet"],
  ["there was no one here", "there was still no one here"],
  ["instant photographs on the ground", "instant photographs of me on the ground"],
  ["a shitty wagon", "the shitty wagon"],
  ["walked across the wood floor", "walked across the wood floor again"],
  ["and had a sense of urgency", "and had a sense of urgency, again"],
];
// the clue: it doesn't say "click the nav", it points up at the name
const CLUE = ["only to have their picture taken?", "only to look up and read their own name?"];

function lapOf(n) {
  const a = Math.abs(n);
  if (a < 3) return { text: TEXT, crosses: "+ + + + + + +" };
  const drift = Math.min(1, (a - 2) / 10); // laps further out drift a little more often
  let text = TEXT;
  SLIPS.forEach(([from, to], i) => { if (rand(n, i) < 0.05 * drift) text = text.replace(from, to); });
  if (rand(n, 20) < 0.05 * drift) text = text.replace(" the ", " the the ");
  const clue = n >= 7 && (n === 7 || rand(n, 30) < 0.2);
  if (clue) text = text.replace(CLUE[0], CLUE[1]);

  let marks = Array(7).fill("+");
  const count = rand(n, 40);
  if (count < 0.1 * drift) marks.pop();
  else if (count > 1 - 0.08 * drift) marks.push("+");
  if (rand(n, 41) < 0.08 * drift) marks[Math.floor(rand(n, 42) * marks.length)] = "†";
  if (n >= 9 && rand(n, 43) < 0.25) marks[Math.floor(marks.length / 2)] = "↑";

  return {
    text,
    clue,
    crosses: marks.join(" "),
    mirror: rand(n, 50) < 0.18 * drift,
    gone: a >= 5 && rand(n, 51) < 0.06,                 // the print is just not there
    dim: rand(n, 52) < 0.15 * drift,                     // a shade darker
    nudge: rand(n, 53) < 0.1 * drift ? (rand(n, 54) < 0.5 ? -6 : 6) : 0, // a few px off centre
    left: rand(n, 55) < 0.06 * drift,                    // set left instead of centred
  };
}

function MobileHome() {
  const setRoom = useContext(RoomContext);
  const drum = useRef(null);
  const probe = useRef(null);
  const [base, setBase] = useState(-MID); // copy i shows lap base + i; lap 0 is the landing
  const [lapH, setLapH] = useState(0);
  const shift = useRef(0);                // scroll correction owed after a slide
  const seen = useRef(0);                 // furthest distance scrolled, for the lock
  const called = useRef(new Set());
  const idle = useRef(0);

  // measure one plain lap (photo slot + text + crosses) and fix every lap to that plus slack
  useLayoutEffect(() => {
    const el = probe.current;
    if (!el) return;
    const measure = () => setLapH(h => {
      const next = el.offsetHeight + SLACK;
      if (h && drum.current) drum.current.scrollTop *= next / h; // keep your place on resize
      return next;
    });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    if (document.fonts) document.fonts.ready.then(measure);
    return () => ro.disconnect();
  }, []);

  // land on lap 0
  useLayoutEffect(() => {
    if (lapH && drum.current && !seen.current) drum.current.scrollTop = MID * lapH;
  }, [lapH]);

  // after a slide, move the scroll by the same amount so nothing on screen changes
  useLayoutEffect(() => {
    if (shift.current && drum.current) {
      drum.current.scrollTop += shift.current;
      shift.current = 0;
    }
  }, [base]);

  const slide = useCallback(() => {
    const el = drum.current;
    if (!el || !lapH) return;
    const i = Math.floor(el.scrollTop / lapH);
    let k = 0;
    if (i < 3) k = i - MID;
    else if (i > COPIES - 4) k = i - MID;
    if (!k) return;
    shift.current = -k * lapH;
    setBase(b => b + k);
  }, [lapH]);

  const onScroll = useCallback(() => {
    const el = drum.current;
    if (!el || !lapH) return;
    const st = el.scrollTop;

    // the lock: the edges darken as you leave the landing and never come back
    seen.current = Math.max(seen.current, Math.abs(st + base * lapH)); // distance from lap 0
    const m = Math.min(1, seen.current / (window.innerHeight * 0.6));
    el.style.setProperty("--m", m);

    // the room warms and cools once per lap
    const phase = ((st % lapH) + lapH) % lapH / lapH;
    setRoom(m * 45 * (1 - Math.cos(phase * Math.PI * 2)) / 2);

    // on a far enough clue lap, the name answers once: a faint dip, nothing more
    const lap = base + Math.floor((st + el.clientHeight / 2) / lapH);
    if (lap >= 11 && lapOf(lap).clue && !called.current.has(lap)) {
      called.current.add(lap);
      const root = document.documentElement;
      root.classList.add("name-calls");
      setTimeout(() => root.classList.remove("name-calls"), 1800);
    }

    clearTimeout(idle.current);
    const i = Math.floor(st / lapH);
    if (i < 2 || i > COPIES - 3) slide();
    else idle.current = setTimeout(slide, 140);
  }, [base, lapH, setRoom, slide]);

  useEffect(() => () => {
    clearTimeout(idle.current);
    setRoom(0);
    document.documentElement.classList.remove("name-calls");
  }, [setRoom]);

  return (
    <div className="mhome">
      <div className="drum" ref={drum} onScroll={onScroll}>
        {/* invisible plain lap, only for measuring */}
        <div className="lap lap-probe" aria-hidden="true">
          <div ref={probe}><Lap lap={lapOf(0)} /></div>
        </div>
        {lapH > 0 && Array.from({ length: COPIES }, (_, i) => {
          const n = base + i;
          return (
            <div className="lap" key={n} style={{ height: lapH }} aria-hidden={n !== 0}>
              <Lap lap={lapOf(n)} eager={n === 0} />
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Lap({ lap, eager }) {
  return (
    <>
      <div className="lap-print">
        {!lap.gone && (
          <img
            src={PHOTO}
            alt=""
            loading={eager ? "eager" : "lazy"}
            style={{
              transform: `${lap.mirror ? "scaleX(-1) " : ""}translateX(${lap.nudge || 0}px)`,
              filter: lap.dim ? "brightness(.82)" : undefined,
            }}
          />
        )}
      </div>
      <p className={lap.left ? "is-left" : undefined}>{lap.text}</p>
      <div className="writing-break" aria-hidden="true">{lap.crosses}</div>
    </>
  );
}

export default Home;
