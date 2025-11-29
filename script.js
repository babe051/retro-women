// Retro Gaming Interactive Features

// Achievement system
const achievements = {
    pioneers: { name: 'Pionnières Découvertes', xp: 100 },
    scientists: { name: 'Sciences Explorées', xp: 100 },
    leaders: { name: 'Leadership Découvert', xp: 100 },
    artists: { name: 'Arts Appréciés', xp: 100 },
    modern: { name: 'Époque Moderne', xp: 100 },
    complete: { name: 'Mission Complétée', xp: 200 }
};

let unlockedAchievements = new Set();
let currentXP = 0;
let currentLevel = 1;
const xpPerLevel = 300;

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    initializeQuestLog();
    initializeAchievements();
    initializeScrollDetection();
    initializeStats();
});

// Quest Log Navigation
function initializeQuestLog() {
    const questItems = document.querySelectorAll('.quest-item');
    
    questItems.forEach(item => {
        item.addEventListener('click', () => {
            const questId = item.dataset.quest;
            const section = document.getElementById(questId);
            if (section) {
                section.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });
}

// Achievement System
function initializeAchievements() {
    // Check for already unlocked achievements (from localStorage)
    const saved = localStorage.getItem('unlockedAchievements');
    if (saved) {
        const savedSet = new Set(JSON.parse(saved));
        savedSet.forEach(achievementId => {
            unlockAchievement(achievementId, false);
        });
    }
}

function unlockAchievement(achievementId, showPopup = true) {
    if (unlockedAchievements.has(achievementId)) {
        return;
    }
    
    unlockedAchievements.add(achievementId);
    const achievement = achievements[achievementId];
    
    if (!achievement) return;
    
    // Update UI
    const achievementItem = document.querySelector(`[data-achievement="${achievementId}"]`);
    if (achievementItem) {
        achievementItem.classList.add('unlocked');
        const status = achievementItem.querySelector('.achievement-status');
        if (status) {
            status.textContent = '✓';
        }
    }
    
    // Add XP
    addXP(achievement.xp);
    
    // Update achievement count
    updateAchievementCount();
    
    // Save to localStorage
    localStorage.setItem('unlockedAchievements', JSON.stringify(Array.from(unlockedAchievements)));
    
    // Show popup
    if (showPopup) {
        showAchievementPopup(achievement.name);
    }
}

function showAchievementPopup(achievementName) {
    const popup = document.getElementById('achievement-popup');
    const nameElement = document.getElementById('achievement-name');
    
    if (popup && nameElement) {
        nameElement.textContent = achievementName;
        popup.classList.add('show');
        
        // Play sound effect (optional - using Web Audio API)
        playAchievementSound();
        
        // Hide after 3 seconds
        setTimeout(() => {
            popup.classList.remove('show');
        }, 3000);
    }
}

function playAchievementSound() {
    // Create a simple retro beep sound using Web Audio API
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.value = 800;
        oscillator.type = 'square';
        
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.3);
    } catch (e) {
        // Fallback if audio context is not available
        console.log('Audio not available');
    }
}

function addXP(amount) {
    currentXP += amount;
    
    // Check for level up
    const newLevel = Math.floor(currentXP / xpPerLevel) + 1;
    if (newLevel > currentLevel) {
        levelUp(newLevel);
    }
    
    updateXPDisplay();
}

function levelUp(newLevel) {
    currentLevel = newLevel;
    const levelElement = document.getElementById('current-level');
    if (levelElement) {
        levelElement.textContent = currentLevel;
        levelElement.style.animation = 'none';
        setTimeout(() => {
            levelElement.style.animation = 'glow 0.5s ease-in-out';
        }, 10);
    }
    
    // Play level up sound
    playLevelUpSound();
}

function playLevelUpSound() {
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        
        // Create a rising tone
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.setValueAtTime(400, audioContext.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(800, audioContext.currentTime + 0.2);
        oscillator.type = 'sine';
        
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.2);
    } catch (e) {
        console.log('Audio not available');
    }
}

function updateXPDisplay() {
    const xpElement = document.getElementById('current-xp');
    if (xpElement) {
        xpElement.textContent = currentXP;
    }
}

