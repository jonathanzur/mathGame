       let flippedCards = [];
        let moves = 0, matches = 0, canFlip = true, isMuted = false;
        let timerInterval, seconds = 0;

        // יצירת מספרים צפים ברקע
        const bg = document.getElementById('bg-elements');
        const symbols = ['1','2','3','x','÷','+','=','π','8','Σ','√','4','7'];
        for(let i=0; i<25; i++) {
            let el = document.createElement('div');
            el.className = 'math-symbol';
            el.innerText = symbols[Math.floor(Math.random()*symbols.length)];
            el.style.left = Math.random() * 100 + 'vw';
            el.style.animationDelay = Math.random() * 15 + 's';
            el.style.fontSize = (Math.random() * 2 + 1) + 'rem';
            bg.appendChild(el);
        }

        const bgMusic = document.getElementById('bg-music');
        const flipSound = document.getElementById('flip-sound');
        const matchSound = document.getElementById('match-sound');

        function toggleMute() {
            isMuted = !isMuted; bgMusic.muted = isMuted;
            document.getElementById('mute-btn').innerText = isMuted ? '❌' : '🔊';
        }

        function toggleModal(show) { document.getElementById('rules-modal').style.display = show ? 'flex' : 'none'; }

        function startTimer() {
            timerInterval = setInterval(() => {
                seconds++;
                let mins = Math.floor(seconds / 60).toString().padStart(2, '0');
                let secs = (seconds % 60).toString().padStart(2, '0');
                document.getElementById('timer').innerText = `${mins}:${secs}`;
            }, 1000);
        }

        function generateTask(level, targetResult) {
            let q, a;
            if (level === 'easy') {
                let op = Math.random() > 0.5 ? '+' : '-';
                if (op === '+') {
                    let part = Math.floor(Math.random() * (targetResult - 1)) + 1;
                    q = `${part} + ${targetResult - part} = ?`;
                } else {
                    let extra = Math.floor(Math.random() * 10) + 1;
                    q = `${targetResult + extra} - ${extra} = ?`;
                }
                a = `${targetResult}`;
            } else if (level === 'medium') {
                let rand = Math.floor(Math.random() * 15) + 1;
                q = `x + ${rand} = ${targetResult + rand}`;
                a = `x = ${targetResult}`;
            } else {
                let factor = Math.floor(Math.random() * 3) + 2;
                let offset = Math.floor(Math.random() * 10) + 1;
                q = `${factor}x + ${offset} = ${factor * targetResult + offset}`;
                a = `x = ${targetResult}`;
            }
            return { q, a };
        }

        function startGame(level) {
            document.getElementById('setup-screen').style.display = 'none';
            document.getElementById('game-container').style.display = 'block';
            bgMusic.volume = 0.1; bgMusic.play().catch(() => {});
            startTimer();
            initBoard(level);
        }

        function initBoard(level) {
            const board = document.getElementById('board');
            board.innerHTML = '';
            let results = [];
            while(results.length < 10) {
                let r = Math.floor(Math.random() * 20) + 2;
                if(!results.includes(r)) results.push(r);
            }
            let gameData = [];
            results.forEach((res, i) => {
                const task = generateTask(level, res);
                gameData.push({text: task.q, id: i}, {text: task.a, id: i});
            });
            gameData.sort(() => Math.random() - 0.5);
            gameData.forEach(d => {
                const c = document.createElement('div');
                c.className = 'card';
                c.dataset.id = d.id;
                c.innerHTML = `<div class="card-face card-front">?</div><div class="card-face card-back">${d.text}</div>`;
                c.onclick = () => {
                    if(!canFlip || c.classList.contains('flipped') || c.classList.contains('matched')) return;
                    if(!isMuted) { flipSound.currentTime=0; flipSound.play(); }
                    c.classList.add('flipped');
                    flippedCards.push(c);
                    if(flippedCards.length === 2) {
                        moves++; document.getElementById('moves').innerText = moves;
                        canFlip = false;
                        if(flippedCards[0].dataset.id === flippedCards[1].dataset.id) {
                            setTimeout(() => {
                                if(!isMuted) matchSound.play();
                                flippedCards.forEach(card => card.classList.add('matched'));
                                matches++; document.getElementById('matches').innerText = matches;
                                flippedCards = []; canFlip = true;
                                if(matches === 10) {
                                    clearInterval(timerInterval);
                                    alert(`ניצחת! זמן: ${document.getElementById('timer').innerText}, מהלכים: ${moves}`);
                                }
                            }, 500);
                        } else {
                            setTimeout(() => {
                                flippedCards.forEach(card => card.classList.remove('flipped'));
                                flippedCards = []; canFlip = true;
                            }, 1000);
                        }
                    }
                };
                board.appendChild(c);
            });
        }
