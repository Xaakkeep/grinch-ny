const grinchBox = document.getElementById('grinch-box');
const grinchSvg = document.getElementById('grinch-svg');
const mouth = document.getElementById('grinch-mouth');
const statusText = document.getElementById('status');
const mainTitle = document.getElementById('main-title');
const heartIcon = document.getElementById('heart');
const heartSizeText = document.getElementById('heart-size');

const pupilLeft = document.getElementById('pupil-left');
const pupilLeftDot = document.getElementById('pupil-left-dot');
const pupilRight = document.getElementById('pupil-right');
const pupilRightDot = document.getElementById('pupil-right-dot');

// Состояния персонажа
const moods = [
    {
        name: 'smirk',
        class: '',
        mouthPath: 'M 95 245 Q 150 280 205 235',
        phrase: '«Какой коварный план...»'
    },
    {
        name: 'angry',
        class: 'angry',
        mouthPath: 'M 105 265 Q 150 235 195 265',
        phrase: '«Ненавижу весь этот шум и мишуру!»'
    },
    {
        name: 'kind',
        class: 'kind',
        mouthPath: 'M 100 240 Q 150 295 200 240',
        phrase: '«Ладно, может Рождество — это не так уж плохо!»'
    }
];

let currentMoodIndex = 0;
let heartScale = 1;
let isStolen = false;
let snowEnabled = true;

// 1. Слежение глазами за курсором и пальцем
function moveEyes(clientX, clientY) {
    const rect = grinchSvg.getBoundingClientRect();
    const svgCenterX = rect.left + rect.width / 2;
    const svgCenterY = rect.top + rect.height / 2;

    const deltaX = clientX - svgCenterX;
    const deltaY = clientY - svgCenterY;
    const angle = Math.atan2(deltaY, deltaX);

    // Максимальное смещение зрачка внутри глаза
    const maxOffset = 7;
    const offsetX = Math.cos(angle) * maxOffset;
    const offsetY = Math.sin(angle) * maxOffset;

    pupilLeft.setAttribute('cx', 122 + offsetX);
    pupilLeft.setAttribute('cy', 175 + offsetY);
    pupilLeftDot.setAttribute('cx', 120 + offsetX);
    pupilLeftDot.setAttribute('cy', 173 + offsetY);

    pupilRight.setAttribute('cx', 178 + offsetX);
    pupilRight.setAttribute('cy', 175 + offsetY);
    pupilRightDot.setAttribute('cx', 176 + offsetX);
    pupilRightDot.setAttribute('cy', 173 + offsetY);
}

window.addEventListener('mousemove', (e) => moveEyes(e.clientX, e.clientY));
window.addEventListener('touchmove', (e) => {
    if (e.touches.length > 0) {
        moveEyes(e.touches[0].clientX, e.touches[0].clientY);
    }
});

// 2. Переключение настроения
function setMood(index) {
    currentMoodIndex = index % moods.length;
    const mood = moods[currentMoodIndex];

    grinchSvg.className.baseVal = mood.class;
    mouth.setAttribute('d', mood.mouthPath);
    statusText.textContent = mood.phrase;

    if (mood.name === 'kind') {
        heartScale = 3;
        heartIcon.textContent = '❤️';
        heartIcon.style.transform = 'scale(1.4)';
        heartSizeText.textContent = 'Размер сердца: 3x!';
    } else {
        heartScale = 1;
        heartIcon.textContent = '💚';
        heartIcon.style.transform = 'scale(1)';
        heartSizeText.textContent = 'Размер сердца: 1x';
    }
}

// Клик по самому Гринчу
grinchBox.addEventListener('click', () => {
    setMood(currentMoodIndex + 1);
});

// Кнопка смены настроения
document.getElementById('btn-mood').addEventListener('click', () => {
    setMood(currentMoodIndex + 1);
});

// 3. Кнопка "Украсть праздник"
const btnSteal = document.getElementById('btn-steal');
btnSteal.addEventListener('click', () => {
    isStolen = !isStolen;
    if (isStolen) {
        mainTitle.classList.add('stolen');
        setMood(0); // Коварная улыбка
        statusText.textContent = '«Хе-хе! Рождество украдено!»';
        btnSteal.textContent = 'Вернуть праздник';
    } else {
        mainTitle.classList.remove('stolen');
        setMood(2); // Добрая улыбка
        btnSteal.textContent = 'Украсть праздник';
    }
});

// 4. Генератор снегопада
const snowContainer = document.getElementById('snow-container');
const btnSnow = document.getElementById('btn-snow');

function createSnowflake() {
    if (!snowEnabled) return;
    const flake = document.createElement('div');
    flake.classList.add('snowflake');
    flake.textContent = '❄';
    flake.style.left = Math.random() * 100 + 'vw';
    flake.style.fontSize = (Math.random() * 14 + 10) + 'px';
    flake.style.animationDuration = (Math.random() * 3 + 3) + 's';

    snowContainer.appendChild(flake);
    setTimeout(() => flake.remove(), 6000);
}

setInterval(createSnowflake, 250);

btnSnow.addEventListener('click', () => {
    snowEnabled = !snowEnabled;
    btnSnow.textContent = snowEnabled ? 'Снег: ВКЛ' : 'Снег: ВЫКЛ';
    if (!snowEnabled) snowContainer.innerHTML = '';
});
