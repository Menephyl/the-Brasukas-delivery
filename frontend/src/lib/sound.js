let audio;
let unlocked = false;

function unlockAudio() {
  if (unlocked) return;

  audio = new Audio("/notification.mp3");
  audio.volume = 0.9;

  audio.play().then(() => {
    audio.pause();
    audio.currentTime = 0;
    unlocked = true;
    if (import.meta.env.DEV) {
      console.log("🔊 Audio unlocked");
    }
  }).catch(() => {});
}

document.addEventListener("click", unlockAudio, { once: true });
document.addEventListener("touchstart", unlockAudio, { once: true });

export function playNewOrderSound() {
  if (!audio) {
    audio = new Audio("/notification.mp3");
    audio.volume = 0.9;
  }

  audio.currentTime = 0;
  audio.play().catch(() => {});
}
