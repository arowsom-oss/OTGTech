// fold.js
// The "Two Simple Folds" section on the home page: scrolling folds the PortaFold.
//
// How it works:
//   1. images/fold/ holds 48 still pictures of the fold, 00.webp to 47.webp, like a flip book.
//   2. The section is much taller than the screen, and its contents are "sticky" (see style.css),
//      so they stay put while you scroll through that height.
//   3. How far you have scrolled through the section (0 to 1) picks which picture to draw.
//
// If JavaScript is off, or the visitor's device asks for less motion, none of this runs and
// the section is a normal one with a single picture.

const FOLD_FRAMES = 48;                      // how many pictures there are
const FOLD_STEP_STARTS = [0, 3, 21, 39];     // the picture where each written step begins

const foldSection = document.getElementById("fold");
const foldCanvas = document.getElementById("fold-canvas");
const foldStill = document.getElementById("fold-still");
const foldSteps = document.querySelectorAll("#fold-steps li");
const foldImages = [];
let foldShown = -1;                          // the picture on screen now, so we only redraw when it changes

// "7" -> "images/fold/07.webp"
function foldFile(number) {
  return "images/fold/" + String(number).padStart(2, "0") + ".webp";
}

// How far through the section we have scrolled: 0 at the top, 1 at the end
function foldProgress() {
  const box = foldSection.getBoundingClientRect();
  const distance = box.height - window.innerHeight;
  return Math.min(1, Math.max(0, -box.top / distance));
}

// Draw the picture that matches the scroll position, and highlight the matching step
function drawFold() {
  // The first and last bit of scrolling hold still, so you can see it open and closed
  const eased = Math.min(1, Math.max(0, (foldProgress() - 0.06) / 0.84));
  const wanted = Math.round(eased * (FOLD_FRAMES - 1));
  const image = foldImages[wanted];

  if (wanted === foldShown || !image || !image.complete || image.naturalWidth === 0) {
    return;                                  // nothing new to show, or it's still loading
  }
  foldShown = wanted;
  foldCanvas.getContext("2d").drawImage(image, 0, 0, foldCanvas.width, foldCanvas.height);
  foldCanvas.hidden = false;
  foldStill.style.visibility = "hidden";     // the canvas takes over from the still picture

  foldSteps.forEach(function (step, i) {
    const start = FOLD_STEP_STARTS[i];
    const end = i + 1 < FOLD_STEP_STARTS.length ? FOLD_STEP_STARTS[i + 1] : FOLD_FRAMES;
    step.classList.toggle("is-active", wanted >= start && wanted < end);
  });
}

// Download the pictures. This waits until the section is getting close, so visitors
// who never scroll down never download them.
function loadFold() {
  for (let i = 0; i < FOLD_FRAMES; i++) {
    const image = new Image();
    image.addEventListener("load", drawFold);
    image.src = foldFile(i);
    foldImages.push(image);
  }
}

if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  foldSection.classList.add("is-live");      // style.css makes the section tall and sticky

  const watcher = new IntersectionObserver(function (entries) {
    if (entries[0].isIntersecting) {
      watcher.disconnect();
      loadFold();
    }
  }, { rootMargin: "100% 0px" });            // start one screen early
  watcher.observe(foldSection);

  // Scroll events can fire faster than the screen redraws. requestAnimationFrame
  // runs drawFold at most once per redraw.
  let waiting = false;
  window.addEventListener("scroll", function () {
    if (!waiting) {
      waiting = true;
      requestAnimationFrame(function () {
        waiting = false;
        drawFold();
      });
    }
  }, { passive: true });
  window.addEventListener("resize", drawFold);
}
