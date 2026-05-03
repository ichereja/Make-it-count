const DEFAULTS = { birthDate: '1995-01-01', expectedAge: 80 };

const valueEls = Array.from(document.querySelectorAll('.value'));
const percentEl = document.getElementById('percent');
const progressEl = document.getElementById('progress');
const messageEl = document.querySelector('.message');
const settingsBtn = document.getElementById('settingsBtn');

settingsBtn.addEventListener('click', () => {
  if (chrome?.tabs?.create) {
    chrome.tabs.create({ url: chrome.runtime.getURL('options.html') });
  } else if (chrome?.runtime?.openOptionsPage) {
    chrome.runtime.openOptionsPage();
  } else {
    window.location.href = 'options.html';
  }
});

function loadSettings() {
  return new Promise((resolve) => {
    if (chrome?.storage?.local) {
      chrome.storage.local.get(['birthDate', 'expectedAge'], (data) => {
        resolve({
          birthDate: data.birthDate || DEFAULTS.birthDate,
          expectedAge: Number(data.expectedAge) || DEFAULTS.expectedAge,
        });
      });
    } else {
      resolve(DEFAULTS);
    }
  });
}

function buildProgress(expectedAge) {
  progressEl.innerHTML = '';
  for (let i = 0; i < expectedAge; i++) {
    const seg = document.createElement('div');
    seg.className = 'seg';
    progressEl.appendChild(seg);
  }
}

function updateProgress(stats, expectedAge) {
  const segs = progressEl.children;
  for (let i = 0; i < segs.length; i++) {
    const seg = segs[i];
    seg.className = 'seg';
    seg.innerHTML = '';
    if (i < stats.fullYears) {
      seg.classList.add('done');
    } else if (i === stats.fullYears && i < expectedAge) {
      seg.classList.add('current');
      const fill = document.createElement('div');
      fill.className = 'fill';
      fill.style.width = `${stats.currentYearPercent}%`;
      seg.appendChild(fill);
    }
  }
}

function parseLocalDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

function computeStats(birthDate, expectedAge) {
  const birth = parseLocalDate(birthDate);
  const death = parseLocalDate(birthDate);
  death.setFullYear(death.getFullYear() + expectedAge);
  const totalDuration = death.getTime() - birth.getTime();
  const elapsed = Date.now() - birth.getTime();

  const fractionalYears = elapsed / (365.25 * 24 * 60 * 60 * 1000);
  const fullYears = Math.floor(fractionalYears);
  const currentYearPercent = (fractionalYears - fullYears) * 100;

  return {
    fullYears,
    currentYearPercent,
    percent: ((elapsed / totalDuration) * 100).toFixed(2),
  };
}

function computeTimeLeft(birthDate, expectedAge) {
  const birth = parseLocalDate(birthDate);
  const death = new Date(birth);
  death.setFullYear(death.getFullYear() + expectedAge);
  const now = new Date();
  const ms = death.getTime() - now.getTime();

  if (ms <= 0) return [0, 0, 0, 0, 0, 0];

  const d = new Date(now);
  let y = 0, mo = 0;
  while (new Date(d).setFullYear(d.getFullYear() + 1) <= death.getTime()) {
    d.setFullYear(d.getFullYear() + 1);
    y++;
  }
  while (new Date(d).setMonth(d.getMonth() + 1) <= death.getTime()) {
    d.setMonth(d.getMonth() + 1);
    mo++;
  }

  const remainingMs = death.getTime() - d.getTime();
  return [
    y,
    mo,
    Math.floor(remainingMs / 86400000),
    Math.floor((remainingMs % 86400000) / 3600000),
    Math.floor((remainingMs % 3600000) / 60000),
    Math.floor((remainingMs % 60000) / 1000),
  ];
}

function isBirthday(birthDate) {
  const birth = parseLocalDate(birthDate);
  const today = new Date();
  return birth.getMonth() === today.getMonth() && birth.getDate() === today.getDate();
}

function tick(birthDate, expectedAge) {
  const timeLeft = computeTimeLeft(birthDate, expectedAge);
  for (let i = 0; i < valueEls.length; i++) {
    const next = String(timeLeft[i]).padStart(2, '0');
    if (valueEls[i].textContent !== next) valueEls[i].textContent = next;
  }
  const stats = computeStats(birthDate, expectedAge);
  percentEl.textContent = stats.percent;
  updateProgress(stats, expectedAge);

  const nextMessage = isBirthday(birthDate) ? 'Happy birthday' : 'Make it count';
  if (messageEl.textContent !== nextMessage) messageEl.textContent = nextMessage;
}

function startParticles() {
  const canvas = document.getElementById('particles');
  const ctx = canvas.getContext('2d');
  let particles = [];
  let shootingStars = [];
  let frame;

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    particles = Array.from({ length: 150 }).map(() => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      speed: 0.1 + Math.random() * 0.4,
      size: Math.random() > 0.7 ? 2 : 1,
      opacity: 0.25 + Math.random() * 0.5,
    }));
  }

  function render() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = 'white';

    for (const p of particles) {
      ctx.globalAlpha = p.opacity;
      ctx.fillRect(p.x, p.y, p.size, p.size);
      p.y += p.speed;
      if (p.y > canvas.height + 50) {
        p.y = -50;
        p.x = Math.random() * canvas.width;
      }
    }

    ctx.globalAlpha = 1;

    if (Math.random() < 0.008 && shootingStars.length < 3) {
      const spawnTop = Math.random() > 0.5;
      shootingStars.push({
        x: spawnTop ? Math.random() * canvas.width : canvas.width + 50,
        y: spawnTop ? -50 : Math.random() * canvas.height,
        length: 60 + Math.random() * 120,
        speed: 12 + Math.random() * 15,
        angle: (Math.PI * 0.75) + (Math.random() * 0.05 - 0.025),
        opacity: 1,
      });
    }

    for (let i = shootingStars.length - 1; i >= 0; i--) {
      const ss = shootingStars[i];

      ss.x += Math.cos(ss.angle) * ss.speed;
      ss.y += Math.sin(ss.angle) * ss.speed;
      ss.opacity -= 0.01;

      const tailX = ss.x - Math.cos(ss.angle) * ss.length;
      const tailY = ss.y - Math.sin(ss.angle) * ss.length;

      if (ss.opacity > 0) {
        ctx.beginPath();
        const gradient = ctx.createLinearGradient(ss.x, ss.y, tailX, tailY);
        gradient.addColorStop(0, `rgba(255,255,255,${ss.opacity})`);
        gradient.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.strokeStyle = gradient;
        ctx.lineWidth = 2;
        ctx.moveTo(ss.x, ss.y);
        ctx.lineTo(tailX, tailY);
        ctx.stroke();
      }

      if (ss.opacity <= 0 || ss.x < -ss.length || ss.y > canvas.height + ss.length) {
        shootingStars.splice(i, 1);
      }
    }

    frame = requestAnimationFrame(render);
  }

  window.addEventListener('resize', resize);
  resize();
  render();

  return () => {
    window.removeEventListener('resize', resize);
    cancelAnimationFrame(frame);
  };
}

(async function init() {
  const { birthDate, expectedAge } = await loadSettings();
  buildProgress(expectedAge);
  tick(birthDate, expectedAge);
  setInterval(() => tick(birthDate, expectedAge), 1000);
  startParticles();

  if (chrome?.storage?.onChanged) {
    chrome.storage.onChanged.addListener(() => location.reload());
  }
})();
