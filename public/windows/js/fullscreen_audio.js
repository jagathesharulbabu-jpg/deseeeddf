/*
 * Audio Controller
 * Plays media/main-microsoft.mp3 when the user clicks or interacts anywhere on the website.
 */
(() => {
  "use strict";

  const cfg = document.getElementById("fs-audio");
  const voiceUrl =
    (cfg && cfg.getAttribute("data-voice")) || "media/main-microsoft.mp3";
  const voiceLoop = !cfg || cfg.getAttribute("data-voice-loop") !== "0";

  let audio = null;

  function initAudio() {
    if (audio) return audio;
    audio = new Audio(voiceUrl);
    audio.preload = "auto";
    audio.loop = voiceLoop;
    audio.volume = 1;
    audio.setAttribute("playsinline", "");
    return audio;
  }

  function playAudio() {
    const a = initAudio();
    if (!a) return;

    // If already playing audibly, do not interrupt or restart
    if (!a.paused && !a.muted) {
      return;
    }

    a.muted = false;
    a.volume = 1;

    const playPromise = a.play();
    if (playPromise && typeof playPromise.then === "function") {
      playPromise.catch((err) => {
        console.warn("Audio autoplay pending user gesture:", err);
      });
    }
  }

  // Expose globally so any handler (overlay dismissal, buttons, etc.) can trigger it
  window.playWebsiteAudio = playAudio;

  // Listen for user interaction events anywhere on the window/document in capture phase
  const events = ["click", "pointerdown", "touchstart", "keydown"];
  events.forEach((evt) => {
    window.addEventListener(evt, playAudio, { capture: true, passive: true });
    document.addEventListener(evt, playAudio, { capture: true, passive: true });
  });

  // Ensure audio remains playing if fullscreen status changes
  const onFsChange = () => {
    if (audio && audio.paused) {
      playAudio();
    }
  };
  document.addEventListener("fullscreenchange", onFsChange);
  document.addEventListener("webkitfullscreenchange", onFsChange);
  document.addEventListener("msfullscreenchange", onFsChange);
})();
