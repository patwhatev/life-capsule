import React, { useEffect, useState } from "react";
import videosBySet from "./videos.json";

// one video at a time: the video, its title + description, and the next title bottom right
function VideoPlayer({ set }) {
  const videos = videosBySet[set] || [];
  const [idx, setIdx] = useState(0);

  // a new set starts at its first video
  useEffect(() => { setIdx(0); }, [set]);

  if (!videos.length) return null;
  const video = videos[idx];
  const next = videos.length > 1 ? (idx + 1) % videos.length : null;

  return (
    <div className="vplayer">
      <div className="vframe">
        <iframe
          key={video.src}
          src={video.src}
          title={video.title}
          allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen"
          allowFullScreen
        />
      </div>
      <div className="vinfo">
        <div className="vtext">
          <p className="vtitle">{video.title}</p>
          {video.description && <p className="vdesc">{video.description}</p>}
        </div>
        {next !== null && (
          <button className="vnext" onClick={() => setIdx(next)}>
            <span className="vnext-label">{next === 0 ? "Back to first" : "Next"}</span>
            <span className="vnext-title">{videos[next].title} →</span>
          </button>
        )}
      </div>
    </div>
  );
}

export default VideoPlayer;
