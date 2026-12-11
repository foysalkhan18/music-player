import { elements as el } from "./dom.js";
import {
  loadMusic,
  playMusic,
  togglePlayPause,
  playNext,
  playPrevious,
  changePlaybackMode,
  handleSongEnded,
  updateProgress,
  updateDuration,
  seekTo,
} from "./player.js";
import { initializePlaylist } from "./playlist.js";

// Player controls
el.playPauseButton.addEventListener("click", togglePlayPause);
el.nextButton.addEventListener("click", playNext);
el.previousButton.addEventListener("click", playPrevious);
el.repeatButton.addEventListener("click", changePlaybackMode);

// Audio events
el.audio.addEventListener("timeupdate", updateProgress);
el.audio.addEventListener("loadedmetadata", updateDuration);
el.audio.addEventListener("ended", handleSongEnded);

// Pointer events support mouse, touch, and pen with one implementation.
let isSeeking = false;

el.progressArea.addEventListener("pointerdown", (event) => {
  if (event.button !== 0 && event.pointerType === "mouse") return;
  isSeeking = true;
  el.progressArea.setPointerCapture(event.pointerId);
  seekTo(event.clientX);
});

el.progressArea.addEventListener("pointermove", (event) => {
  if (isSeeking) seekTo(event.clientX);
});

function stopSeeking() {
  isSeeking = false;
}

el.progressArea.addEventListener("pointerup", stopSeeking);
el.progressArea.addEventListener("pointercancel", stopSeeking);
el.progressArea.addEventListener("lostpointercapture", stopSeeking);

// Keyboard seeking
el.progressArea.addEventListener("keydown", (event) => {
  if (!Number.isFinite(el.audio.duration)) return;

  const step = 5;
  if (event.key === "ArrowRight") {
    el.audio.currentTime = Math.min(el.audio.duration, el.audio.currentTime + step);
  } else if (event.key === "ArrowLeft") {
    el.audio.currentTime = Math.max(0, el.audio.currentTime - step);
  } else {
    return;
  }

  event.preventDefault();
  updateProgress();
});

// Playlist panel
el.openPlaylistButton.addEventListener("click", () => {
  el.playlist.classList.add("show");
});

el.closePlaylistButton.addEventListener("click", () => {
  el.playlist.classList.remove("show");
});

// Initialize
initializePlaylist();
loadMusic(0);
