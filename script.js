let currentQuestions = [];
let currentIndex = 0;
let scores = []; // Теперь это массив оценок

// Запуск теста
function startQuiz() {
    const allQuestions = [...type1Questions, ...type2Questions, ...type3Questions];
    
    currentQuestions = allQuestions
        .sort(() => Math.random() - 0.5)
        .slice(0, 35);
    
    currentIndex = 0;
    scores = new Array(35).fill(0); // Заполняем массив 35 нулями

    document.getElementById('start-screen').classList.add('hidden');
    document.getElementById('result-screen').classList.add('hidden');
    document.getElementById('quiz-container').classList.remove('hidden');
    
    showQuestion();
}

// Отображение текущего вопроса
function showQuestion() {
    const q = currentQuestions[currentIndex];
    const box = document.getElementById('question-box');
    
    // Прячем обе кнопки навигации
    document.getElementById('next-btn').classList.add('hidden');
    document.getElementById('retry-btn').classList.add('hidden');
    
    box.innerHTML = ''; 
    document.getElementById('progress').innerText = `Вопрос ${currentIndex + 1} из 35 (ID: ${q.id})`;

    if (q.type === 1) renderType1(q, box);
    else if (q.type === 2) renderType2(q, box);
    else if (q.type === 3) renderType3(q, box);
}

// Функция для показа кнопок управления
function showNavigationControls() {
    document.getElementById('next-btn').classList.remove('hidden');
    document.getElementById('retry-btn').classList.remove('hidden');
}

// --- ТИП 1 ---
function renderType1(q, container) {
    const qText = document.createElement('p');
    qText.className = 'question-text';
    qText.innerText = q.question;
    container.appendChild(qText);

    // Создаем массив объектов и перемешиваем его
    let shuffledOptions = q.options.map((opt, i) => ({ text: opt, originalIndex: i }));
    shuffledOptions.sort(() => Math.random() - 0.5);

    shuffledOptions.forEach((opt) => {
        const btn = document.createElement('button');
        btn.className = 'answer-btn';
        btn.innerText = opt.text;
        btn.dataset.index = opt.originalIndex; // Сохраняем оригинальный индекс

        btn.onclick = () => {
            const allBtns = container.querySelectorAll('.answer-btn');
            allBtns.forEach(b => b.disabled = true);
            
            if (opt.originalIndex === q.correct) {
                btn.classList.add('correct');
                scores[currentIndex] = 1; 
            } else {
                btn.classList.add('wrong');
                // Ищем правильную кнопку по data-index и подсвечиваем её
                const correctBtn = Array.from(allBtns).find(b => parseInt(b.dataset.index) === q.correct);
                if (correctBtn) correctBtn.classList.add('correct');
                scores[currentIndex] = 0; 
            }
            showNavigationControls();
        };
        container.appendChild(btn);
    });
}

// --- ТИП 2 ---
function renderType2(q, container) {
    container.innerHTML += `<p class="question-text">${q.question}</p>`;
    const table = document.createElement('div');
    table.className = 'matching-table';

    // Перемешиваем варианты для выпадающего списка
    let shuffledRight = q.right.map((text, i) => ({ text: text, originalIndex: i }));
    shuffledRight.sort(() => Math.random() - 0.5);

    q.left.forEach((text, i) => {
        const row = document.createElement('div');
        row.className = 'matching-row';
        row.innerHTML = `
            <span>${text}</span>
            <select id="match-${i}">
                <option value="">-- выбрать --</option>
                ${shuffledRight.map(r => `<option value="${r.originalIndex}">${r.text}</option>`).join('')}
            </select>
        `;
        table.appendChild(row);
    });
    container.appendChild(table);

    const checkBtn = document.createElement('button');
    checkBtn.innerText = 'Проверить';
    checkBtn.className = 'action-btn';
    checkBtn.onclick = () => {
        let isAllCorrect = true;
        q.left.forEach((_, i) => {
            const sel = document.getElementById(`match-${i}`);
            if (parseInt(sel.value) === q.correct[i]) {
                sel.classList.add('correct-input');
            } else {
                sel.classList.add('wrong-input');
                isAllCorrect = false;
            }
            sel.disabled = true;
        });
        
        scores[currentIndex] = isAllCorrect ? 1 : 0; 
        checkBtn.remove();
        showNavigationControls();
    };
    container.appendChild(checkBtn);
}

