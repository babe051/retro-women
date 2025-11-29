// Retro Gaming Interactive Features

// Achievement system
const achievements = {
    pioneers: { name: 'Pionnières Découvertes', xp: 100 },
    scientists: { name: 'Sciences Explorées', xp: 100 },
    leaders: { name: 'Leadership Découvert', xp: 100 },
    artists: { name: 'Arts Appréciés', xp: 100 },
    modern: { name: 'Époque Moderne', xp: 100 },
    complete: { name: 'Mission Complétée', xp: 200 },
    'speed-reader': { name: 'Lecteur Rapide', xp: 150 },
    explorer: { name: 'Explorateur', xp: 150 },
    'boss-defeated': { name: 'Boss Vaincu', xp: 200 },
    completionist: { name: 'Completionniste', xp: 300 }
};

let unlockedAchievements = new Set();
let currentXP = 0;
let currentLevel = 1;
const xpPerLevel = 300;
let soundEnabled = true;
let startTime = Date.now();
let questsClicked = new Set();
let bossHP = 100;
let bossQuotes = [
    { text: "Les femmes ne peuvent pas diriger!", hp: 20 },
    { text: "Le leadership est un domaine masculin!", hp: 15 },
    { text: "Les femmes manquent de compétences!", hp: 15 },
    { text: "Le plafond de verre est trop solide!", hp: 10 },
    { text: "Les préjugés sont trop ancrés!", hp: 10 },
    { text: "L'inégalité persiste!", hp: 10 },
    { text: "Les barrières sont infranchissables!", hp: 10 },
    { text: "Les femmes ne sont pas assez fortes!", hp: 10 }
];
let bossQuotesShown = 0;
let inspirationLevel = 0;
let maxInspiration = 100;
let particlesEnabled = true;

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    initializeQuestLog();
    initializeAchievements();
    initializeScrollDetection();
    initializeStats();
    initializeSoundToggle();
    initializeProgressBar();
    initializeMobileMenu();
    initializeBossBattle();
    checkSpeedReader();
    checkExplorer();
    initializeCharacterAvatar();
    initializePortraitInteractions();
    initializeParticleSystem();
    initializeAttackButtons();
    initializeGameTransitions();
});

// Quest Log Navigation
function initializeQuestLog() {
    const questItems = document.querySelectorAll('.quest-item');
    
    questItems.forEach(item => {
        item.addEventListener('click', () => {
            const questId = item.dataset.quest;
            const section = document.getElementById(questId);
            if (section) {
                questsClicked.add(questId);
                checkExplorer();
                section.scrollIntoView({ behavior: 'smooth', block: 'start' });
                
                // Add transition effect
                addScreenTransition(() => {
                    // Transition complete
                });
            }
        });
    });
}

// Screen Transition Effect
function addScreenTransition(callback) {
    let transition = document.getElementById('screen-transition');
    if (!transition) {
        transition = document.createElement('div');
        transition.id = 'screen-transition';
        transition.className = 'screen-transition';
        document.body.appendChild(transition);
    }
    
    transition.classList.add('active');
    setTimeout(() => {
        transition.classList.remove('active');
        if (callback) callback();
    }, 300);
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
    
    // Check completionist
    checkCompletionist();
    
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
    if (!soundEnabled) return;
    playSound(800, 0.3, 'square');
}

function playSound(frequency, duration, type = 'sine') {
    if (!soundEnabled) return;
    
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.value = frequency;
        oscillator.type = type;
        
        gainNode.gain.setValueAtTime(0.2, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + duration);
    } catch (e) {
        console.log('Audio not available');
    }
}

function playClickSound() {
    playSound(400, 0.1, 'square');
}

function playHoverSound() {
    playSound(300, 0.05, 'sine');
}

function addXP(amount) {
    currentXP += amount;
    addInspiration(amount / 2); // Gain inspiration from XP
    
    // Check for level up
    const newLevel = Math.floor(currentXP / xpPerLevel) + 1;
    if (newLevel > currentLevel) {
        levelUp(newLevel);
    }
    
    updateXPDisplay();
    createParticles(5, 'star');
}

function addInspiration(amount) {
    inspirationLevel = Math.min(maxInspiration, inspirationLevel + amount);
    updateInspirationBar();
}

function updateInspirationBar() {
    const bar = document.getElementById('inspiration-bar');
    if (bar) {
        const percentage = (inspirationLevel / maxInspiration) * 100;
        bar.style.width = percentage + '%';
    }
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
    
    // Update avatar
    updateAvatarExpression();
    const avatar = document.getElementById('character-avatar');
    if (avatar) {
        avatar.classList.add('level-up');
        setTimeout(() => {
            avatar.classList.remove('level-up');
        }, 500);
    }
    
    // Create celebration particles
    createParticles(20, 'star');
    
    // Play level up sound
    playLevelUpSound();
}

