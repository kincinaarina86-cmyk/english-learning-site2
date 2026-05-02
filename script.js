const STORAGE_KEY = 'english_learning_progress';

// ========== ВСЕ ВОЗМОЖНЫЕ ТЕМЫ ==========
function getAllTopics() {
    const topics = [];
    for (let i = 65; i <= 90; i++) topics.push(`alphabet_${String.fromCharCode(i)}`);
    ['cat','dog','sun','apple','fish','bird'].forEach(w => topics.push(`matching_${w}`));
    const gradeTopics = ['family','numbers','animals','house'];
    gradeTopics.forEach(topic => {
        topics.push(`grade_topic_${topic}`);
        const words = gradeData[topic];
        if(words) words.forEach(item => topics.push(`grade_${topic}_${item.word}`));
    });
    ['present_simple','present_continuous','past_simple','past_continuous','future_simple','present_perfect'].forEach(t => topics.push(`tense_${t}`));
    const verbs = ['be','become','begin','break','build','buy','can','come','cut','do','drink','drive','eat','fall','find','fly','get','give','go','hear','know','leave','lose','make','meet','pay','put','read','ride','run','say','see','sit','sleep','speak','spend','stand','swim','take','tell','think','understand','wear','win','write'];
    verbs.forEach(v => topics.push(`verb_${v}`));
    return topics;
}

// ========== ПРОГРЕСС ==========
function loadProgress() { const stored = localStorage.getItem(STORAGE_KEY); return stored ? JSON.parse(stored) : {}; }
function saveProgress(progress) { localStorage.setItem(STORAGE_KEY, JSON.stringify(progress)); }
function markTopic(topicId) {
    let progress = loadProgress();
    progress[topicId] = true;
    saveProgress(progress);
    const btn = document.querySelector(`.mark-btn[data-topic="${topicId}"]`);
    if (btn) { btn.textContent = '✅ Выучено'; btn.disabled = true; btn.style.opacity = '0.6'; }
    if (document.getElementById('progress-stats')) displayProgress();
}
function isTopicLearned(topicId) { return !!loadProgress()[topicId]; }
function initMarkButtons() {
    document.querySelectorAll('.mark-btn').forEach(btn => {
        const topicId = btn.getAttribute('data-topic');
        if (isTopicLearned(topicId)) {
            btn.textContent = '✅ Выучено'; btn.disabled = true; btn.style.opacity = '0.6';
        } else {
            btn.addEventListener('click', () => markTopic(topicId));
        }
    });
}
function resetProgress() { if(confirm('Сбросить весь прогресс?')){ localStorage.removeItem(STORAGE_KEY); alert('Прогресс сброшен'); location.reload(); } }
function displayProgress() {
    const progress = loadProgress();
    const allTopics = getAllTopics();
    const learnedCount = Object.keys(progress).length;
    const percent = allTopics.length ? Math.round((learnedCount / allTopics.length) * 100) : 0;
    const statsDiv = document.getElementById('progress-stats');
    if(statsDiv) statsDiv.innerHTML = `<div class="card"><p>✅ Выучено тем: ${learnedCount} из ${allTopics.length}</p><div style="background:#e2d4c8; border-radius:20px; height:20px; width:100%; margin:15px 0;"><div style="background:#7c9c68; width:${percent}%; height:20px; border-radius:20px;"></div></div><p>🎯 Общий прогресс: ${percent}%</p><p>⭐ Продолжай в том же духе!</p></div>`;
}

// ========== ОЗВУЧКА ==========
function speakText(text, lang='en-US') {
    if(!window.speechSynthesis) { alert('Ваш браузер не поддерживает озвучку'); return; }
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang; utterance.rate = 0.85;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
}

