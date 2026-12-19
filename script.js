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
        phrase: '«Ладно, может Новый год — это не так уж плохо!»'
    }
];

let currentMoodIndex = 0;
let isStolen = false;
let snowEnabled = true;
let candiesCaught = 0;

// Режим поздравления: 'tts' (текст) или 'audio' (запись с микрофона)
let greetingMode = 'tts';
let savedTtsText = localStorage.getItem('grinch_tts') || 'С Новым годом! Так уж и быть, сегодня я не буду воровать ваши подарки. Счастья и здоровья!';
let recordedAudioUrl = null;

// 1. Слежение глазами за курсором и пальцем
function moveEyes(clientX, clientY) {
    const rect = grinchSvg.getBoundingClientRect();
    const svgCenterX = rect.left + rect.width / 2;
    const svgCenterY = rect.top + rect.height / 2;

    const deltaX = clientX - svgCenterX;
    const deltaY = clientY - svgCenterY;
    const angle = Math.atan2(deltaY, deltaX);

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
}, { passive: true });

// 2. Переключение настроения
function setMood(index) {
    currentMoodIndex = index % moods.length;
    const mood = moods[currentMoodIndex];

    grinchSvg.classList.remove('angry', 'kind');
    if (mood.class) grinchSvg.classList.add(mood.class);
    mouth.setAttribute('d', mood.mouthPath);
    statusText.textContent = mood.phrase;

    if (mood.name === 'kind') {
        heartIcon.textContent = '❤️';
        heartIcon.style.transform = 'scale(1.35)';
        heartSizeText.textContent = 'Сердце: 3x!';
    } else {
        heartIcon.textContent = '💚';
        heartIcon.style.transform = 'scale(1)';
        heartSizeText.textContent = 'Сердце: 1x';
    }
}

grinchBox.addEventListener('click', () => setMood(currentMoodIndex + 1));
document.getElementById('btn-mood').addEventListener('click', () => setMood(currentMoodIndex + 1));

// 3. Кнопка "Украсть праздник"
const btnSteal = document.getElementById('btn-steal');
btnSteal.addEventListener('click', () => {
    isStolen = !isStolen;
    if (isStolen) {
        mainTitle.classList.add('stolen');
        setMood(0);
        statusText.textContent = '«Хе-хе! Праздник украден!»';
        btnSteal.textContent = 'Вернуть праздник';
    } else {
        mainTitle.classList.remove('stolen');
        setMood(2);
        btnSteal.textContent = 'Украсть праздник';
    }
});

// 4. Генератор снега и конфеток
const snowContainer = document.getElementById('snow-container');
const btnSnow = document.getElementById('btn-snow');
const candies = ['🍬', '🍭', '🍫'];

function createFallingItem() {
    if (!snowEnabled) return;
    const item = document.createElement('div');
    item.classList.add('falling-item');

    // С вероятностью 30% падает конфетка вместо снежинки
    const isCandy = Math.random() < 0.3;
    if (isCandy) {
        item.classList.add('candy');
        item.textContent = candies[Math.floor(Math.random() * candies.length)];
        item.style.fontSize = (Math.random() * 10 + 18) + 'px';

        // Ловим конфетку при нажатии
        item.addEventListener('pointerdown', (e) => {
            e.stopPropagation();
            candiesCaught++;
            statusText.textContent = `«Эй! Это моя конфета! (Поймано: ${candiesCaught})»`;
            item.remove();
        });
    } else {
        item.textContent = '❄';
        item.style.color = '#ffffff';
        item.style.fontSize = (Math.random() * 12 + 10) + 'px';
    }

    item.style.left = Math.random() * 94 + 'vw';
    const duration = Math.random() * 3 + 3.5;
    item.style.animationDuration = duration + 's';

    snowContainer.appendChild(item);
    setTimeout(() => {
        if (item.parentNode) item.remove();
    }, duration * 1000);
}

setInterval(createFallingItem, 280);

btnSnow.addEventListener('click', () => {
    snowEnabled = !snowEnabled;
    btnSnow.textContent = snowEnabled ? 'Снег и конфеты: ВКЛ' : 'Снег и конфеты: ВЫКЛ';
    if (!snowEnabled) snowContainer.innerHTML = '';
});

// 5. Воспроизведение поздравления Гринчем
const btnGreet = document.getElementById('btn-greet');

btnGreet.addEventListener('click', () => {
    setMood(2); // Делаем добрую улыбку

    if (greetingMode === 'audio' && recordedAudioUrl) {
        const audio = new Audio(recordedAudioUrl);
        // Понижаем скорость/тон воспроизведения, чтобы голос стал грубее как у Гринча
        audio.preservesPitch = false;
        audio.playbackRate = 0.82;

        statusText.textContent = '«Слушайте внимательно...»';
        grinchSvg.classList.add('talking');

        audio.onended = () => {
            grinchSvg.classList.remove('talking');
            statusText.textContent = '«Ну вот, я поздравил. Довольны?»';
        };
        audio.play();
    } else {
        // Синтез речи из текста
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(savedTtsText);
        utterance.lang = 'ru-RU';
        utterance.pitch = 0.55; // Низкий голос Гринча
        utterance.rate = 0.92;

        statusText.textContent = `«${savedTtsText}»`;
        grinchSvg.classList.add('talking');

        utterance.onend = () => {
            grinchSvg.classList.remove('talking');
        };
        window.speechSynthesis.speak(utterance);
    }
});

// 6. Логика админки (запись голоса и сохранение текста)
const adminModal = document.getElementById('admin-modal');
const ttsInput = document.getElementById('tts-text');
const recordStatus = document.getElementById('record-status');
const btnRecord = document.getElementById('btn-record');
const btnStopRecord = document.getElementById('btn-stop-record');

ttsInput.value = savedTtsText;

document.getElementById('btn-open-admin').addEventListener('click', () => {
    adminModal.classList.add('open');
});

document.getElementById('btn-close-admin').addEventListener('click', () => {
    adminModal.classList.remove('open');
});

document.getElementById('btn-save-tts').addEventListener('click', () => {
    const text = ttsInput.value.trim();
    if (text) {
        savedTtsText = text;
        localStorage.setItem('grinch_tts', text);
        greetingMode = 'tts';
        adminModal.classList.remove('open');
        statusText.textContent = 'Текст сохранен! Нажмите «Поздравить!»';
    }
});

// Запись с микрофона через MediaRecorder
let mediaRecorder = null;
let audioChunks = [];

btnRecord.addEventListener('click', async () => {
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        mediaRecorder = new MediaRecorder(stream);
        audioChunks = [];

        mediaRecorder.ondataavailable = (e) => {
            if (e.data.size > 0) audioChunks.push(e.data);
        };

        mediaRecorder.onstop = () => {
            const audioBlob = new Blob(audioChunks, { type: 'audio/webm' });
            recordedAudioUrl = URL.createObjectURL(audioBlob);
            greetingMode = 'audio';
            recordStatus.textContent = '✅ Голос записан! Нажмите «Поздравить!»';
            stream.getTracks().forEach(track => track.stop());
        };

        mediaRecorder.start();
        btnRecord.disabled = true;
        btnStopRecord.disabled = false;
        recordStatus.textContent = '🔴 Идет запись... Говорите!';
    } catch (err) {
        recordStatus.textContent = '❌ Нет доступа к микрофону (нужен HTTPS)';
    }
});

btnStopRecord.addEventListener('click', () => {
    if (mediaRecorder && mediaRecorder.state !== 'inactive') {
        mediaRecorder.stop();
        btnRecord.disabled = false;
        btnStopRecord.disabled = true;
    }
});
