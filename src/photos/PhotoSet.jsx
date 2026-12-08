import React from "react";
import Gallery from "../Gallery";
import sets from "./sets.json";

// a year (or tv) whose photos live in sets.json; an entry can be a URL or { "src", "caption" }
function PhotoSet({ id, label }) {
  return <Gallery images={sets[id] || []} label={label || id} />;
}

export default PhotoSet;
