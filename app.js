// --- app.js ---
// This is the core logic file for your Habit Tracker.
// It handles saving data, adding habits, and the new leveling system.

const STORAGE_KEY = "ascendHabits";

/**
 * HABIT DATA STRUCTURE
 * Each habit is an object:
 * {
 *   id: timestamp (unique),
 *   name: "Drink Water",
 *   goal: 30,
 *   streak: 5,
 *   lastCompleted: "2023-10-27"
 * }
 */

// 1. GET DATA: Retrieves habits from the browser's memory (localStorage)
function getHabits() {
    const data = localStorage.getItem(STORAGE_KEY);
    // If we have data, we parse it into a JavaScript array; otherwise, return an empty array.
    return data ? JSON.parse(data) : [];
}

// 2. SAVE DATA: Stores habits back into the browser's memory
function saveHabits(habits) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(habits));
}

// 3. ADD HABIT: Creates a new habit object and saves it
function addHabit(name, goal) {
    const habits = getHabits();
    const newHabit = {
        id: Date.now(), // Uses current time as a unique ID
        name: name,
        goal: parseInt(goal) || 30,
        streak: 0,
        lastCompleted: null
    };
    habits.push(newHabit);
    saveHabits(habits);
    return newHabit;
}

// 4. TOGGLE HABIT: Marks a habit as done for today and increases the streak
function toggleHabit(id) {
    const habits = getHabits();
    // Get today's date in YYYY-MM-DD format
    const today = new Date().toISOString().split('T')[0];
    const habitIndex = habits.findIndex(h => h.id === id);

    if (habitIndex > -1) {
        const habit = habits[habitIndex];
        
        // Only increase streak if it wasn't already completed today
        if (habit.lastCompleted !== today) {
            habit.streak += 1;
            habit.lastCompleted = today;
        }
        saveHabits(habits);
    }
    return habits;
}

// 5. XP SYSTEM (Project Feature): Calculates Level and XP
// Simple math: Each streak point = 10 XP. Every 100 XP = 1 Level.
function getPlayerStats() {
    const habits = getHabits();
    const totalStreaks = habits.reduce((sum, h) => sum + h.streak, 0);
    
    const totalXP = totalStreaks * 10;
    const currentLevel = Math.floor(totalXP / 100) + 1;
    const nextLevelXP = currentLevel * 100;
    const progressToNextLevel = (totalXP % 100); // 0 to 99

    return {
        level: currentLevel,
        xp: totalXP,
        progress: progressToNextLevel,
        nextLevelXP: 100
    };
}

// 6. HELPER: Formats the date nicely for the UI
function getCurrentDateString() {
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    return new Date().toLocaleDateString(undefined, options);
}

// 7. THEME: Applies the custom color from Settings
function applyTheme() {
    const hue = localStorage.getItem("ascendHue") || 245;
    document.documentElement.style.setProperty('--primary-hue', hue);
}

// 8. CHALLENGES: Pre-defined habits for users
const PRESET_CHALLENGES = [
    { name: "Hydration Hero", goal: 30, desc: "Drink 2L of water every day for a month." },
    { name: "Focus Master", goal: 14, desc: "25 mins of deep work daily for 2 weeks." },
    { name: "Active Soul", goal: 21, desc: "Exercise for 30 mins daily for 3 weeks." }
];

// EXPORT: Makes these functions available to all pages
window.HabitApp = {
    getHabits,
    saveHabits,
    addHabit,
    toggleHabit,
    getPlayerStats,
    getCurrentDateString,
    applyTheme,
    getChallenges: () => PRESET_CHALLENGES,
    
    // 9. MOOD TRACKING
    saveMood: (mood) => {
        const moods = JSON.parse(localStorage.getItem("ascendMoods") || "{}");
        const today = new Date().toISOString().split('T')[0];
        moods[today] = mood;
        localStorage.setItem("ascendMoods", JSON.stringify(moods));
    },
    getMoods: () => JSON.parse(localStorage.getItem("ascendMoods") || "{}"),

    // 10. BADGES SYSTEM
    getBadges: () => {
        const habits = HabitApp.getHabits();
        const totalStreaks = habits.reduce((sum, h) => sum + h.streak, 0);
        const maxStreak = Math.max(0, ...habits.map(h => h.streak));
        
        return [
            { id: 'first-step', name: 'First Step', desc: 'Add your first habit', earned: habits.length > 0 },
            { id: 'consistency', name: 'Consistency', desc: 'Reach a 3-day streak', earned: maxStreak >= 3 },
            { id: 'habit-master', name: 'Habit Master', desc: 'Reach a 10-day streak', earned: maxStreak >= 10 },
            { id: 'dedicated', name: 'Dedicated', desc: 'Earn 500 total XP', earned: (totalStreaks * 10) >= 500 }
        ];
    }
};

// RUN ON LOAD
applyTheme();