function playLevelUpSound() {
    if (!soundEnabled) return;
    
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

// Sound Toggle
function initializeSoundToggle() {
    const soundToggle = document.getElementById('sound-toggle');
    if (soundToggle) {
        const savedSound = localStorage.getItem('soundEnabled');
        if (savedSound !== null) {
            soundEnabled = savedSound === 'true';
        }
        updateSoundToggleUI();
        
        soundToggle.addEventListener('click', () => {
            soundEnabled = !soundEnabled;
            localStorage.setItem('soundEnabled', soundEnabled.toString());
            updateSoundToggleUI();
        });
    }
}

function updateSoundToggleUI() {
    const soundToggle = document.getElementById('sound-toggle');
    if (soundToggle) {
        if (soundEnabled) {
            soundToggle.classList.remove('muted');
        } else {
            soundToggle.classList.add('muted');
        }
    }
}

// Progress Bar
function initializeProgressBar() {
    updateProgressBar();
    
    // Update progress on scroll
    let lastScrollTop = 0;
    window.addEventListener('scroll', () => {
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        if (Math.abs(scrollTop - lastScrollTop) > 50) {
            updateProgressBar();
            lastScrollTop = scrollTop;
        }
    }, { passive: true });
}

function updateProgressBar() {
    const windowHeight = window.innerHeight;
    const documentHeight = document.documentElement.scrollHeight;
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    
    const scrollableHeight = documentHeight - windowHeight;
    const scrolled = scrollTop;
    const progress = scrollableHeight > 0 ? (scrolled / scrollableHeight) * 100 : 0;
    
    const progressBar = document.getElementById('global-progress-bar');
    const progressText = document.getElementById('progress-text');
    
    if (progressBar) {
        progressBar.style.width = Math.min(100, Math.max(0, progress)) + '%';
    }
    
    if (progressText) {
        progressText.textContent = Math.round(Math.min(100, Math.max(0, progress))) + '%';
    }
}

// Mobile Menu
function initializeMobileMenu() {
    const menuToggle = document.getElementById('mobile-menu-toggle');
    const questLog = document.getElementById('quest-log');
    const achievementSidebar = document.getElementById('achievement-sidebar');
    const navQuests = document.getElementById('mobile-nav-quests');
    const navAchievements = document.getElementById('mobile-nav-achievements');
    const navTop = document.getElementById('mobile-nav-top');
    let menuOpen = false;
    
    function toggleQuestMenu() {
        menuOpen = !menuOpen;
        if (menuToggle) menuToggle.classList.toggle('active');
        if (questLog) questLog.classList.toggle('active');
        if (achievementSidebar) achievementSidebar.classList.remove('active');
        if (navQuests) navQuests.classList.toggle('active');
        if (navAchievements) navAchievements.classList.remove('active');
    }

    function toggleAchievementMenu() {
        menuOpen = !menuOpen;
        if (menuToggle) menuToggle.classList.toggle('active');
        if (achievementSidebar) achievementSidebar.classList.toggle('active');
        if (questLog) questLog.classList.remove('active');
        if (navAchievements) navAchievements.classList.toggle('active');
        if (navQuests) navQuests.classList.remove('active');
    }

    function closeMenus() {
        menuOpen = false;
        if (menuToggle) menuToggle.classList.remove('active');
        if (questLog) questLog.classList.remove('active');
        if (achievementSidebar) achievementSidebar.classList.remove('active');
        if (navQuests) navQuests.classList.remove('active');
        if (navAchievements) navAchievements.classList.remove('active');
    }
    
    if (menuToggle && questLog) {
        menuToggle.addEventListener('click', (e) => {
            e.stopPropagation();
            toggleQuestMenu();
        });
    }

    if (navQuests) {
        navQuests.addEventListener('click', (e) => {
            e.stopPropagation();
            if (questLog && questLog.classList.contains('active')) {
                closeMenus();
            } else {
                toggleQuestMenu();
            }
        });
    }

    if (navAchievements) {
        navAchievements.addEventListener('click', (e) => {
            e.stopPropagation();
            if (achievementSidebar && achievementSidebar.classList.contains('active')) {
                closeMenus();
            } else {
                toggleAchievementMenu();
            }
        });
    }

    if (navTop) {
        navTop.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
            closeMenus();
        });
    }
    
    // Close menu when clicking outside or on quest item
    document.addEventListener('click', (e) => {
        if (menuOpen && menuToggle && questLog && achievementSidebar) {
            const isClickInside = questLog.contains(e.target) || 
                                 achievementSidebar.contains(e.target) ||
                                 menuToggle.contains(e.target) ||
                                 navQuests?.contains(e.target) ||
                                 navAchievements?.contains(e.target);
            
            if (!isClickInside) {
                closeMenus();
            }
        }
    });

    // Close menu when clicking on quest item (mobile)
    if (questLog) {
        const questItems = questLog.querySelectorAll('.quest-item');
        questItems.forEach(item => {
            item.addEventListener('click', () => {
                if (window.innerWidth <= 968) {
                    setTimeout(closeMenus, 300); // Delay to allow scroll
                }
            });
        });
    }

    // Close menus on scroll (mobile)
    let scrollTimeout;
    window.addEventListener('scroll', () => {
        if (window.innerWidth <= 968 && menuOpen) {
            clearTimeout(scrollTimeout);
            scrollTimeout = setTimeout(() => {
                closeMenus();
            }, 500);
        }
    }, { passive: true });
}

