import { allMusic } from "./music-list.js";
import { elements as el } from "./dom.js";
import { formatTime, selectSong, updatePlaylist } from "./player.js";

function createPlaylist() {
  const fragment = document.createDocumentFragment();

  allMusic.forEach((song, index) => {
    const item = document.createElement("li");
    item.dataset.index = String(index);
    item.tabIndex = 0;
    item.setAttribute("role", "button");
    item.setAttribute("aria-label", `Play ${song.name}`);

    const details = document.createElement("div");
    details.className = "row";

    const title = document.createElement("span");
    title.textContent = song.name;

    const artist = document.createElement("p");
    artist.textContent = song.artist;

    const duration = document.createElement("span");
    duration.className = "audio-duration";
    duration.textContent = "…";
    item.dataset.duration = "0:00";

    details.append(title, artist);
    item.append(details, duration);
    fragment.append(item);

    // Load metadata using a separate audio element without disturbing the player.
    const audio = new Audio(`assets/music/${song.audio}.mp3`);
    audio.preload = "metadata";
    audio.addEventListener("loadedmetadata", () => {
      const formatted = formatTime(audio.duration);
      item.dataset.duration = formatted;
      duration.textContent = formatted;
      updatePlaylist();
    }, { once: true });
    audio.addEventListener("error", () => {
      duration.textContent = "--:--";
    }, { once: true });
  });

  el.playlistItems.replaceChildren(fragment);
  updatePlaylist();
}

function activateItem(item) {
  const index = Number(item.dataset.index);
  if (Number.isInteger(index)) selectSong(index);
}

el.playlistItems.addEventListener("click", (event) => {
  const item = event.target.closest("li[data-index]");
  if (item) activateItem(item);
});

el.playlistItems.addEventListener("keydown", (event) => {
  if (event.key !== "Enter" && event.key !== " ") return;
  const item = event.target.closest("li[data-index]");
  if (!item) return;
  event.preventDefault();
  activateItem(item);
});


// -----


function initializeDragScroll() {
  const list = el.playlistItems;

  let isDown = false;
  let isDragging = false;
  let startY = 0;
  let scrollTop = 0;

  list.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;

    isDown = true;
    isDragging = false;
    startY = e.clientY;
    scrollTop = list.scrollTop;
  });

  document.addEventListener("pointermove", (e) => {
    if (!isDown) return;

    const walk = e.clientY - startY;

    if (Math.abs(walk) > 5) {
      isDragging = true;
    }

    if (isDragging) {
      e.preventDefault();
      list.scrollTop = scrollTop - walk;
    }
  });

  document.addEventListener("pointerup", () => {
    isDown = false;
  });

  list.addEventListener("click", (e) => {
    if (!isDragging) return;

    e.preventDefault();
    e.stopImmediatePropagation();

    isDragging = false;
  }, true);
}


// -----

export function initializePlaylist() {
  createPlaylist();
  initializeDragScroll();
}