// --- ТИП 3 ---
function renderType3(q, container) {
    container.innerHTML += `<p class="question-text">${q.question}</p>`;

    const answerArea = document.createElement('div');
    answerArea.className = 'answer-area';
    answerArea.id = 'answer-area';
    
    const wordsPool = document.createElement('div');
    wordsPool.className = 'words-pool';
    wordsPool.id = 'words-pool';

    // Перемешиваем слова перед выводом на экран
    let shuffledElements = q.elements.map((word, i) => ({ word: word, originalIndex: i }));
    shuffledElements.sort(() => Math.random() - 0.5);

    shuffledElements.forEach((item) => {
        const btn = document.createElement('button');
        btn.className = 'word-btn';
        btn.innerText = item.word;
        btn.dataset.index = item.originalIndex; 

        btn.onclick = function() {
            if (this.parentElement.id === 'words-pool') {
                answerArea.appendChild(this);
            } else {
                wordsPool.appendChild(this);
            }
        };
        wordsPool.appendChild(btn);
    });

    container.appendChild(answerArea);
    container.appendChild(wordsPool);

    const checkBtn = document.createElement('button');
    checkBtn.innerText = 'Проверить';
    checkBtn.className = 'action-btn';
    
    checkBtn.onclick = () => {
        const selectedBtns = Array.from(answerArea.children);
        
        if (selectedBtns.length !== q.elements.length) {
            alert("Пожалуйста, используйте все слова, чтобы составить предложение!");
            return;
        }

        const userOrder = selectedBtns.map(b => parseInt(b.dataset.index));
        const isCorrect = JSON.stringify(userOrder) === JSON.stringify(q.correct);

        selectedBtns.forEach((btn, i) => {
            btn.disabled = true; 
            if (userOrder[i] === q.correct[i]) {
                btn.classList.add('correct');
            } else {
                btn.classList.add('wrong');   
            }
        });
        
        if (isCorrect) {
            answerArea.classList.add('correct-box');
            scores[currentIndex] = 1; 
        } else {
            answerArea.classList.add('wrong-box');
            scores[currentIndex] = 0; 
            const correctText = q.correct.map(i => q.elements[i]).join(' ');
            container.innerHTML += `<p class="correction-text"><strong>Правильный порядок:</strong><br>${correctText}</p>`;
        }

        checkBtn.remove();
        showNavigationControls();
    };
    container.appendChild(checkBtn);
}

// Функция сброса текущего вопроса
function retryQuestion() {
    scores[currentIndex] = 0; // Страховочное обнуление балла
    showQuestion(); // Перерисовываем интерфейс вопроса заново
}

// Переход к следующему
function nextQuestion() {
    currentIndex++;
    if (currentIndex < currentQuestions.length) {
        showQuestion();
    } else {
        showResults();
    }
}

// Финальный экран
function showResults() {
    document.getElementById('quiz-container').classList.add('hidden');
    const resultScreen = document.getElementById('result-screen');
    resultScreen.classList.remove('hidden');
    
    // Считаем итоговый балл, суммируя массив scores
    const totalScore = scores.reduce((sum, val) => sum + val, 0);
    const percent = Math.round((totalScore / 35) * 100);
    
    document.getElementById('stat').innerHTML = `
        <div class="score-circle">${totalScore} / 35</div>
        <p>Правильных ответов: ${percent}%</p>
        <p>${percent >= 70 ? "🔥 Отличный результат!" : "📚 Стоит еще попрактиковаться"}</p>
    `;
}