// Boss Battle
function initializeBossBattle() {
    const bossSection = document.querySelector('.boss-section');
    if (!bossSection) return;
    
    const initialHP = parseInt(bossSection.dataset.bossHp) || 100;
    bossHP = initialHP;
    
    // Update boss HP as user scrolls through leadership section
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const scrollProgress = calculateScrollProgress(entry.target);
                updateBossHP(scrollProgress);
            }
        });
    }, {
        root: null,
        rootMargin: '0px',
        threshold: [0, 0.25, 0.5, 0.75, 1]
    });
    
    observer.observe(bossSection);
    
    // Also update on scroll within section
    let lastScrollY = window.scrollY;
    window.addEventListener('scroll', () => {
        const currentScrollY = window.scrollY;
        if (Math.abs(currentScrollY - lastScrollY) > 100) {
            const rect = bossSection.getBoundingClientRect();
            if (rect.top < window.innerHeight && rect.bottom > 0) {
                const scrollProgress = calculateScrollProgress(bossSection);
                updateBossHP(scrollProgress);
            }
            lastScrollY = currentScrollY;
        }
    }, { passive: true });
}

function calculateScrollProgress(element) {
    const rect = element.getBoundingClientRect();
    const windowHeight = window.innerHeight;
    const elementTop = rect.top;
    const elementHeight = rect.height;
    
    // Calculate how much of the element has been scrolled through
    const scrolled = Math.max(0, windowHeight - elementTop);
    const total = elementHeight + windowHeight;
    return Math.min(1, Math.max(0, scrolled / total));
}

function updateBossHP(scrollProgress) {
    const newHP = Math.max(0, Math.min(100, 100 - (scrollProgress * 100)));
    
    if (Math.abs(bossHP - newHP) > 5) { // Only update if significant change
        bossHP = newHP;
        
        const hpFill = document.getElementById('boss-hp-fill');
        const hpText = document.getElementById('boss-hp-text');
        
        if (hpFill) {
            hpFill.style.width = bossHP + '%';
        }
        
        if (hpText) {
            hpText.textContent = `HP: ${Math.round(bossHP)}/100`;
        }
        
        // Show quotes as "attacks" when HP decreases
        const quoteIndex = Math.floor((100 - bossHP) / 12.5);
        if (quoteIndex > bossQuotesShown && quoteIndex < bossQuotes.length) {
            showBossQuote(bossQuotes[quoteIndex]);
            bossQuotesShown = quoteIndex;
        }
        
        // Check if boss is defeated
        if (bossHP <= 10 && !unlockedAchievements.has('boss-defeated')) {
            unlockAchievement('boss-defeated');
        }
    }
}

function showBossQuote(quote) {
    const attacksContainer = document.getElementById('boss-attacks');
    if (!attacksContainer) return;
    
    const quoteElement = document.createElement('div');
    quoteElement.className = 'boss-attack-quote';
    quoteElement.textContent = quote.text;
    
    attacksContainer.appendChild(quoteElement);
    
    // Remove old quotes if too many
    const quotes = attacksContainer.querySelectorAll('.boss-attack-quote');
    if (quotes.length > 3) {
        quotes[0].remove();
    }
}

// Speed Reader Achievement
function checkSpeedReader() {
    const timeElapsed = (Date.now() - startTime) / 1000; // seconds
    const sections = document.querySelectorAll('.achievement-trigger');
    
    // If user completes all sections in less than 2 minutes
    if (unlockedAchievements.size >= 5 && timeElapsed < 120) {
        unlockAchievement('speed-reader');
    }
}

