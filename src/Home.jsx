import React from "react";
import FadeImg from "./FadeImg";
import posts from "./posts.json";

// the first print lands dead-centre on the screen; the text follows in a reading column
function Home() {
  return (
    <div className="home">
      <div className="home-print">
        <FadeImg src={posts.test.photos[0]} loading="eager" fetchPriority="high" />
      </div>
      <div className="hometext">
        <p>{posts.test.text}</p>
      </div>
    </div>
  );
}

export default Home;
