const consentScreen = document.getElementById('consent-screen');
const hindiScreen = document.getElementById('hindi-screen');
const disclaimerScreen = document.getElementById('disclaimer-screen');
const bannerScreen = document.getElementById('banner-screen');
const gameRoot = document.getElementById('game-root');
const hindiBtn = document.getElementById('hindiBtn');
const finalAcceptBtn = document.getElementById('finalAcceptBtn');
const rejectBtn = document.getElementById('rejectBtn');
const acceptAudio = document.getElementById('acceptAudio');
const hindiAudio = document.getElementById('hindiAudio');
const disclaimerAudio = document.getElementById('disclaimerAudio');
const audioStatus = document.getElementById('audioStatus');
const bannerContinueBtn = document.getElementById('bannerContinueBtn');
const bannerAudio = document.getElementById('bannerAudio');
const productionScreen = document.getElementById('production-screen');
const videoScreen = document.getElementById('video-screen');
const introVideo = document.getElementById('introVideo');
const announcementAudio = document.getElementById('announcementAudio');
const gifHeroScreen = document.getElementById('gifhero-screen');
const gifHeroTitle = document.getElementById('gifHeroTitle');

function showScreen(screenEl) {
  document.querySelectorAll('.screen').forEach((el) => el.classList.remove('active'));
  screenEl.classList.add('active');
}

function fadeAudio(audioEl, toVolume, duration, onDone) {
  const steps = 20;
  const stepTime = duration / steps;
  const startVolume = audioEl.volume;
  const delta = (toVolume - startVolume) / steps;

  clearInterval(audioEl._fadeTimer);
  let count = 0;
  audioEl._fadeTimer = setInterval(() => {
    count++;
    audioEl.volume = Math.max(0, Math.min(1, startVolume + delta * count));
    if (count >= steps) {
      clearInterval(audioEl._fadeTimer);
      if (onDone) onDone();
    }
  }, stepTime);
}

function enterBanner() {
  showScreen(bannerScreen);

  bannerAudio.currentTime = 0;
  bannerAudio.volume = 0;
  bannerAudio.play().catch(() => {
    // autoplay can still be blocked by the browser in rare cases; ignore silently
  });
  fadeAudio(bannerAudio, 1, 800);

  setTimeout(() => {
    bannerContinueBtn.classList.add('show');
  }, 3000);
}

function startStory() {
  showScreen(gameRoot);

  playScene(gameRoot, {
    bg: 'assets/MainChar.png',
    tag: 'Bedroom - Early Morning',
    lines: [
      { speaker: 'SARA', text: "...Still dark outside. Another short night." },
      { speaker: 'SARA', text: "Three missed calls already. Great way to start a morning." },
      { speaker: 'SARA', text: "Wait — that's not my usual contact. Who is this?" },
      { speaker: 'SARA', text: "Fine. Send me the location. I'm already moving." }
    ],
    onComplete: () => {
      gameRoot.innerHTML = '<div class="placeholder">Next scene coming soon...</div>';
      // next story beat (drive / meet people) hooks in here once that part of the script is in
    }
  });
}

function showDisclaimer() {
  showScreen(disclaimerScreen);
  disclaimerAudio.currentTime = 0;
  disclaimerAudio.play().catch(() => {
    // autoplay can still be blocked by the browser in rare cases; ignore silently
  });

  disclaimerAudio.addEventListener('ended', enterBanner, { once: true });
}

function showVideoIntro() {
  showScreen(videoScreen);

  // announcementAudio keeps playing from the production card through here,
  // both at their own natural volume - no artificial balancing
  introVideo.volume = 1;

  introVideo.currentTime = 0;
  introVideo.muted = false;
  introVideo.play().catch(() => {
    // autoplay with sound can be blocked - fall back to muted so the video still plays
    introVideo.muted = true;
    introVideo.play().catch(() => {});
  });

  introVideo.addEventListener('ended', () => {
    announcementAudio.pause();
    announcementAudio.currentTime = 0;
    showEntryVideo();
  }, { once: true });
}

function showEntryVideo() {
  showScreen(videoScreen);

  introVideo.src = 'video/entry.mp4';
  introVideo.load();
  introVideo.volume = 1;
  introVideo.muted = false;
  introVideo.play().catch(() => {
    // autoplay with sound can be blocked - fall back to muted so the video still plays
    introVideo.muted = true;
    introVideo.play().catch(() => {});
  });

  introVideo.addEventListener('ended', showGifHero, { once: true });
}

