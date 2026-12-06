import { createContext, useEffect, useState } from "react";

// the page background ("room") goes from black toward red: by scroll on desktop,
// by position in a photo set on mobile. Main owns the value; galleries can drive it.
export const RoomContext = createContext(() => {});

export const MOBILE_QUERY = "(max-width: 900px)";

export function useIsMobile() {
  const [mobile, setMobile] = useState(() => window.matchMedia(MOBILE_QUERY).matches);
  useEffect(() => {
    const mq = window.matchMedia(MOBILE_QUERY);
    const onChange = e => setMobile(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return mobile;
}