// ========== ДОШКОЛЬНИКИ ==========
const alphabetData = [
    { letter: 'A', word: 'Apple', emoji: '🍎' },{ letter: 'B', word: 'Ball', emoji: '⚽' },{ letter: 'C', word: 'Cat', emoji: '🐱' },
    { letter: 'D', word: 'Dog', emoji: '🐶' },{ letter: 'E', word: 'Elephant', emoji: '🐘' },{ letter: 'F', word: 'Fish', emoji: '🐟' },
    { letter: 'G', word: 'Goat', emoji: '🐐' },{ letter: 'H', word: 'Hat', emoji: '🎩' },{ letter: 'I', word: 'Igloo', emoji: '🏠❄️' },
    { letter: 'J', word: 'Juice', emoji: '🧃' },{ letter: 'K', word: 'Kite', emoji: '🪁' },{ letter: 'L', word: 'Lion', emoji: '🦁' },
    { letter: 'M', word: 'Monkey', emoji: '🐒' },{ letter: 'N', word: 'Nest', emoji: '🪹' },{ letter: 'O', word: 'Octopus', emoji: '🐙' },
    { letter: 'P', word: 'Pig', emoji: '🐷' },{ letter: 'Q', word: 'Queen', emoji: '👑' },{ letter: 'R', word: 'Rain', emoji: '☔' },
    { letter: 'S', word: 'Sun', emoji: '☀️' },{ letter: 'T', word: 'Tiger', emoji: '🐯' },{ letter: 'U', word: 'Umbrella', emoji: '☂️' },
    { letter: 'V', word: 'Violin', emoji: '🎻' },{ letter: 'W', word: 'Whale', emoji: '🐋' },{ letter: 'X', word: 'X-ray', emoji: '🩻' },
    { letter: 'Y', word: 'Yoyo', emoji: '🪀' },{ letter: 'Z', word: 'Zebra', emoji: '🦓' }
];
const matchingItemsRaw = [
    { word: 'Cat', emoji: '🐱' },{ word: 'Dog', emoji: '🐶' },{ word: 'Sun', emoji: '☀️' },
    { word: 'Apple', emoji: '🍎' },{ word: 'Fish', emoji: '🐟' },{ word: 'Bird', emoji: '🐦' }
];
function createMatchingPairs() {
    let pairs = [];
    matchingItemsRaw.forEach(item => { pairs.push({ ...item, pairId: item.word }); pairs.push({ ...item, pairId: item.word }); });
    for (let i = pairs.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pairs[i], pairs[j]] = [pairs[j], pairs[i]]; }
    return pairs;
}
let matchingPairs = [], openedCards = [], lockBoard = false;

function renderAlphabet() {
    const area = document.getElementById('content-area');
    if(!area) return;
    let html = '<div class="alphabet-grid">';
    alphabetData.forEach(item => {
        html += `<div class="letter-card"><div class="letter">${item.letter}</div><div class="word-emoji" style="font-size:3rem;">${item.emoji}</div><div class="word">${item.word}</div><button class="speak-btn" data-word="${item.word}">🔊 Произнести</button><button class="mark-btn" data-topic="alphabet_${item.letter}">✔️ Выучил(а)</button></div>`;
    });
    html += '</div>';
    area.innerHTML = html;
    document.querySelectorAll('.speak-btn').forEach(btn => btn.addEventListener('click', e => { e.stopPropagation(); speakText(btn.getAttribute('data-word')); }));
    initMarkButtons();
}
function renderMatching() {
    const area = document.getElementById('content-area');
    if(!area) return;
    matchingPairs = createMatchingPairs();
    openedCards = [];
    lockBoard = false;
    const isMobile = window.innerWidth <= 600;
    const cols = isMobile ? 2 : 4;
    let html = `<div style="text-align:center; margin-bottom:20px;"><p>🎮 Найди пару! Нажимай на карточки, чтобы открыть их. Найди две одинаковые картинки!</p></div><div class="matching-game" style="display: grid; grid-template-columns: repeat(${cols}, 1fr); gap: 20px; max-width: 800px; margin: 20px auto;">`;
    matchingPairs.forEach((item, idx) => {
        html += `<div class="matching-card" data-idx="${idx}" data-word="${item.word}" data-pairid="${item.pairId}" style="width:100%; aspect-ratio:1/1; background:#f5ede2; border-radius:20px; cursor:pointer; display:flex; flex-direction:column; align-items:center; justify-content:center; box-shadow:0 4px 8px rgba(0,0,0,0.1); border:3px solid #e2d4c4; padding:10px; position:relative;"><div class="card-front" style="display:flex; flex-direction:column; align-items:center;"><span class="card-question" style="font-size:3rem;">❓</span><span style="font-size:0.8rem; margin-top:10px;">Нажми, чтобы открыть</span></div><div class="card-back" style="display:none; flex-direction:column; align-items:center; width:100%;"><span class="card-emoji" style="font-size:3rem;">${item.emoji}</span><span class="card-word" style="font-size:1rem; margin:5px 0; font-weight:bold;">${item.word}</span><button class="speak-card-btn" data-word="${item.word}" style="background:#e8dccc; border:none; border-radius:30px; padding:5px 12px; margin-top:8px; cursor:pointer; font-size:0.8rem;">🔊 Произнести</button></div></div>`;
    });
    html += '</div><div class="result-message" id="matching-result" style="margin-top:25px; font-size:1.3rem; text-align:center; font-weight:bold;"></div>';
    area.innerHTML = html;
    const handleResize = () => { const game = document.querySelector('.matching-game'); if(game){ const newCols = window.innerWidth<=600?2:4; game.style.gridTemplateColumns = `repeat(${newCols}, 1fr)`; } };
    window.addEventListener('resize', handleResize);
    function attachSpeak(card){ const btn = card.querySelector('.speak-card-btn'); if(btn) btn.addEventListener('click', e=>{ e.stopPropagation(); speakText(btn.getAttribute('data-word')); }); }
    document.querySelectorAll('.matching-card').forEach((card, idx) => {
        const front = card.querySelector('.card-front'), back = card.querySelector('.card-back'), word = card.getAttribute('data-word');
        front.style.display='flex'; back.style.display='none';
        card.addEventListener('click', (e) => {
            if(e.target.classList.contains('speak-card-btn')) return;
            if(lockBoard) return;
            if(openedCards.includes(idx)){ speakText(word); return; }
            front.style.display='none'; back.style.display='flex'; attachSpeak(card);
            openedCards.push(idx);
            if(openedCards.length===2){
                lockBoard=true;
                const card1 = document.querySelector(`.matching-card[data-idx="${openedCards[0]}"]`), card2 = document.querySelector(`.matching-card[data-idx="${openedCards[1]}"]`);
                const w1=matchingPairs[openedCards[0]].word, w2=matchingPairs[openedCards[1]].word, resultDiv=document.getElementById('matching-result');
                if(w1===w2){
                    resultDiv.innerHTML='✅ Правильно! Молодец! 🎉 Нашёл(ла) пару!'; resultDiv.style.color='#2c5e2a';
                    markTopic(`matching_${w1.toLowerCase()}`);
                    card1.style.opacity='0.5'; card2.style.opacity='0.5'; card1.style.cursor='default'; card2.style.cursor='default';
                    card1.style.pointerEvents='none'; card2.style.pointerEvents='none';
                    openedCards=[]; lockBoard=false;
                    setTimeout(()=>{ if(resultDiv.innerHTML.includes('Правильно')) resultDiv.innerHTML=''; },1500);
                } else {
                    resultDiv.innerHTML='❌ Неправильно! Это не пара. Запомни картинки и попробуй ещё!'; resultDiv.style.color='#c44';
                    setTimeout(()=>{
                        const c1=document.querySelector(`.matching-card[data-idx="${openedCards[0]}"]`), c2=document.querySelector(`.matching-card[data-idx="${openedCards[1]}"]`);
                        if(c1&&c2){ c1.querySelector('.card-front').style.display='flex'; c1.querySelector('.card-back').style.display='none'; c2.querySelector('.card-front').style.display='flex'; c2.querySelector('.card-back').style.display='none'; }
                        openedCards=[]; lockBoard=false;
                        if(resultDiv.innerHTML.includes('Неправильно')) resultDiv.innerHTML='';
                    },1000);
                }
            }
        });
    });
}
function switchPreschoolMode(mode) { if(mode==='alphabet') renderAlphabet(); else if(mode==='matching') renderMatching(); }
function initPreschoolPage() {
    const btns = document.querySelectorAll('.mode-btn');
    if(!btns.length) return;
    btns.forEach(btn => btn.addEventListener('click',()=>{ btns.forEach(b=>b.classList.remove('active')); btn.classList.add('active'); switchPreschoolMode(btn.getAttribute('data-mode')); }));
    switchPreschoolMode('alphabet');
}

