const grinchBox = document.getElementById('grinch-box');
const grinchSvg = document.getElementById('grinch-svg');
const mouth = document.getElementById('grinch-mouth');
const statusText = document.getElementById('status');
const mainTitle = document.getElementById('main-title');
const systemStatus = document.getElementById('system-status');
const hateScoreEl = document.getElementById('hate-score');

const pupilLeft = document.getElementById('pupil-left');
const pupilLeftCore = document.getElementById('pupil-left-core');
const pupilRight = document.getElementById('pupil-right');
const pupilRightCore = document.getElementById('pupil-right-core');

// Взрослые саркастичные фразы
const quotes = [
    {
        text: '«Опять эти мандарины, пробки 10 баллов и фейерверки в три часа ночи...»',
        mood: 'smirk',
        mouth: 'M 102 242 Q 165 272 218 225'
    },
    {
        text: '«Итоги года? Выжил — уже неплохой KPI. Закрывайте вкладку.»',
        mood: 'furious',
        mouth: 'M 110 255 Q 160 232 210 255'
    },
    {
        text: '«Если кто-то ещё раз спросит про планы на январские — я выключу интернет.»',
        mood: 'furious',
        mouth: 'M 115 258 L 205 245'
    },
    {
        text: '«Обожаю запах сгоревших дедлайнов по утрам перед праздниками.»',
        mood: 'smirk',
        mouth: 'M 100 238 Q 160 278 220 228'
    },
    {
        text: '«Моё сердце не выросло в три раза. Это просто тахикардия от кофе.»',
        mood: 'smirk',
        mouth: 'M 108 248 Q 160 262 212 238'
    }
];

let quoteIndex = 0;
let hateScore = 84;
let blackout = false;
let soundEnabled = false;
let audioCtx = null;

// Генератор мрачного синтезаторного звука (без внешних файлов)
function playGrinchSound(type = 'click') {
    if (!soundEnabled) return;
    if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = type === 'growl' ? 'sawtooth' : 'triangle';
    const now = audioCtx.currentTime;

    if (type === 'growl') {
        osc.frequency.setValueAtTime(95, now);
        osc.frequency.exponentialRampToValueAtTime(55, now + 0.25);
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
    } else {
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.exponentialRampToValueAtTime(110, now + 0.12);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    }

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.26);
}

// Слежение глазами за курсором
function trackEyes(clientX, clientY) {
    const rect = grinchSvg.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    const angle = Math.atan2(clientY - centerY, clientX - centerX);
    const maxMove = 6;
    const dx = Math.cos(angle) * maxMove;
    const dy = Math.sin(angle) * maxMove;

    pupilLeft.setAttribute('cx', 126 + dx);
    pupilLeft.setAttribute('cy', 162 + dy);
    pupilLeftCore.setAttribute('cx', 126 + dx);
    pupilLeftCore.setAttribute('cy', 162 + dy);

    pupilRight.setAttribute('cx', 194 + dx);
    pupilRight.setAttribute('cy', 162 + dy);
    pupilRightCore.setAttribute('cx', 194 + dx);
    pupilRightCore.setAttribute('cy', 162 + dy);
}

window.addEventListener('mousemove', (e) => trackEyes(e.clientX, e.clientY));
window.addEventListener('touchmove', (e) => {
    if (e.touches.length > 0) {
        trackEyes(e.touches[0].clientX, e.touches[0].clientY);
    }
});

// Смена фразы и эмоции
function nextQuote() {
    quoteIndex = (quoteIndex + 1) % quotes.length;
    const current = quotes[quoteIndex];

    statusText.textContent = current.text;
    mouth.setAttribute('d', current.mouth);
    grinchSvg.className.baseVal = current.mood === 'furious' ? 'furious' : '';

    if (hateScore < 100) {
        hateScore = Math.min(100, hateScore + 3);
        hateScoreEl.textContent = hateScore + '%';
    }

    playGrinchSound('growl');
}

grinchBox.addEventListener('click', nextQuote);
document.getElementById('btn-sarcasm').addEventListener('click', nextQuote);

// Режим "Отменить праздник"
const btnBlackout = document.getElementById('btn-blackout');
btnBlackout.addEventListener('click', () => {
    blackout = !blackout;
    document.body.classList.toggle('blackout-mode', blackout);
    playGrinchSound('click');

    if (blackout) {
        systemStatus.textContent = 'STATUS: HOLIDAY CANCELLED';
        mainTitle.innerHTML = 'Праздник отменён.<br><span class="subtitle-strike">Расходимся.</span>';
        statusText.textContent = '«Наконец-то тишина, темнота и никакого Jingle Bells.»';
        btnBlackout.textContent = 'Вернуть мишуру';
        hateScoreEl.textContent = '100%';
    } else {
        systemStatus.textContent = 'STATUS: CYNICAL';
        mainTitle.innerHTML = 'С Новым Годом.<br><span class="subtitle-strike">Какая радость.</span>';
        statusText.textContent = quotes[quoteIndex].text;
        btnBlackout.textContent = 'Отменить праздник';
        hateScoreEl.textContent = hateScore + '%';
    }
});

// Управление звуком
const btnSound = document.getElementById('btn-sound');
btnSound.addEventListener('click', () => {
    soundEnabled = !soundEnabled;
    btnSound.textContent = soundEnabled ? 'Звук: ВКЛ' : 'Звук: ВЫКЛ';
    if (soundEnabled) playGrinchSound('click');
});

// Реалистичный мягкий снег на Canvas (мелкие частицы вместо эмодзи)
const canvas = document.getElementById('snow-canvas');
const ctx = canvas.getContext('2d');
let particles = [];

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

for (let i = 0; i < 70; i++) {
    particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: Math.random() * 2 + 0.6,
        speedY: Math.random() * 0.8 + 0.3,
        speedX: Math.random() * 0.4 - 0.2,
        opacity: Math.random() * 0.5 + 0.15
    });
}

function animateSnow() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach((p) => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(228, 228, 231, ${p.opacity})`;
        ctx.fill();

        p.y += p.speedY;
        p.x += p.speedX;

        if (p.y > canvas.height) {
            p.y = -5;
            p.x = Math.random() * canvas.width;
        }
    });
    requestAnimationFrame(animateSnow);
}
animateSnow();
