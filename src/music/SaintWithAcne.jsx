import React from "react";
import Discography from "./Discography";

function SaintWithAcne() {
  return (
    <>
      <div className="gallery" id="swa-page">
        <h4>TRAVIS</h4>
        <iframe
          title="TRAVIS"
          width="430"
          height="249"
          src="https://www.youtube.com/embed/ENc0jTpZye0?controls=0"
          allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
      <Discography artist="saintwithacne" />
    </>
  );
}

export default SaintWithAcne;