// ========== 1-4 КЛАССЫ ==========
const gradeData = {
    family: [{word:"mother",translation:"мама",emoji:"👩"},{word:"father",translation:"папа",emoji:"👨"},{word:"brother",translation:"брат",emoji:"👦"},{word:"sister",translation:"сестра",emoji:"👧"},{word:"grandmother",translation:"бабушка",emoji:"👵"},{word:"grandfather",translation:"дедушка",emoji:"👴"}],
    numbers: [{word:"one",translation:"один",emoji:"1️⃣"},{word:"two",translation:"два",emoji:"2️⃣"},{word:"three",translation:"три",emoji:"3️⃣"},{word:"four",translation:"четыре",emoji:"4️⃣"},{word:"five",translation:"пять",emoji:"5️⃣"},{word:"six",translation:"шесть",emoji:"6️⃣"},{word:"seven",translation:"семь",emoji:"7️⃣"},{word:"eight",translation:"восемь",emoji:"8️⃣"},{word:"nine",translation:"девять",emoji:"9️⃣"},{word:"ten",translation:"десять",emoji:"🔟"}],
    animals: [{word:"cat",translation:"кошка",emoji:"🐱"},{word:"dog",translation:"собака",emoji:"🐶"},{word:"bird",translation:"птица",emoji:"🐦"},{word:"fish",translation:"рыба",emoji:"🐟"},{word:"rabbit",translation:"кролик",emoji:"🐰"},{word:"horse",translation:"лошадь",emoji:"🐴"}],
    house: [{word:"table",translation:"стол",emoji:"🪑"},{word:"chair",translation:"стул",emoji:"🪑"},{word:"bed",translation:"кровать",emoji:"🛏️"},{word:"lamp",translation:"лампа",emoji:"💡"},{word:"window",translation:"окно",emoji:"🪟"},{word:"door",translation:"дверь",emoji:"🚪"}]
};
let currentGradeTopic = "family", currentGradeMode = "study";

