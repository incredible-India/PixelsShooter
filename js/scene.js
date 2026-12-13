// Reusable story-scene player: full-bleed background image + subtitle-style
// dialogue with a typewriter reveal, click-to-advance/skip, used for every
// story beat so new scenes just need a background + a list of lines.

function playScene(root, { bg, tag, lines, onComplete }) {
  root.innerHTML = `
    <div class="scene">
      <img class="scene-bg" src="${bg}" alt="">
      <div class="scene-overlay"></div>
      <div class="scene-tag">${tag}</div>
      <div class="scene-subtitle">
        <div class="scene-speaker"></div>
        <div class="scene-text"></div>
        <div class="scene-continue">click to continue -&gt;</div>
      </div>
    </div>
  `;

  const sceneEl = root.querySelector('.scene');
  const speakerEl = root.querySelector('.scene-speaker');
  const textEl = root.querySelector('.scene-text');
  const continueEl = root.querySelector('.scene-continue');

  let lineIndex = 0;
  let charIndex = 0;

  function showLine() {
    const line = lines[lineIndex];
    speakerEl.textContent = line.speaker;
    charIndex = 0;
    textEl.textContent = '';
    continueEl.style.visibility = 'hidden';
  }

  function typeTick() {
    const line = lines[lineIndex];
    if (charIndex < line.text.length) {
      charIndex++;
      textEl.textContent = line.text.slice(0, charIndex);
      if (charIndex >= line.text.length) {
        continueEl.style.visibility = 'visible';
      }
    }
  }

  function advance() {
    const line = lines[lineIndex];
    if (charIndex < line.text.length) {
      // first click skips straight to the full line
      charIndex = line.text.length;
      textEl.textContent = line.text;
      continueEl.style.visibility = 'visible';
      return;
    }

    lineIndex++;
    if (lineIndex >= lines.length) {
      clearInterval(typingTimer);
      sceneEl.removeEventListener('click', advance);
      if (onComplete) onComplete();
      return;
    }
    showLine();
  }

  showLine();
  const typingTimer = setInterval(typeTick, 28);
  sceneEl.addEventListener('click', advance);
}

// DEMO: shows the only kind of "walking" that's possible with a single static
// image - no real leg/arm animation, just a horizontal walk-cycle illusion
// (bob + tilt + a squashing footstep shadow). For actual walking motion
// (legs moving, real steps) this needs a real video clip or a sprite sheet -
// this is just to show what the static-image trick can and can't do.
function playWalkDemo(root) {
  root.innerHTML = `
    <div class="walk-demo">
      <div class="walk-ground"></div>
      <div class="walk-mover">
        <div class="walk-shadow"></div>
        <div class="walk-bob">
          <img class="walk-char-img" src="assets/MainChar.png" alt="">
        </div>
      </div>
      <div class="walk-label">DEMO: bob + horizontal move + footstep shadow (no real leg movement - that needs a video clip or sprite sheet)</div>
    </div>
  `;
}

// DEMO: shows what a sprite sheet actually is and how it creates real movement -
// the top strip is the whole dummy sheet (6 drawn poses side by side), the
// character below cycles through those same 6 frames on a timer, which is
// what makes the legs/arms actually move instead of faking it on one photo.
function playSpriteDemo(root) {
  root.innerHTML = `
    <div class="sprite-demo">
      <div class="sprite-demo-label">DEMO: a sprite sheet (dummy placeholder art, not final) - 6 drawn poses in one image</div>
      <img class="sprite-sheet-preview" src="assets/dummy-walk-sprite.svg" alt="dummy walk sprite sheet">
      <div class="sprite-demo-label">The character below cycles through those same 6 frames - this is what makes it actually walk</div>
      <div class="sprite-char"></div>
    </div>
  `;

  const spriteChar = root.querySelector('.sprite-char');
  const frameWidth = 100;
  const frameCount = 6;
  let frame = 0;

  const frameTimer = setInterval(() => {
    frame = (frame + 1) % frameCount;
    spriteChar.style.backgroundPosition = `-${frame * frameWidth}px 0`;
  }, 120);

  root._spriteTimer = frameTimer;
}
