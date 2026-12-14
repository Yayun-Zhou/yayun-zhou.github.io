'use strict';

const sunflower = document.querySelector('button.sunflower');
const gardenSun = document.querySelector('button.garden-sun');
const walnut = document.querySelector('button.walnut');
const gardenCast = document.querySelector('.garden-cast');
const gardenStatus = document.querySelector('.sun-counter');
const gardenStory = document.querySelector('#garden-story');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const chinese = document.documentElement.lang === 'zh-CN';
const storyCost = 100;
const sunshinePerClick = 25;
let sunshine = 0;
let sunTaps = 0;
let walnutTaps = 0;
let walnutWobble;

const walnutReplies = chinese
  ? ['坚果站岗中，一切正常。', '坚果看了你一眼：口令呢？', '口令正确！其实今天没有口令。']
  : ['Walnut reporting for duty. All clear.', 'Walnut squints. “What’s the password?”', 'Correct! There was no password today.'];
const sunClues = chinese
  ? ['太阳：你只抓到了一束光。再找找我！', '太阳：差一点！这次往草坪边上看。']
  : ['Sun: You only caught a sunbeam. Find me again!', 'Sun: Almost! Look closer to the edge of the lawn.'];

function collectSunshine(bonusMessage = '') {
  sunshine += sunshinePerClick;
  const unlocked = sunshine === storyCost;
  const progress = chinese
    ? `已收集 ${sunshine} / ${storyCost} 点阳光。${unlocked ? '后院彩蛋已解锁！' : '收满可解锁后院彩蛋。'}`
    : `Sunshine: ${sunshine} / ${storyCost}. ${unlocked ? 'Backyard surprise unlocked!' : 'Fill up to unlock a surprise.'}`;
  gardenStatus.textContent = bonusMessage + progress;

  if (unlocked) {
    sunflower.setAttribute('aria-label', chinese ? '打开后院彩蛋' : 'Open the backyard surprise');
    sunflower.setAttribute('aria-haspopup', 'dialog');
    gardenStory.showModal();
    return;
  }

  if (bonusMessage || reducedMotion.matches) return;

  const particle = document.createElement('span');
  particle.className = 'sun-particle';
  particle.textContent = '☀';
  particle.setAttribute('aria-hidden', 'true');
  gardenCast.append(particle);
  particle.addEventListener('animationend', () => particle.remove(), { once: true });
  setTimeout(() => particle.remove(), 1500);
}

sunflower.addEventListener('click', () => {
  if (sunshine === storyCost) {
    gardenStory.showModal();
  } else {
    collectSunshine();
  }
});

gardenSun.addEventListener('click', () => {
  if (sunTaps > sunClues.length) {
    gardenStatus.textContent = chinese ? '太阳：今天你赢了，我要晒会儿太阳。' : 'Sun: You win. I’m taking a sunbath.';
    return;
  }
  sunTaps += 1;
  if (sunTaps <= sunClues.length) {
    gardenSun.dataset.hideout = sunTaps;
    gardenStatus.textContent = sunClues[sunTaps - 1];
    return;
  }
  delete gardenSun.dataset.hideout;
  if (sunshine === storyCost) {
    gardenStatus.textContent = chinese ? '太阳：抓到我啦！后院已经阳光满满。' : 'Sun: You caught me! The backyard is already full of sunshine.';
    return;
  }
  collectSunshine(chinese ? '太阳：被你抓到了！送你 25 点阳光。' : 'Sun: You caught me! Here are 25 bonus sunshine points. ');
});

walnut.addEventListener('click', () => {
  gardenStatus.textContent = walnutReplies[walnutTaps];
  walnutTaps = (walnutTaps + 1) % walnutReplies.length;

  if (reducedMotion.matches) return;

  walnutWobble?.cancel();
  walnutWobble = walnut.animate(
    [{ transform: 'rotate(0)' }, { transform: 'rotate(-5deg)' }, { transform: 'rotate(4deg)' }, { transform: 'rotate(0)' }],
    { duration: 300, easing: 'ease-in-out' }
  );
});