function renderStudyMode(topic) {
    const items = gradeData[topic];
    if(!items) return;
    let html = `<div style="text-align:center; margin-bottom:20px;"><p>📖 Изучай слова: смотри на картинку, слушай произношение и запоминай перевод.</p></div><div class="study-cards" style="display:flex; flex-wrap:wrap; gap:20px; justify-content:center;">`;
    items.forEach(item => {
        const learned = isTopicLearned(`grade_${topic}_${item.word}`);
        html += `<div class="study-card" style="background:#fffef7; border-radius:24px; width:180px; padding:15px; text-align:center; box-shadow:0 6px 12px rgba(0,0,0,0.08); border:1px solid #e2d4c4; ${learned?'opacity:0.7;':''}"><div style="font-size:3rem;">${item.emoji}</div><div style="font-size:1.8rem; font-weight:bold; margin:10px 0;">${item.word}</div><div style="font-size:1.2rem; color:#6b5a48;">${item.translation}</div><button class="speak-study-btn" data-word="${item.word}" style="background:#e8dccc; border:none; border-radius:30px; padding:8px 16px; margin-top:12px; cursor:pointer;">🔊 Произнести</button><button class="mark-btn" data-topic="grade_${topic}_${item.word}" style="background:#d9e0c5; border:none; border-radius:30px; padding:8px 16px; margin-top:8px; cursor:pointer; width:100%;">${learned?'✅ Выучено':'✔️ Выучил(а)'}</button></div>`;
    });
    html += `</div><div style="text-align:center; margin-top:30px;"><button id="mark-topic-learned-study" class="btn" data-topic="${topic}">📚 Отметить тему "${getTopicName(topic)}" выученной</button></div>`;
    const area = document.getElementById('content-area');
    if(area) area.innerHTML = html;
    document.querySelectorAll('.speak-study-btn').forEach(btn => btn.addEventListener('click', e => { e.stopPropagation(); speakText(btn.getAttribute('data-word')); }));
    initMarkButtons();
    const markBtn = document.getElementById('mark-topic-learned-study');
    if(markBtn){
        markBtn.addEventListener('click',()=>{
            const allWords = gradeData[topic].map(item=>`grade_${topic}_${item.word}`);
            const progress = loadProgress();
            if(allWords.every(key=>progress[key])){
                markTopic(`grade_topic_${topic}`);
                alert(`🎉 Тема "${getTopicName(topic)}" отмечена как выученная!`);
                markBtn.disabled=true; markBtn.textContent='✅ Тема выучена'; markBtn.style.opacity='0.6';
            } else alert('🔍 Сначала отметь все слова как выученные (нажми кнопку "Выучил(а)" на каждой карточке).');
        });
        if(isTopicLearned(`grade_topic_${topic}`)){ markBtn.disabled=true; markBtn.textContent='✅ Тема выучена'; markBtn.style.opacity='0.6'; }
    }
}
function renderGameMode(topic) {
    const items = gradeData[topic];
    if(!items) return;
    const shuffledItems = [...items];
    for(let i=shuffledItems.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [shuffledItems[i],shuffledItems[j]]=[shuffledItems[j],shuffledItems[i]]; }
    let html = `<div class="grade-instruction" style="text-align:center; margin:15px 0;"><p>🎮 Нажми на слово, а потом на картинку, чтобы соединить их!</p></div><div class="grade-game"><div class="words-column"><h3>📖 Английские слова</h3><div class="grade-words-list">`;
    items.forEach((item,idx)=>{ html+=`<div class="grade-word-card" data-word="${item.word}" data-word-idx="${idx}"><span class="word-text">${item.word}</span><button class="speak-word-btn" data-word="${item.word}">🔊</button></div>`; });
    html+=`</div></div><div class="pictures-column"><h3>🖼️ Картинки (смайлики)</h3><div class="grade-pictures-list">`;
    shuffledItems.forEach((item,idx)=>{ html+=`<div class="grade-picture-card" data-word="${item.word}" data-pic-idx="${idx}"><span class="picture-emoji" style="font-size:3rem;">${item.emoji}</span><div class="picture-label">${item.translation}</div></div>`; });
    html+=`</div></div></div><div class="result-message" id="grade-result" style="margin-top:20px; text-align:center; font-weight:bold;"></div><div class="topic-complete-btn"><button id="mark-topic-learned-game" class="btn" data-topic="${topic}">📚 Я выучил(а) эту тему</button></div>`;
    const area = document.getElementById('content-area');
    if(area) area.innerHTML = html;
    let selectedWord = null;
    document.querySelectorAll('.grade-word-card').forEach(card=>{
        card.addEventListener('click',e=>{
            if(e.target.classList.contains('speak-word-btn')) return;
            document.querySelectorAll('.grade-word-card').forEach(c=>c.classList.remove('selected'));
            card.classList.add('selected');
            selectedWord = { word: card.getAttribute('data-word'), element: card };
        });
    });
    document.querySelectorAll('.grade-picture-card').forEach(pic=>{
        pic.addEventListener('click',()=>{
            if(!selectedWord){ document.getElementById('grade-result').innerHTML='⚠️ Сначала выбери слово!'; setTimeout(()=>{ if(document.getElementById('grade-result').innerHTML==='⚠️ Сначала выбери слово!') document.getElementById('grade-result').innerHTML=''; },1200); return; }
            const expected = selectedWord.word, actual = pic.getAttribute('data-word'), resultDiv = document.getElementById('grade-result');
            if(expected===actual){
                resultDiv.innerHTML='✅ Правильно! Молодец! 🎉'; resultDiv.style.color='#2c5e2a';
                markTopic(`grade_${topic}_${expected}`);
                selectedWord.element.style.opacity='0.6'; pic.style.opacity='0.6';
                selectedWord.element.classList.remove('selected'); selectedWord=null;
            } else {
                resultDiv.innerHTML=`❌ Неправильно! "${selectedWord.word}" не подходит к этой картинке. Попробуй ещё!`; resultDiv.style.color='#c44';
                selectedWord.element.classList.remove('selected'); selectedWord=null;
                setTimeout(()=>{ if(resultDiv.innerHTML.includes('Неправильно')) resultDiv.innerHTML=''; },1800);
            }
        });
    });
    document.querySelectorAll('.speak-word-btn').forEach(btn=>btn.addEventListener('click',e=>{ e.stopPropagation(); speakText(btn.getAttribute('data-word')); }));
    const markBtn = document.getElementById('mark-topic-learned-game');
    if(markBtn){
        markBtn.addEventListener('click',()=>{
            const allWords = gradeData[topic].map(item=>`grade_${topic}_${item.word}`);
            const progress = loadProgress();
            if(allWords.every(key=>progress[key])){
                markTopic(`grade_topic_${topic}`);
                alert(`🎉 Тема "${getTopicName(topic)}" отмечена как выученная!`);
                markBtn.disabled=true; markBtn.textContent='✅ Тема выучена'; markBtn.style.opacity='0.6';
            } else alert('🔍 Сначала сопоставь все слова с картинками!');
        });
        if(isTopicLearned(`grade_topic_${topic}`)){ markBtn.disabled=true; markBtn.textContent='✅ Тема выучена'; markBtn.style.opacity='0.6'; }
    }
}
function getTopicName(topicKey) { const names={ family:'Семья', numbers:'Числительные', animals:'Животные', house:'Предметы в доме' }; return names[topicKey]||topicKey; }
function switchGradeTopic(topic) { currentGradeTopic=topic; if(currentGradeMode==='study') renderStudyMode(topic); else renderGameMode(topic); }
function switchGradeMode(mode) { currentGradeMode=mode; const study=document.getElementById('study-mode-btn'), game=document.getElementById('game-mode-btn'); if(study&&game){ if(mode==='study'){ study.classList.add('active-mode'); game.classList.remove('active-mode'); } else { game.classList.add('active-mode'); study.classList.remove('active-mode'); } } switchGradeTopic(currentGradeTopic); }
function initGradesPage() {
    document.querySelectorAll('.mode-buttons .mode-btn').forEach(btn=>btn.addEventListener('click',()=>{ document.querySelectorAll('.mode-buttons .mode-btn').forEach(b=>b.classList.remove('active')); btn.classList.add('active'); switchGradeTopic(btn.getAttribute('data-topic')); }));
    const studyBtn=document.getElementById('study-mode-btn'), gameBtn=document.getElementById('game-mode-btn');
    if(studyBtn&&gameBtn){ studyBtn.addEventListener('click',()=>switchGradeMode('study')); gameBtn.addEventListener('click',()=>switchGradeMode('game')); }
    currentGradeMode='study'; renderStudyMode('family');
}