// Explorer Achievement
function checkExplorer() {
    const totalQuests = document.querySelectorAll('.quest-item').length;
    if (questsClicked.size >= totalQuests - 1) { // All except intro
        unlockAchievement('explorer');
    }
}

// Completionist Achievement
function checkCompletionist() {
    const totalAchievements = Object.keys(achievements).length;
    if (unlockedAchievements.size >= totalAchievements - 1) { // All except completionist itself
        unlockAchievement('completionist');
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
    
    // Update progress bar based on achievements
    updateProgressBar();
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
        const icon = questItem.querySelector('.quest-icon');
        const status = questItem.querySelector('.quest-status');
        if (icon) icon.textContent = '✅';
        if (status) status.textContent = '[✓]';
        
        // Save completed quests
        const completedQuests = Array.from(document.querySelectorAll('.quest-item.completed'))
            .map(item => item.dataset.quest);
        localStorage.setItem('completedQuests', JSON.stringify(completedQuests));
        
        // Update progress
        updateProgressBar();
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
    
    // Load quests clicked
    const savedQuests = localStorage.getItem('questsClicked');
    if (savedQuests) {
        questsClicked = new Set(JSON.parse(savedQuests));
    }
    
    // Update progress bar on load
    setTimeout(updateProgressBar, 100);
});

// Save XP and level periodically
setInterval(() => {
    localStorage.setItem('currentXP', currentXP.toString());
    localStorage.setItem('currentLevel', currentLevel.toString());
    localStorage.setItem('questsClicked', JSON.stringify(Array.from(questsClicked)));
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

// Character Avatar System
function initializeCharacterAvatar() {
    const avatar = document.getElementById('character-avatar');
    if (avatar) {
        updateAvatarExpression();
        
        avatar.addEventListener('click', () => {
            playClickSound();
            createParticles(10, 'star');
            showAvatarMessage();
        });
    }
}

function updateAvatarExpression() {
    const avatarFace = document.querySelector('.avatar-face');
    if (!avatarFace) return;
    
    // Change expression based on level
    if (currentLevel >= 5) {
        avatarFace.textContent = '😎';
    } else if (currentLevel >= 3) {
        avatarFace.textContent = '😊';
    } else {
        avatarFace.textContent = '👤';
    }
    
    // Pixelate emoji
    avatarFace.style.imageRendering = 'pixelated';
    avatarFace.style.filter = 'contrast(1.2) brightness(1.1)';
}

function showAvatarMessage() {
    const messages = [
        `Niveau ${currentLevel}! Continue!`,
        `${unlockedAchievements.size} achievements débloqués!`,
        `XP: ${currentXP}`,
        'Tu progresses bien!'
    ];
    const message = messages[Math.floor(Math.random() * messages.length)];
    
    // Create temporary message
    const msgEl = document.createElement('div');
    msgEl.className = 'avatar-message';
    msgEl.textContent = message;
    msgEl.style.cssText = `
        position: fixed;
        top: 80px;
        left: 50%;
        transform: translateX(-50%);
        background: var(--retro-bg);
        border: 3px solid var(--retro-green);
        padding: 10px 15px;
        font-size: 8px;
        color: var(--retro-green);
        z-index: 1000;
        animation: message-fade 2s ease-out forwards;
    `;
    document.body.appendChild(msgEl);
    
    setTimeout(() => msgEl.remove(), 2000);
}

// Portrait Interactions
function initializePortraitInteractions() {
    const portraits = document.querySelectorAll('.clickable-portrait');
    
    portraits.forEach(portrait => {
        const frame = portrait.querySelector('.portrait-frame');
        const characterId = portrait.dataset.character;
        
        if (frame) {
            frame.addEventListener('click', (e) => {
                e.stopPropagation();
                playClickSound();
                createParticles(8, 'star', frame);
                showPortraitDialog(characterId);
                addInspiration(5);
            });
            
            frame.addEventListener('mouseenter', () => {
                playHoverSound();
                createParticles(3, 'normal', frame);
            });
        }
    });
    
    // Close dialog buttons
    document.querySelectorAll('.dialog-close').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            playClickSound();
            const dialog = btn.closest('.quote-dialog');
            if (dialog) {
                dialog.classList.add('hidden');
            }
        });
    });
}

function showPortraitDialog(characterId) {
    const dialog = document.getElementById(`${characterId}-dialog`);
    if (dialog) {
        dialog.classList.remove('hidden');
        playSound(600, 0.2, 'sine');
    }
}

