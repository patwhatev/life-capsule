import React from "react";
import FadeImg from "./FadeImg";
import posts from "./posts.json";

// the first print hangs exactly like a gallery photo (see .wall in index.css),
// centred in the first screen; the text follows in a reading column
function Home() {
  return (
    <div className="home">
      <div className="wall">
        <div className="slot">
          <figure>
            <FadeImg src={posts.test.photos[0]} loading="eager" fetchPriority="high" />
          </figure>
        </div>
      </div>
      <div className="hometext">
        <p>{posts.test.text}</p>
      </div>
    </div>
  );
}

export default Home;
