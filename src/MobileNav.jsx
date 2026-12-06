import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import SECTIONS from "./sections";

// mobile only (hidden by CSS on desktop): a breadcrumb "Section / set".
// Tapping the section lists only sections; tapping the set lists only that section's sets.
function MobileNav() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [, seg1, seg2] = pathname.split("/");
  const current = SECTIONS.find(s => s.path === seg1);
  const currentSub = current && current.subs.find(s => s.id.toLowerCase() === (seg2 || "").toLowerCase());

  // menu: null (closed), "cat" or "sub"; pending: the section whose sets are listed
  const [menu, setMenu] = useState(null);
  const [pending, setPending] = useState(current);
  const subBtn = useRef(null);
  const [subLeft, setSubLeft] = useState(0);

  useEffect(() => { setMenu(null); }, [pathname]);

  useEffect(() => {
    if (!menu) return;
    const onKey = e => e.key === "Escape" && setMenu(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menu]);

  // home shows no breadcrumb; tapping the name (in Main) opens the section list
  useEffect(() => {
    const open = () => { setPending(current); setMenu(m => (m === "cat" ? null : "cat")); };
    window.addEventListener("open-sections", open);
    return () => window.removeEventListener("open-sections", open);
  }, [current]);

  const toggle = which => {
    setPending(current);
    setMenu(m => (m === which ? null : which));
  };

  const pickSection = s => {
    if (s.subs.length) { setPending(s); setMenu("sub"); }
    else navigate(`/${s.path}`);
  };

  // the set list lines up under the set name in the breadcrumb
  useLayoutEffect(() => {
    if (menu === "sub" && subBtn.current) setSubLeft(subBtn.current.offsetLeft);
  }, [menu, pending]);

  const shown = menu ? pending : current;
  const shownSub = shown === current ? currentSub : null;

  return (
    <nav className="crumbs" aria-label="Sections">
      <div className="crumb">
        {shown && (
          <button aria-expanded={menu === "cat"} onClick={() => toggle("cat")}>
            {shown.name}
          </button>
        )}
        {shown && shown.subs.length > 0 && (
          <>
            <span className="sep">/</span>
            <button ref={subBtn} className="s" aria-expanded={menu === "sub"} onClick={() => toggle("sub")}>
              {shownSub ? shownSub.name : "Select"}
            </button>
          </>
        )}
        {shown && <span className="car" aria-hidden="true">&#9662;</span>}
      </div>

      {menu && (
        <>
          <div className="crumb-backdrop" onClick={() => setMenu(null)} />
          <div className={`crumb-panel is-${menu}`}>
            {menu === "cat" ? (
              <ul>
                {SECTIONS.map(s => (
                  <li key={s.path}>
                    <button className={s === current ? "active" : ""} onClick={() => pickSection(s)}>{s.name}</button>
                  </li>
                ))}
              </ul>
            ) : (
              <ul className="subs" style={{ paddingLeft: subLeft }}>
                {pending.subs.map(s => (
                  <li key={s.id}>
                    <button
                      className={s === currentSub ? "active" : ""}
                      onClick={() => navigate(`/${pending.path}/${s.id}`)}
                    >{s.name}</button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}
    </nav>
  );
}

export default MobileNav;