function showGifHero() {
  // plain black screen, then the title fades in on it
  showScreen(gifHeroScreen);
  gifHeroTitle.classList.remove('show');

  setTimeout(() => {
    gifHeroTitle.classList.add('show');
    setTimeout(startStory, 3000);
  }, 600);
}

function showProductionCard() {
  showScreen(productionScreen);

  // announcement plays from the production card all the way through the video intro
  announcementAudio.currentTime = 0;
  announcementAudio.volume = 1;
  announcementAudio.play().catch(() => {
    // autoplay can still be blocked by the browser in rare cases; ignore silently
  });

  setTimeout(showVideoIntro, 5000);
}

bannerContinueBtn.addEventListener('click', () => {
  bannerContinueBtn.classList.remove('show');
  fadeAudio(bannerAudio, 0, 500, () => {
    bannerAudio.pause();
    bannerAudio.currentTime = 0;
    showProductionCard();
  });
});

hindiBtn.addEventListener('click', () => {
  // first real user interaction - request fullscreen here, since browsers
  // only allow entering fullscreen in direct response to a user gesture
  // (it can't be triggered automatically on page load)
  if (document.documentElement.requestFullscreen) {
    document.documentElement.requestFullscreen().catch(() => {
      // fullscreen can be denied/unsupported in some browsers/contexts; ignore silently
    });
  }

  showScreen(hindiScreen);
  hindiAudio.currentTime = 0;
  hindiAudio.play().catch(() => {
    // autoplay can still be blocked by the browser in rare cases; ignore silently
  });
});

finalAcceptBtn.addEventListener('click', () => {
  finalAcceptBtn.disabled = true;
  audioStatus.textContent = 'Playing...';

  hindiAudio.pause();
  hindiAudio.currentTime = 0;

  acceptAudio.currentTime = 0;
  acceptAudio.play().catch(() => {
    // autoplay can still be blocked by the browser in rare cases; ignore silently
  });

  setTimeout(showDisclaimer, 3000);
});

rejectBtn.addEventListener('click', () => {
  hindiAudio.pause();
  acceptAudio.pause();

  document.body.innerHTML = `
    <div class="screen active">
      <div class="closed-card">
        <p>Alright, maybe next time.</p>
        <p>You can close this tab now.</p>
      </div>
    </div>
  `;
  // most browsers block window.close() on a tab the page didn't open itself,
  // so this is a best-effort attempt with the message above as the fallback
  window.close();
});

// ===== DEV ONLY: remove this whole block before shipping =====
// jumps straight to whatever's being worked on right now, skipping the
// consent/hindi/disclaimer intro so testing doesn't take 2-3 min each time.
// Currently points at the banner (to test the new banner audio/fade) -
// swap the call below to startStory() once banner testing is done.
document.getElementById('devSkipBtn').addEventListener('click', () => {
  hindiAudio.pause();
  acceptAudio.pause();
  disclaimerAudio.pause();
  enterBanner();
});

document.getElementById('devWalkBtn').addEventListener('click', () => {
  hindiAudio.pause();
  acceptAudio.pause();
  disclaimerAudio.pause();
  bannerAudio.pause();
  announcementAudio.pause();
  showScreen(gameRoot);
  playWalkDemo(gameRoot);
});

document.getElementById('devSpriteBtn').addEventListener('click', () => {
  hindiAudio.pause();
  acceptAudio.pause();
  disclaimerAudio.pause();
  bannerAudio.pause();
  announcementAudio.pause();
  showScreen(gameRoot);
  playSpriteDemo(gameRoot);
});

document.getElementById('devVideoBtn').addEventListener('click', () => {
  hindiAudio.pause();
  acceptAudio.pause();
  disclaimerAudio.pause();
  bannerAudio.pause();

  announcementAudio.currentTime = 0;
  announcementAudio.volume = 1;
  announcementAudio.play().catch(() => {});

  showVideoIntro();
});

document.getElementById('devGifBtn').addEventListener('click', () => {
  hindiAudio.pause();
  acceptAudio.pause();
  disclaimerAudio.pause();
  bannerAudio.pause();
  announcementAudio.pause();
  showGifHero();
});

document.getElementById('devEntryBtn').addEventListener('click', () => {
  hindiAudio.pause();
  acceptAudio.pause();
  disclaimerAudio.pause();
  bannerAudio.pause();
  announcementAudio.pause();
  showEntryVideo();
});
// ===== end dev-only block =====