// ========== НОВЫЙ МОДУЛЬ ИЗУЧЕНИЯ ВРЕМЁН ==========
const tensesTheory = {
    present_simple: {
        name: "Present Simple (настоящее простое)",
        formula: "V (для I/you/we/they) или V-s (для he/she/it)",
        examples: ["I play football every day.", "She plays tennis on Sundays.", "They go to school by bus."],
        keywords: "always, usually, often, sometimes, never, every day, on Mondays",
        explanation: "Используется для выражения обычных, регулярных действий, фактов, привычек.",
        exercise: { sentence: "He _____ (work) in an office.", answer: "works" }
    },
    present_continuous: {
        name: "Present Continuous (настоящее длительное)",
        formula: "am/is/are + V-ing",
        examples: ["I am reading a book now.", "She is cooking dinner at the moment.", "They are playing football right now."],
        keywords: "now, at the moment, today, currently, Look! Listen!",
        explanation: "Используется для действий, происходящих в момент речи, или временных ситуаций.",
        exercise: { sentence: "Look! The cat _____ (sleep) on the sofa.", answer: "is sleeping" }
    },
    past_simple: {
        name: "Past Simple (прошедшее простое)",
        formula: "V-ed (правильные) или вторая форма (неправильные)",
        examples: ["I visited my grandma yesterday.", "She bought a new car last week.", "We went to the cinema on Sunday."],
        keywords: "yesterday, last week, last month, ago, in 2010",
        explanation: "Используется для завершённых действий в прошлом.",
        exercise: { sentence: "I _____ (see) a great film yesterday.", answer: "saw" }
    },
    past_continuous: {
        name: "Past Continuous (прошедшее длительное)",
        formula: "was/were + V-ing",
        examples: ["I was watching TV at 8 pm yesterday.", "They were playing football when I came."],
        keywords: "at 5 o'clock yesterday, while, when",
        explanation: "Используется для действий, которые длились в определённый момент в прошлом.",
        exercise: { sentence: "At 7 pm yesterday, I _____ (have) dinner.", answer: "was having" }
    },
    future_simple: {
        name: "Future Simple (будущее простое)",
        formula: "will + V",
        examples: ["I will call you tomorrow.", "She will be a doctor in the future.", "They will travel to London next year."],
        keywords: "tomorrow, next week, next year, in the future, soon",
        explanation: "Используется для предсказаний, обещаний, спонтанных решений, действий в будущем.",
        exercise: { sentence: "I think it _____ (rain) tomorrow.", answer: "will rain" }
    },
    present_perfect: {
        name: "Present Perfect (настоящее совершенное)",
        formula: "have/has + V₃ (причастие прошедшего времени)",
        examples: ["I have already finished my homework.", "She has never been to Paris.", "They have lived here for 10 years."],
        keywords: "already, just, ever, never, yet, since, for",
        explanation: "Используется для действий, которые произошли в прошлом, но имеют связь с настоящим (результат, опыт, незаконченный период).",
        exercise: { sentence: "I _____ (already / see) this movie.", answer: "have already seen" }
    }
};
let currentTense = "present_simple";

