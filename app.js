// Қажетті HTML элементтерін таңдау
const micBtn = document.getElementById('micBtn');
const resultDiv = document.getElementById('result');
const smsList = document.getElementById('smsList');

// Қауіпті сөздер тізімі (бұл тізімді толықтыруға болады)
const dangerWords = ['өрт', 'жер сілкінісі', 'су тасқыны', 'қауіп', 'жедел', 'көмек', 'абайлаңыз', 'дабыл'];

// Web Speech API браузерде қолжетімді ме, соны тексеру
window.SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

if (window.SpeechRecognition) {
    const recognition = new SpeechRecognition();
    recognition.lang = 'kk-KZ'; // Қазақ тілін тану
    recognition.interimResults = true; // Сөйлеу кезінде лездік нәтижелерді көрсету

    // Сөйлеу танылғанда іске қосылатын функция
    recognition.addEventListener('result', e => {
        const transcript = Array.from(e.results)
            .map(result => result[0])
            .map(result => result.transcript)
            .join('');

        // Қауіпті сөздерді қызыл түспен бояу
        let processedHtml = transcript;
        dangerWords.forEach(word => {
            const regex = new RegExp(`\\b${word}\\b`, 'gi'); // Сөзді дәл табу
            processedHtml = processedHtml.replace(regex, `<span class="danger-word">${word}</span>`);
        });

        resultDiv.innerHTML = processedHtml;
    });

    // Микрофон түймесін басқанда тыңдауды бастау
    micBtn.addEventListener('mousedown', () => {
        recognition.start();
        micBtn.classList.add('is-listening');
    });

    // Микрофон түймесін жібергенде тыңдауды тоқтату
    micBtn.addEventListener('mouseup', () => {
        recognition.stop();
        micBtn.classList.remove('is-listening');
    });

} else {
    resultDiv.textContent = 'Кешіріңіз, сіздің браузеріңіз дыбысты тануды қолдамайды.';
    micBtn.disabled = true;
}

// --- WebSocket арқылы серверге қосылу ---

// Ноутбугыңыздың жергілікті IP мекенжайын осында жазыңыз.
// Оны 'ipconfig' (Windows) немесе 'ifconfig' (Mac/Linux) командасы арқылы таба аласыз.
const WEBSOCKET_URL = "ws://192.168.1.100:8765"; // МЫСАЛ IP! ӨЗ IP МЕКЕНЖАЙЫҢЫЗДЫ ЖАЗЫҢЫЗ.

const socket = new WebSocket(WEBSOCKET_URL);

socket.onopen = () => {
    console.log("Серверге сәтті қосылды.");
};

// Серверден хабарлама келгенде іске қосылатын функция
socket.onmessage = (event) => {
    const data = JSON.parse(event.data);

    if (data.type === 'alert') {
        console.log("Шұғыл ескерту алынды:", data.message);

        // Хабарламаны экрандағы тізімге қосу
        const newSms = document.createElement('li');
        newSms.textContent = data.message;
        smsList.appendChild(newSms);

        // Телефонды дірілдету (егер қолдау болса)
        if (window.navigator && window.navigator.vibrate) {
            // [діріл, күту, діріл, күту, ...]
            navigator.vibrate([500, 100, 500, 100, 500]);
        }
    }
};

socket.onclose = () => {
    console.log("Сервермен байланыс үзілді.");
};

socket.onerror = (error) => {
    console.error("WebSocket қатесі:", error);
    const newSms = document.createElement('li');
    newSms.textContent = "Ескерту: Хабарландыру серверіне қосылу мүмкін болмады.";
    newSms.style.backgroundColor = '#fff3cd';
    newSms.style.borderColor = '#ffeeba';
    newSms.style.color = '#856404';
    smsList.appendChild(newSms);
};