// Particle System
function initializeParticleSystem() {
    // Create particles on various interactions
    document.addEventListener('click', (e) => {
        if (particlesEnabled && !e.target.closest('.particles-container')) {
            createParticles(3, 'normal', e.target);
        }
    }, true);
}

function createParticles(count, type = 'normal', element = null) {
    if (!particlesEnabled) return;
    
    const container = document.getElementById('particles-container');
    if (!container) return;
    
    const rect = element ? element.getBoundingClientRect() : { left: window.innerWidth / 2, top: window.innerHeight / 2 };
    const x = rect.left + (rect.width || 0) / 2;
    const y = rect.top + (rect.height || 0) / 2;
    
    for (let i = 0; i < count; i++) {
        const particle = document.createElement('div');
        particle.className = type === 'star' ? 'particle star-particle animating' : 'particle animating';
        
        const angle = (Math.PI * 2 * i) / count;
        const velocity = 30 + Math.random() * 20;
        const vx = Math.cos(angle) * velocity;
        const vy = Math.sin(angle) * velocity - 50; // Upward movement
        
        particle.style.left = x + 'px';
        particle.style.top = y + 'px';
        particle.style.setProperty('--vx', vx + 'px');
        particle.style.setProperty('--vy', vy + 'px');
        
        container.appendChild(particle);
        
        setTimeout(() => particle.remove(), 1000);
    }
}

// Attack Buttons
function initializeAttackButtons() {
    const attackButtons = document.querySelectorAll('.attack-btn');
    
    attackButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            if (btn.classList.contains('used')) return;
            
            const damage = parseInt(btn.dataset.damage) || 10;
            attackBoss(damage);
            btn.classList.add('used');
            playClickSound();
            createParticles(15, 'star', btn);
            
            setTimeout(() => {
                btn.classList.remove('used');
            }, 2000);
        });
    });
}

function attackBoss(damage) {
    bossHP = Math.max(0, bossHP - damage);
    
    const hpFill = document.getElementById('boss-hp-fill');
    const hpText = document.getElementById('boss-hp-text');
    
    if (hpFill) {
        hpFill.style.width = bossHP + '%';
    }
    
    if (hpText) {
        hpText.textContent = `HP: ${Math.round(bossHP)}/100`;
    }
    
    // Screen shake effect
    document.body.style.animation = 'none';
    setTimeout(() => {
        document.body.style.animation = 'screen-shake 0.3s ease-out';
    }, 10);
    
    // Show attack quote
    if (bossHP > 0) {
        const quotes = [
            "La barrière résiste!",
            "Continue d'attaquer!",
            "Tu progresses!",
            "Presque là!"
        ];
        showBossQuote({ text: quotes[Math.floor(Math.random() * quotes.length)] });
    }
    
    // Check if boss defeated
    if (bossHP <= 0 && !unlockedAchievements.has('boss-defeated')) {
        unlockAchievement('boss-defeated');
        createParticles(30, 'star');
        playSound(1000, 0.5, 'square');
    }
    
    addXP(damage);
}

// Game Transitions
function initializeGameTransitions() {
    const sections = document.querySelectorAll('.content-section');
    
    sections.forEach(section => {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    createScreenTransition();
                }
            });
        }, { threshold: 0.3 });
        
        observer.observe(section);
    });
}

function createScreenTransition() {
    const transition = document.createElement('div');
    transition.className = 'screen-transition';
    transition.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: var(--retro-dark);
        z-index: 10000;
        opacity: 0;
        pointer-events: none;
        animation: transition-flash 0.3s ease-out;
    `;
    document.body.appendChild(transition);
    
    setTimeout(() => transition.remove(), 300);
}

// Add CSS animations
const style = document.createElement('style');
style.textContent = `
    @keyframes screen-shake {
        0%, 100% { transform: translateX(0); }
        25% { transform: translateX(-5px); }
        75% { transform: translateX(5px); }
    }
    
    @keyframes transition-flash {
        0% { opacity: 0; }
        50% { opacity: 0.3; }
        100% { opacity: 0; }
    }
    
    @keyframes message-fade {
        0% { opacity: 0; transform: translateX(-50%) translateY(-10px); }
        20% { opacity: 1; transform: translateX(-50%) translateY(0); }
        80% { opacity: 1; transform: translateX(-50%) translateY(0); }
        100% { opacity: 0; transform: translateX(-50%) translateY(-10px); }
    }
`;
document.head.appendChild(style);

// Store original levelUp function
const originalLevelUpFunction = levelUp;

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
        createParticles(50, 'star');
        konamiCode = [];
    }
});

