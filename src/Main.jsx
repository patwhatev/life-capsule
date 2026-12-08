import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  Routes,
  Route,
  NavLink,
  HashRouter,
  useLocation
} from "react-router-dom";
import Home from "./Home";
import Music from "./music/Music";
import Photographs from "./photos/Photographs";
import Video from "./video/Video";
import Writing from "./writing/Writing";
import BonerPills from "./bonerpills/BonerPills";
import MobileNav from "./MobileNav";
import SECTIONS from "./sections";
import { RoomContext, MOBILE_QUERY } from "./room";

const SCROLL_RED = 0.06;
// past this much red, red subnav text stops reading against the room and turns white
const RED_TEXT_LIMIT = 60;

function Site() {
  const [red, setRed] = useState(0);
  const location = useLocation();
  const top = useRef(null);

  // mobile viewer + menu fill whatever height the header leaves
  useLayoutEffect(() => {
    const el = top.current;
    const ro = new ResizeObserver(() => {
      document.documentElement.style.setProperty("--top-h", `${el.offsetHeight}px`);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // photographs hang in a room that stays black: no scroll red, no viewer red
  const still = location.pathname.startsWith("/photos");
  const stillRef = useRef(still);
  stillRef.current = still;
  const setRoom = useCallback(v => setRed(stillRef.current ? 0 : Math.min(255, Math.max(0, v))), []);

  useEffect(() => {
    const onScroll = () => setRoom(window.scrollY * SCROLL_RED);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [setRoom]);

  // each page starts at the top, in a black room
  useEffect(() => { window.scrollTo({ top: 0, behavior: "instant" }); setRoom(0); }, [location.pathname, setRoom]);

  // on a phone at home there is no visible menu: the name itself is the way in
  const openSectionsFromHome = e => {
    if (location.pathname !== "/" || !window.matchMedia(MOBILE_QUERY).matches) return;
    e.preventDefault();
    window.dispatchEvent(new Event("open-sections"));
  };

  return (
    <RoomContext.Provider value={setRoom}>
      <div className={`nav${red > RED_TEXT_LIMIT ? " is-red" : ""}`} style={{ background: `rgb(${red}, 0, 0)`, "--r": red }}>
        <div className="top" ref={top}>
          <h1><a href="/#" onClick={openSectionsFromHome}>patrickroberteverman</a></h1>
          <MobileNav />
        </div>
        <ul className="header">
          {SECTIONS.map(({ name, path }) => (
            <li key={path}><NavLink to={`/${path}`}>{name}</NavLink></li>
          ))}
        </ul>
        <div className="content">
          <Routes>
            <Route path="/" element={<Home/>}/>
            <Route path="/music/*" element={<Music/>}/>
            <Route path="/photos/*" element={<Photographs/>}/>
            <Route path="/video/*" element={<Video/>}/>
            <Route path="/writing/*" element={<Writing/>}/>
            <Route path="/boner-pills" element={<BonerPills/>}/>
          </Routes>
        </div>
      </div>
    </RoomContext.Provider>
  );
}

function Main() {
  return (
    <HashRouter>
      <Site />
    </HashRouter>
  );
}

export default Main;
