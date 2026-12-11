

import dsaVideos from "./dsaVideos";
import "./YouTubeGet.css";

export default function YouTubeGet({ questionTitle }) {
  const video = dsaVideos[questionTitle];

  if (!video) return null;

  return (
    <a
      className="youtube-video-btn"
      href={video.url}
      target="_blank"
      rel="noopener noreferrer"
    >
      ▶ Watch Solution
    </a>
  );
}