function renderTenseTheory(tenseKey) {
    const theory = tensesTheory[tenseKey];
    if (!theory) return;
    const theoryDiv = document.getElementById('theory-block');
    if (theoryDiv) {
        theoryDiv.innerHTML = `
            <div class="theory-title">📘 ${theory.name}</div>
            <div class="theory-formula">Формула: ${theory.formula}</div>
            <div class="theory-examples">
                <strong>Примеры:</strong>
                ${theory.examples.map(ex => `<p>🔹 ${ex}</p>`).join('')}
            </div>
            <p><strong>Ключевые слова:</strong> ${theory.keywords}</p>
            <p><strong>Объяснение:</strong> ${theory.explanation}</p>
        `;
    }
    renderTenseExercise(tenseKey);
}
function renderTenseExercise(tenseKey) {
    const theory = tensesTheory[tenseKey];
    if (!theory) return;
    const exerciseDiv = document.getElementById('exercise-block');
    if (exerciseDiv) {
        exerciseDiv.innerHTML = `
            <h3>✏️ Упражнение для закрепления</h3>
            <div class="exercise-sentence">${theory.exercise.sentence}</div>
            <input type="text" id="exercise-answer" class="exercise-input" placeholder="Введите правильную форму">
            <button id="check-exercise" class="btn">Проверить</button>
            <div id="exercise-feedback" class="exercise-feedback"></div>
        `;
        const checkBtn = document.getElementById('check-exercise');
        if (checkBtn) {
            checkBtn.addEventListener('click', () => {
                const userAnswer = document.getElementById('exercise-answer').value.trim().toLowerCase();
                const correctAnswer = theory.exercise.answer.toLowerCase();
                const feedbackDiv = document.getElementById('exercise-feedback');
                if (userAnswer === correctAnswer) {
                    feedbackDiv.innerHTML = '✅ Правильно! Ты отлично усвоил это время.';
                    feedbackDiv.style.color = '#2c5e2a';
                    markTopic(`tense_${tenseKey}`);
                } else {
                    feedbackDiv.innerHTML = `❌ Неправильно. Правильный ответ: "${theory.exercise.answer}". Попробуй ещё раз.`;
                    feedbackDiv.style.color = '#c44';
                }
            });
        }
    }
}
function initTensesStudy() {
    const tenseBtns = document.querySelectorAll('.tense-btn');
    if (tenseBtns.length) {
        tenseBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                tenseBtns.forEach(b => b.classList.remove('active-tense'));
                btn.classList.add('active-tense');
                const tense = btn.getAttribute('data-tense');
                currentTense = tense;
                renderTenseTheory(tense);
            });
        });
        const firstBtn = document.querySelector('.tense-btn');
        if (firstBtn) {
            firstBtn.classList.add('active-tense');
            currentTense = firstBtn.getAttribute('data-tense');
            renderTenseTheory(currentTense);
        }
    }
}