function updateAchievementCount() {
    const countElement = document.getElementById('achievement-count');
    if (countElement) {
        const total = Object.keys(achievements).length;
        countElement.textContent = `${unlockedAchievements.size}/${total}`;
    }
}

// Scroll Detection for Achievements
function initializeScrollDetection() {
    const sections = document.querySelectorAll('.achievement-trigger');
    
    const observerOptions = {
        root: null,
        rootMargin: '-20% 0px -20% 0px',
        threshold: 0.5
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const achievementId = entry.target.dataset.achievement;
                if (achievementId) {
                    unlockAchievement(achievementId);
                    updateQuestStatus(entry.target.id);
                }
            }
        });
    }, observerOptions);
    
    sections.forEach(section => {
        observer.observe(section);
    });
}

// Update Quest Status
function updateQuestStatus(sectionId) {
    const questItem = document.querySelector(`[data-quest="${sectionId}"]`);
    if (questItem && !questItem.classList.contains('completed')) {
        questItem.classList.add('completed');
        questItem.querySelector('.quest-icon').textContent = '✅';
        questItem.querySelector('.quest-status').textContent = '[✓]';
        
        // Save completed quests
        const completedQuests = Array.from(document.querySelectorAll('.quest-item.completed'))
            .map(item => item.dataset.quest);
        localStorage.setItem('completedQuests', JSON.stringify(completedQuests));
    }
}

// Initialize Quest Status from localStorage
function initializeQuestStatus() {
    const saved = localStorage.getItem('completedQuests');
    if (saved) {
        const completedQuests = JSON.parse(saved);
        completedQuests.forEach(questId => {
            const questItem = document.querySelector(`[data-quest="${questId}"]`);
            if (questItem) {
                questItem.classList.add('completed');
                questItem.querySelector('.quest-icon').textContent = '✅';
                questItem.querySelector('.quest-status').textContent = '[✓]';
            }
        });
    }
}

// Initialize Stats Animation
function initializeStats() {
    const statBars = document.querySelectorAll('.stat-bar-fill');
    
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.5
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const bar = entry.target;
                const width = bar.style.width;
                bar.style.width = '0%';
                setTimeout(() => {
                    bar.style.width = width;
                }, 100);
                observer.unobserve(bar);
            }
        });
    }, observerOptions);
    
    statBars.forEach(bar => {
        observer.observe(bar);
    });
}

// Initialize quest status on load
document.addEventListener('DOMContentLoaded', () => {
    initializeQuestStatus();
    
    // Load saved XP and level
    const savedXP = localStorage.getItem('currentXP');
    const savedLevel = localStorage.getItem('currentLevel');
    
    if (savedXP) {
        currentXP = parseInt(savedXP);
        updateXPDisplay();
    }
    
    if (savedLevel) {
        currentLevel = parseInt(savedLevel);
        const levelElement = document.getElementById('current-level');
        if (levelElement) {
            levelElement.textContent = currentLevel;
        }
    }
});

// Save XP and level periodically
setInterval(() => {
    localStorage.setItem('currentXP', currentXP.toString());
    localStorage.setItem('currentLevel', currentLevel.toString());
}, 5000);

// Add smooth scrolling behavior
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    });
});

// Add pixel art effect to images (if any are added later)
document.querySelectorAll('img').forEach(img => {
    img.style.imageRendering = 'pixelated';
    img.style.imageRendering = '-moz-crisp-edges';
    img.style.imageRendering = 'crisp-edges';
});

// Easter egg: Konami code
let konamiCode = [];
const konamiSequence = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];

document.addEventListener('keydown', (e) => {
    konamiCode.push(e.key);
    if (konamiCode.length > konamiSequence.length) {
        konamiCode.shift();
    }
    
    if (konamiCode.join(',') === konamiSequence.join(',')) {
        // Unlock all achievements
        Object.keys(achievements).forEach(achievementId => {
            unlockAchievement(achievementId, false);
        });
        showAchievementPopup('EASTER EGG DÉCOUVERT!');
        konamiCode = [];
    }
});

