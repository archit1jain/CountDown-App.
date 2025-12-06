document.addEventListener('DOMContentLoaded', () => {
    const labelInput = document.getElementById('countdown-label');
    const daysInput = document.getElementById('days-input');
    const hoursInput = document.getElementById('hours-input');
    const minutesInput = document.getElementById('minutes-input');
    const secondsInput = document.getElementById('seconds-input');
    const addBtn = document.getElementById('add-countdown-btn');
    const clearAllBtn = document.getElementById('clear-all-btn');
    const countdownsList = document.getElementById('countdowns-list');

    let countdowns = JSON.parse(localStorage.getItem('antigravity_countdowns')) || [];

    let draggedItem = null;

    function saveCountdowns() {
        localStorage.setItem('antigravity_countdowns', JSON.stringify(countdowns));
    }

    function createCountdownElement(countdown) {
        const el = document.createElement('div');
        el.className = `countdown-card ${countdown.paused ? 'paused' : ''} ${countdown.remaining <= 0 ? 'finished' : ''}`;
        el.setAttribute('draggable', 'true');
        el.dataset.id = countdown.id;

        // Drag events
        el.addEventListener('dragstart', handleDragStart);
        el.addEventListener('dragover', handleDragOver);
        el.addEventListener('dragenter', handleDragEnter);
        el.addEventListener('dragleave', handleDragLeave);
        el.addEventListener('drop', handleDrop);
        el.addEventListener('dragend', handleDragEnd);

        // Prevent drag events from interfering with inputs/buttons
        el.addEventListener('mousedown', (e) => {
            if (e.target.tagName === 'BUTTON' || e.target.tagName === 'INPUT') {
                el.setAttribute('draggable', 'false');
            } else {
                el.setAttribute('draggable', 'true');
            }
        });

        updateElementContent(el, countdown);
        return el;
    }

    window.addTime = (id, unit) => {
        const countdown = countdowns.find(c => c.id === id);
        if (countdown) {
            let secondsToAdd = 0;
            switch (unit) {
                case 'days': secondsToAdd = 86400; break;
                case 'hours': secondsToAdd = 3600; break;
                case 'minutes': secondsToAdd = 60; break;
                case 'seconds': secondsToAdd = 1; break;
            }

            countdown.remaining += secondsToAdd;
            // If it was finished, this will make it active again
            if (countdown.remaining > 0 && countdown.remaining <= secondsToAdd) {
                // It was likely 0 or less
                countdown.lastUpdated = Date.now();
            }

            saveCountdowns();
            updateTimerDisplays();
        }
    };

    function updateElementContent(el, countdown) {
        const totalSeconds = countdown.remaining;
        const d = Math.floor(totalSeconds / (3600 * 24));
        const h = Math.floor((totalSeconds % (3600 * 24)) / 3600);
        const m = Math.floor((totalSeconds % 3600) / 60);
        const s = totalSeconds % 60;

        el.className = `countdown-card ${countdown.paused ? 'paused' : ''} ${countdown.remaining <= 0 ? 'finished' : ''}`;
        if (el.classList.contains('dragging')) el.classList.add('dragging');

        el.innerHTML = `
            <div class="countdown-header">
                <span class="countdown-title">${escapeHtml(countdown.label || 'Untitled Timer')}</span>
                <button class="delete-btn" onclick="event.stopPropagation(); deleteCountdown(${countdown.id})">×</button>
            </div>
            <div class="countdown-circles">
                <div class="circle-item">
                    <div class="circle-value">${d}</div>
                    <div class="circle-label">Days</div>
                    <button class="add-time-btn" onclick="event.stopPropagation(); addTime(${countdown.id}, 'days')">+</button>
                </div>
                <div class="circle-item">
                    <div class="circle-value">${h.toString().padStart(2, '0')}</div>
                    <div class="circle-label">Hours</div>
                    <button class="add-time-btn" onclick="event.stopPropagation(); addTime(${countdown.id}, 'hours')">+</button>
                </div>
                <div class="circle-item">
                    <div class="circle-value">${m.toString().padStart(2, '0')}</div>
                    <div class="circle-label">Minutes</div>
                    <button class="add-time-btn" onclick="event.stopPropagation(); addTime(${countdown.id}, 'minutes')">+</button>
                </div>
                <div class="circle-item">
                    <div class="circle-value">${s.toString().padStart(2, '0')}</div>
                    <div class="circle-label">Seconds</div>
                    <button class="add-time-btn" onclick="event.stopPropagation(); addTime(${countdown.id}, 'seconds')">+</button>
                </div>
            </div>
            <div class="countdown-controls">
                ${countdown.remaining > 0 ? `
                    <button class="control-btn ${countdown.paused ? 'resume' : 'pause'}" onclick="toggleCountdown(${countdown.id})">
                        ${countdown.paused ? 'Resume' : 'Pause'}
                    </button>
                ` : `
                    <button class="control-btn reset" onclick="resetCountdown(${countdown.id})">Restart</button>
                `}
            </div>
        `;
    }

    function renderCountdowns() {
        countdownsList.innerHTML = '';
        countdowns.forEach(countdown => {
            countdownsList.appendChild(createCountdownElement(countdown));
        });
    }

    function updateTimerDisplays() {
        const cards = document.querySelectorAll('.countdown-card');
        cards.forEach(card => {
            const id = parseInt(card.dataset.id);
            const countdown = countdowns.find(c => c.id === id);
            if (countdown) {
                // Only update if not dragging to avoid DOM thrashing issues during drag
                if (!card.classList.contains('dragging')) {
                    // We can optimize this further by only updating the numbers, but for now replacing innerHTML is safer for consistency
                    // However, replacing innerHTML kills event listeners on buttons inside.
                    // Actually, the buttons use onclick attributes, so they survive innerHTML replacement.
                    updateElementContent(card, countdown);
                }
            }
        });
    }

    // Drag and Drop Handlers
    function handleDragStart(e) {
        draggedItem = this;
        this.classList.add('dragging');
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/html', this.innerHTML);
    }

    function handleDragOver(e) {
        if (e.preventDefault) {
            e.preventDefault();
        }
        e.dataTransfer.dropEffect = 'move';
        return false;
    }

    function handleDragEnter(e) {
        this.classList.add('over');
    }

    function handleDragLeave(e) {
        this.classList.remove('over');
    }

    function handleDrop(e) {
        if (e.stopPropagation) {
            e.stopPropagation();
        }

        if (draggedItem !== this) {
            const draggedId = parseInt(draggedItem.dataset.id);
            const droppedId = parseInt(this.dataset.id);

            const draggedIndex = countdowns.findIndex(c => c.id === draggedId);
            const droppedIndex = countdowns.findIndex(c => c.id === droppedId);

            if (draggedIndex !== -1 && droppedIndex !== -1) {
                const [removed] = countdowns.splice(draggedIndex, 1);
                countdowns.splice(droppedIndex, 0, removed);
                saveCountdowns();
                renderCountdowns();
            }
        }
        return false;
    }

    function handleDragEnd(e) {
        this.classList.remove('dragging');
        const items = countdownsList.querySelectorAll('.countdown-card');
        items.forEach(item => item.classList.remove('over'));
        draggedItem = null;
    }

    function addCountdown() {
        const label = labelInput.value.trim();
        const days = parseInt(daysInput.value) || 0;
        const hours = parseInt(hoursInput.value) || 0;
        const minutes = parseInt(minutesInput.value) || 0;
        const seconds = parseInt(secondsInput.value) || 0;

        const totalSeconds = (days * 24 * 3600) + (hours * 3600) + (minutes * 60) + seconds;

        if (totalSeconds <= 0) {
            alert('Please enter a valid duration.');
            return;
        }

        const newCountdown = {
            id: Date.now(),
            label,
            originalDuration: totalSeconds,
            remaining: totalSeconds,
            paused: false,
            lastUpdated: Date.now()
        };

        countdowns.push(newCountdown);
        saveCountdowns();
        renderCountdowns();

        labelInput.value = '';
        daysInput.value = '';
        hoursInput.value = '';
        minutesInput.value = '';
        secondsInput.value = '';
    }

    addBtn.addEventListener('click', addCountdown);

    clearAllBtn.addEventListener('click', () => {
        if (countdowns.length === 0) {
            alert('No timers to clear.');
            return;
        }
        if (!confirm('Are you sure you want to clear all timers?')) return;
        countdowns = [];
        saveCountdowns();
        renderCountdowns();
    });

    window.deleteCountdown = (id) => {
        if (!confirm('Delete this timer?')) return;
        countdowns = countdowns.filter(c => c.id !== id);
        saveCountdowns();
        renderCountdowns();
    };

    window.toggleCountdown = (id) => {
        const countdown = countdowns.find(c => c.id === id);
        if (countdown) {
            countdown.paused = !countdown.paused;
            countdown.lastUpdated = Date.now();
            saveCountdowns();
            // Don't re-render whole list, just update this one or let interval handle it
            // But we want immediate feedback
            updateTimerDisplays();
        }
    };

    window.resetCountdown = (id) => {
        const countdown = countdowns.find(c => c.id === id);
        if (countdown) {
            countdown.remaining = countdown.originalDuration;
            countdown.paused = false;
            countdown.lastUpdated = Date.now();
            saveCountdowns();
            updateTimerDisplays();
        }
    };

    setInterval(() => {
        const now = Date.now();
        let changed = false;

        countdowns.forEach(countdown => {
            if (!countdown.paused && countdown.remaining > 0) {
                const elapsed = Math.floor((now - countdown.lastUpdated) / 1000);
                if (elapsed >= 1) {
                    countdown.remaining -= elapsed;
                    if (countdown.remaining < 0) countdown.remaining = 0;
                    countdown.lastUpdated = now;
                    changed = true;
                }
            } else {
                countdown.lastUpdated = now;
            }
        });

        if (changed) {
            saveCountdowns();
            updateTimerDisplays();
        }
    }, 1000);

    renderCountdowns();
});

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