// ========== СТАРАЯ ТРЕНИРОВКА (ВЫБОР ВРЕМЕНИ) ==========
const tensesQuestions = [
    { sentence: "She usually _____ (walk) to school.", correct: "present_simple", explanation: "Действие происходит обычно, регулярно. Present Simple для фактов и привычек." },
    { sentence: "Look! They _____ (play) football now.", correct: "present_continuous", explanation: "Действие происходит в момент речи, слово 'now' и восклицание 'Look!'." },
    { sentence: "I _____ (see) a very interesting film yesterday.", correct: "past_simple", explanation: "Действие завершилось в прошлом, есть слово 'yesterday'." },
    { sentence: "At 6 pm yesterday, I _____ (have) dinner.", correct: "past_continuous", explanation: "Указан конкретный момент в прошлом — длительное действие." },
    { sentence: "He _____ (finish) his project by next week.", correct: "future_simple", explanation: "Действие произойдёт в будущем, указано 'next week'." },
    { sentence: "I _____ (already / see) this movie.", correct: "present_perfect", explanation: "Слово 'already' указывает на Present Perfect." }
];
let currentQuestionIndex = 0, correctAnswers = 0, totalAnswered = 0;

function loadTensesQuestion(index) {
    const q = tensesQuestions[index];
    if (!q) return;
    document.getElementById('sentence-display').innerHTML = q.sentence;
    document.getElementById('tense-select').value = '';
    document.getElementById('feedback').innerHTML = '';
    document.getElementById('feedback').className = 'feedback';
}
function checkTensesAnswer() {
    const selected = document.getElementById('tense-select').value;
    const question = tensesQuestions[currentQuestionIndex];
    if (!selected) {
        document.getElementById('feedback').innerHTML = 'Пожалуйста, выберите время.';
        document.getElementById('feedback').className = 'feedback wrong';
        return;
    }
    const isCorrect = (selected === question.correct);
    totalAnswered++;
    if (isCorrect) correctAnswers++;
    document.getElementById('correct-count').innerText = correctAnswers;
    document.getElementById('total-count').innerText = totalAnswered;
    let feedbackHtml = '';
    if (isCorrect) feedbackHtml += '<p>✅ <strong>Правильно!</strong> Отлично!</p>';
    else {
        const correctName = document.querySelector(`#tense-select option[value="${question.correct}"]`).innerText;
        feedbackHtml += `<p>❌ <strong>Неправильно.</strong> Правильный ответ: ${correctName}.</p>`;
    }
    feedbackHtml += `<p><strong>📖 Объяснение:</strong> ${question.explanation}</p>`;
    const feedbackDiv = document.getElementById('feedback');
    feedbackDiv.innerHTML = feedbackHtml;
    feedbackDiv.className = `feedback ${isCorrect ? 'correct' : 'wrong'}`;
}
function nextTensesQuestion() {
    currentQuestionIndex = (currentQuestionIndex + 1) % tensesQuestions.length;
    loadTensesQuestion(currentQuestionIndex);
}
function initTensesPage() {
    initTensesStudy();
    if (document.getElementById('training-question')) {
        loadTensesQuestion(0);
        document.getElementById('check-answer').addEventListener('click', checkTensesAnswer);
        document.getElementById('next-question').addEventListener('click', nextTensesQuestion);
    }
}

