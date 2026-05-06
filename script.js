const GameLogic = {
    score: 0,
    questionCount: 0,
    totalQuestions: 10,
    currentMode: '',
    allCountries: [],
    
    // إعدادات لوحة الشرف
    studentName: "رؤى ياسين الخلف", 
    teacherName: "د. فاضل سليمان",

    arabLeagueCodes: ['DZA', 'BHR', 'COM', 'DJI', 'EGY', 'IRQ', 'JOR', 'KWT', 'LBN', 'LBY', 'MRT', 'MAR', 'OMN', 'PSE', 'QAT', 'SAU', 'SOM', 'SDN', 'SYR', 'TUN', 'ARE', 'YEM'],

    capitalTranslations: {
        "Algiers": "الجزائر", "Manama": "المنامة", "Moroni": "موروني", "Djibouti": "جيبوتي", 
        "Cairo": "القاهرة", "Baghdad": "بغداد", "Amman": "عمان", "Kuwait City": "الكويت", 
        "Beirut": "بيروت", "Tripoli": "طرابلس", "Nouakchott": "نواكشوط", "Rabat": "الرباط", 
        "Muscat": "مسقط", "Jerusalem": "القدس", "Ramallah": "رام الله", "Doha": "الدوحة", 
        "Riyadh": "الرياض", "Mogadishu": "مقديشو", "Khartoum": "الخرطوم", "Damascus": "دمشق", 
        "Tunis": "تونس", "Abu Dhabi": "أبوظبي", "Sana'a": "صنعاء"
    },

    positiveFeedback: ["أنت عبقري! ✨", "إجابة مذهلة يا بطل 🌟", "استمر، أنت ذكي جداً! 🔥", "رائع! لا أحد يوقفك 🚀"],
    negativeFeedback: ["لا بأس، حاول مجدداً يا بطل 🛡️", "اقتربت من الإجابة، ركز أكثر! 🧐", "كل خطأ هو خطوة للتعلم 📚", "ستنجح في المرة القادمة بالتأكيد! 💪"],

    init() {
        document.getElementById('btn-capitals').onclick = () => this.startGame('capitals');
        document.getElementById('btn-math-menu').onclick = () => this.showMathLevels();
        document.getElementById('btn-math-lvl1').onclick = () => this.startGame('math-lvl1');
        document.getElementById('btn-math-lvl2').onclick = () => this.startGame('math-lvl2');
        document.getElementById('btn-back-main').onclick = () => this.backToMain();
        document.getElementById('btn-quit').onclick = () => this.backToMain();
    },

    showMathLevels() { this.toggleScreen('math-levels'); },

    backToMain() {
        if(confirm("هل تريد العودة للقائمة الرئيسية؟ ستفقد تقدمك الحالي.")) {
            location.reload();
        }
    },

    toggleScreen(id) {
        ['main-menu', 'math-levels', 'game-screen', 'end-screen'].forEach(s => {
            document.getElementById(s).classList.add('hidden');
        });
        document.getElementById(id).classList.remove('hidden');
    },

    async startGame(mode) {
        this.currentMode = mode;
        this.score = 0;
        this.questionCount = 0;
        this.toggleScreen('game-screen');
        this.updateUI();
        if (mode === 'capitals') await this.loadCapitalsData();
        else this.nextQuestion();
    },

    updateUI() {
        document.getElementById('score-display').innerText = this.score;
        document.getElementById('progress-display').innerText = `${this.questionCount + 1} / ${this.totalQuestions}`;
        document.getElementById('timer-bar').style.width = `${((this.questionCount + 1) / this.totalQuestions) * 100}%`;
    },

    async loadCapitalsData() {
        document.getElementById('feedback-area').innerHTML = "جاري تحميل خريطة الوطن العربي... 🌍";
        try {
            const res = await fetch('https://restcountries.com/v3.1/all?fields=name,capital,flags,translations,cca3');
            const data = await res.json();
            this.allCountries = data.filter(c => this.arabLeagueCodes.includes(c.cca3) && c.capital?.length > 0);
            this.nextQuestion();
        } catch (e) {
            document.getElementById('feedback-area').innerHTML = "حدث خطأ في الاتصال 📶";
        }
    },

    nextQuestion() {
        if (this.questionCount >= this.totalQuestions) return this.finishGame();
        this.updateUI();
        const content = document.getElementById('game-content');
        document.getElementById('feedback-area').innerHTML = "فكر جيداً قبل الاختيار... 🤔";
        if (this.currentMode === 'capitals') this.renderCapitals(content);
        else this.renderMath(content);
    },

    translateCap(engCap) { return this.capitalTranslations[engCap] || engCap; },

    renderCapitals(container) {
        const country = this.allCountries[Math.floor(Math.random() * this.allCountries.length)];
        const correctCapAr = this.translateCap(country.capital[0]);

        container.innerHTML = `<div class="text-center">
            <img id="flag-img" src="${country.flags.png}" class="mx-auto">
            <h2 class="text-xl text-indigo-500 font-bold">ما هي عاصمة</h2>
            <h1 class="text-3xl font-black text-indigo-900 mb-6">${country.translations.ara?.common || country.name.common}</h1>
            <div class="grid grid-cols-2 gap-3" id="options-grid"></div>
        </div>`;
        
        let opts = [correctCapAr];
        while(opts.length < 4) {
            let rCapAr = this.translateCap(this.allCountries[Math.floor(Math.random() * this.allCountries.length)].capital[0]);
            if(!opts.includes(rCapAr)) opts.push(rCapAr);
        }
        opts.sort(() => Math.random() - 0.5).forEach(o => this.createButton(o, o === correctCapAr));
    },

    renderMath(container) {
        let q, ans;
        let n1 = Math.floor(Math.random() * 12) + 1, n2 = Math.floor(Math.random() * 10) + 1;
        if (this.currentMode === 'math-lvl1') {
            if (Math.random() > 0.5) { q = `${n1} + ${n2}`; ans = n1 + n2; }
            else { q = `${n1 + n2} - ${n1}`; ans = n2; }
        } else {
            if (Math.random() > 0.5) { q = `${n1} × ${n2}`; ans = n1 * n2; }
            else { q = `${n1 * n2} ÷ ${n1}`; ans = n2; }
        }

        container.innerHTML = `<div class="text-center">
            <div class="text-6xl font-black text-indigo-900 mb-8 py-8 bg-indigo-50 rounded-3xl border-b-4 border-indigo-100">${q}</div>
            <div class="grid grid-cols-2 gap-3" id="options-grid"></div>
        </div>`;

        let choices = new Set([ans]);
        while(choices.size < 4) choices.add(ans + Math.floor(Math.random() * 10) - 5);
        Array.from(choices).sort(() => Math.random() - 0.5).forEach(c => this.createButton(c, c == ans));
    },

    createButton(text, isCorrect) {
        const btn = document.createElement('button');
        btn.className = "option-btn py-4 bg-white text-indigo-700 font-black rounded-xl border-2 border-indigo-100 text-xl shadow-sm";
        btn.innerText = text;
        btn.dataset.correct = isCorrect; // تخزين حالة الزر (صحيح أم لا)

        btn.onclick = () => {
            const btns = document.querySelectorAll('#options-grid button');
            btns.forEach(b => b.disabled = true); // تعطيل كل الأزرار
            const feedback = document.getElementById('feedback-area');
            
            if (isCorrect) {
                this.score += 10;
                btn.classList.add('btn-correct', 'pulse');
                feedback.innerHTML = `<span class="success-text">${this.positiveFeedback[Math.floor(Math.random() * this.positiveFeedback.length)]}</span>`;
                confetti({ particleCount: 30, spread: 60, origin: { y: 0.8 } });
            } else {
                btn.classList.add('btn-wrong', 'shake'); // الزر الذي ضغط عليه الطفل يهتز بالأحمر
                feedback.innerHTML = `<span class="error-text">${this.negativeFeedback[Math.floor(Math.random() * this.negativeFeedback.length)]}</span>`;
                
                // البحث عن الزر الصحيح وإظهاره باللون الأخضر
                btns.forEach(b => {
                    if (b.dataset.correct === "true") {
                        b.classList.add('btn-correct');
                    }
                });
            }
            
            this.questionCount++;
            setTimeout(() => this.nextQuestion(), 2000);
        };
        document.getElementById('options-grid').appendChild(btn);
    },

    finishGame() {
        this.toggleScreen('end-screen');
        const end = document.getElementById('end-screen');
        let medal = this.score >= 80 ? "🥇" : (this.score >= 50 ? "🥈" : "🥉");
        end.innerHTML = `
            <div class="text-7xl mb-4">${medal}</div>
            <h2 class="text-3xl font-black text-indigo-900 mb-2">انتهى التحدي!</h2>
            <div class="bg-indigo-600 text-white rounded-3xl p-6 mb-6">
                <p class="text-sm opacity-80">درجتك النهائية</p>
                <p class="text-5xl font-black">${this.score}</p>
            </div>
            <div class="bg-gray-50 rounded-2xl p-4 mb-6 text-right border-r-4 border-indigo-500">
                <p class="text-xs text-gray-400">إشراف وتنفيذ:</p>
                <p class="text-lg font-bold text-indigo-900">الأستاذ المشرف: ${this.teacherName}</p>
                <p class="text-md text-indigo-700">إعداد الطالبة: ${this.studentName}</p>
            </div>
            <button onclick="location.reload()" class="w-full py-4 bg-indigo-600 text-white font-black rounded-xl shadow-lg border-b-4 border-indigo-800">لعب مرة أخرى 🔄</button>
        `;
        if(this.score >= 50) confetti({ particleCount: 150, spread: 100 });
    }
};

window.onload = () => GameLogic.init();