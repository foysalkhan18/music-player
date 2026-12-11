import { allMusic } from "./music-list.js";
import { elements as el } from "./dom.js";

export let musicIndex = 0;
let playbackMode = "repeat"; // repeat -> repeat_one -> shuffle

export function loadMusic(index) {
  musicIndex = (index + allMusic.length) % allMusic.length;
  const song = allMusic[musicIndex];

  el.musicName.textContent = song.name;
  el.musicArtist.textContent = song.artist;
  el.musicImage.src = `assets/images/${song.image}.jpg`;
  el.musicImage.alt = `${song.name} cover`;
  el.audio.src = `assets/music/${song.audio}.mp3`;

  el.duration.textContent = "0:00";
  el.currentTime.textContent = "0:00";
  el.progressBar.style.width = "0%";
  el.progressArea.setAttribute("aria-valuenow", "0");
  updatePlaylist();
}

export async function playMusic() {
  el.wrapper.classList.add("paused");
  el.playPauseButton.querySelector("span").textContent = "pause";
  el.playPauseButton.setAttribute("aria-label", "Pause");

  try {
    await el.audio.play();
  } catch (error) {
    // A browser can block playback until the user interacts with the page.
    pauseMusic();
    console.error("Audio playback could not start:", error);
  }
}

export function pauseMusic() {
  el.wrapper.classList.remove("paused");
  el.playPauseButton.querySelector("span").textContent = "play_arrow";
  el.playPauseButton.setAttribute("aria-label", "Play");
  el.audio.pause();
}

export function togglePlayPause() {
  if (el.audio.paused) {
    playMusic();
  } else {
    pauseMusic();
  }
}

export function playNext() {
  if (playbackMode === "shuffle" && allMusic.length > 1) {
    let nextIndex = musicIndex;
    while (nextIndex === musicIndex) {
      nextIndex = Math.floor(Math.random() * allMusic.length);
    }
    loadMusic(nextIndex);
  } else {
    loadMusic(musicIndex + 1);
  }

  playMusic();
}

export function playPrevious() {
  loadMusic(musicIndex - 1);
  playMusic();
}

export function changePlaybackMode() {
  const modes = ["repeat", "repeat_one", "shuffle"];
  const titles = {
    repeat: "Playlist looped",
    repeat_one: "Song looped",
    shuffle: "Playback shuffle",
  };

  playbackMode = modes[(modes.indexOf(playbackMode) + 1) % modes.length];
  el.repeatButton.textContent = playbackMode;
  el.repeatButton.title = titles[playbackMode];
  el.repeatButton.setAttribute("aria-label", titles[playbackMode]);
}

export function handleSongEnded() {
  if (playbackMode === "repeat_one") {
    el.audio.currentTime = 0;
    playMusic();
    return;
  }

  playNext();
}

export function updateProgress() {
  const { currentTime, duration } = el.audio;

  if (!Number.isFinite(duration) || duration <= 0) return;

  const percentage = (currentTime / duration) * 100;
  el.progressBar.style.width = `${percentage}%`;
  el.progressArea.setAttribute("aria-valuenow", String(Math.round(percentage)));
  el.currentTime.textContent = formatTime(currentTime);
}

export function updateDuration() {
  if (!Number.isFinite(el.audio.duration)) return;
  el.duration.textContent = formatTime(el.audio.duration);
}

export function seekTo(clientX) {
  const duration = el.audio.duration;
  if (!Number.isFinite(duration) || duration <= 0) return;

  const bounds = el.progressArea.getBoundingClientRect();
  const position = Math.max(0, Math.min(clientX - bounds.left, bounds.width));
  el.audio.currentTime = (position / bounds.width) * duration;
  updateProgress();
}

export function formatTime(time) {
  if (!Number.isFinite(time)) return "0:00";

  const minutes = Math.floor(time / 60);
  const seconds = Math.floor(time % 60).toString().padStart(2, "0");
  return `${minutes}:${seconds}`;
}

export function updatePlaylist() {
  const items = el.playlistItems.querySelectorAll("li");
  items.forEach((item, index) => {
    const isCurrent = index === musicIndex;
    item.classList.toggle("playing", isCurrent);
    item.querySelector(".audio-duration").textContent = isCurrent
      ? "Playing"
      : item.dataset.duration || "0:00";
    if (isCurrent) {
      item.setAttribute("aria-current", "true");
    } else {
      item.removeAttribute("aria-current");
    }
  });
}

export function selectSong(index) {
  loadMusic(index);
  playMusic();
}