// ========== НЕПРАВИЛЬНЫЕ ГЛАГОЛЫ (45) ==========
const irregularVerbs = [
    { infinitive:"be", past:"was/were", translation:"быть" },{ infinitive:"become", past:"became", translation:"становиться" },{ infinitive:"begin", past:"began", translation:"начать" },
    { infinitive:"break", past:"broke", translation:"ломать" },{ infinitive:"build", past:"built", translation:"строить" },{ infinitive:"buy", past:"bought", translation:"купить" },
    { infinitive:"can", past:"could", translation:"мочь, уметь" },{ infinitive:"come", past:"came", translation:"приходить" },{ infinitive:"cut", past:"cut", translation:"резать" },
    { infinitive:"do", past:"did", translation:"делать" },{ infinitive:"drink", past:"drank", translation:"пить" },{ infinitive:"drive", past:"drove", translation:"ехать, водить" },
    { infinitive:"eat", past:"ate", translation:"кушать, есть" },{ infinitive:"fall", past:"fell", translation:"падать" },{ infinitive:"find", past:"found", translation:"найти" },
    { infinitive:"fly", past:"flew", translation:"летать" },{ infinitive:"get", past:"got", translation:"получать" },{ infinitive:"give", past:"gave", translation:"давать" },
    { infinitive:"go", past:"went", translation:"идти, уходить" },{ infinitive:"hear", past:"heard", translation:"слышать" },{ infinitive:"know", past:"knew", translation:"знать" },
    { infinitive:"leave", past:"left", translation:"оставить" },{ infinitive:"lose", past:"lost", translation:"терять, проигрывать" },{ infinitive:"make", past:"made", translation:"делать" },
    { infinitive:"meet", past:"met", translation:"встретить" },{ infinitive:"pay", past:"paid", translation:"платить" },{ infinitive:"put", past:"put", translation:"класть, ставить" },
    { infinitive:"read", past:"read", translation:"читать" },{ infinitive:"ride", past:"rode", translation:"ездить верхом" },{ infinitive:"run", past:"ran", translation:"бегать" },
    { infinitive:"say", past:"said", translation:"говорить, сказать" },{ infinitive:"see", past:"saw", translation:"видеть" },{ infinitive:"sit", past:"sat", translation:"сидеть" },
    { infinitive:"sleep", past:"slept", translation:"спать" },{ infinitive:"speak", past:"spoke", translation:"говорить" },{ infinitive:"spend", past:"spent", translation:"тратить, проводить" },
    { infinitive:"stand", past:"stood", translation:"стоять" },{ infinitive:"swim", past:"swam", translation:"плыть" },{ infinitive:"take", past:"took", translation:"взять, брать" },
    { infinitive:"tell", past:"told", translation:"рассказывать, сказать" },{ infinitive:"think", past:"thought", translation:"думать" },{ infinitive:"understand", past:"understood", translation:"понимать" },
    { infinitive:"wear", past:"wore", translation:"носить (одежду)" },{ infinitive:"win", past:"won", translation:"выигрывать" },{ infinitive:"write", past:"wrote", translation:"писать" }
];
let currentVerbIndex=0, verbCorrect=0, verbTotal=0;
function loadVerbQuestion(idx){ const v=irregularVerbs[idx]; if(v){ document.getElementById('verb-infinitive').innerText=v.infinitive; document.getElementById('verb-input').value=''; document.getElementById('verb-feedback').innerHTML=''; document.getElementById('verb-feedback').className=''; } }
function checkVerbAnswer(){
    const user=document.getElementById('verb-input').value.trim().toLowerCase(), v=irregularVerbs[currentVerbIndex];
    let correct=v.past.toLowerCase();
    let isCorrect=(user===correct);
    if(v.past.includes('/')){ const forms=v.past.split('/').map(f=>f.trim().toLowerCase()); isCorrect=forms.includes(user); }
    verbTotal++; if(isCorrect) verbCorrect++;
    document.getElementById('verb-correct-count').innerText=verbCorrect; document.getElementById('verb-total-count').innerText=verbTotal;
    const fb=document.getElementById('verb-feedback');
    if(isCorrect){ fb.innerHTML=`<p>✅ Правильно! Вторая форма "${v.infinitive}" — ${v.past}.</p>`; fb.className='feedback correct'; markTopic(`verb_${v.infinitive}`); }
    else{ fb.innerHTML=`<p>❌ Неправильно. Правильная вторая форма: ${v.past}. Попробуй ещё раз!</p>`; fb.className='feedback wrong'; }
}
function nextVerbQuestion(){ currentVerbIndex=(currentVerbIndex+1)%irregularVerbs.length; loadVerbQuestion(currentVerbIndex); }
function initVerbsPage(){ if(!document.getElementById('verb-training')) return; loadVerbQuestion(0); document.getElementById('check-verb').addEventListener('click',checkVerbAnswer); document.getElementById('next-verb').addEventListener('click',nextVerbQuestion); }

// ========== ИГРУШКИ ==========
function createFloatingToys(){
    const container=document.querySelector('.floating-toys');
    if(!container) return;
    const toys=['🐻','🐱','🐶','🎈','⭐','🧸','🐼','🐨','🐸','🐧','🦄','🍭','🌈','🐥','🐞','🪁'];
    for(let i=0;i<14;i++){
        const toy=document.createElement('div');
        toy.className='toy';
        toy.textContent=toys[Math.floor(Math.random()*toys.length)];
        toy.style.left=Math.random()*90+'%';
        toy.style.top=Math.random()*80+'%';
        toy.style.animationDelay=Math.random()*5+'s';
        toy.style.fontSize=(2+Math.random()*2)+'rem';
        toy.addEventListener('click',e=>{
            e.stopPropagation();
            toy.style.transform='scale(1.5) rotate(20deg)';
            setTimeout(()=>{ toy.style.transform=''; },300);
            try{
                const ctx=new (window.AudioContext||window.webkitAudioContext)();
                const osc=ctx.createOscillator(), gain=ctx.createGain();
                osc.connect(gain); gain.connect(ctx.destination);
                osc.frequency.value=880; gain.gain.value=0.2;
                osc.start(); gain.gain.exponentialRampToValueAtTime(0.00001,ctx.currentTime+0.5);
                osc.stop(ctx.currentTime+0.5);
            }catch(e){}
        });
        container.appendChild(toy);
    }
}

// ========== ЗАПУСК ==========
document.addEventListener('DOMContentLoaded',()=>{
    initMarkButtons();
    if(document.getElementById('progress-stats')){ displayProgress(); const resetBtn=document.getElementById('reset-progress'); if(resetBtn) resetBtn.addEventListener('click',resetProgress); }
    if(document.querySelector('.mode-buttons') && document.body.classList.contains('page-preschool')) initPreschoolPage();
    if(document.querySelector('.mode-buttons') && document.body.classList.contains('page-grades')) initGradesPage();
    if(document.getElementById('training-question') || document.querySelector('.tense-btn')) initTensesPage();
    if(document.getElementById('verb-training')) initVerbsPage();
    if(document.body.classList.contains('page-index')) createFloatingToys();
});