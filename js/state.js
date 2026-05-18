/**
 * state.js — Game state management.
 * Centralized, immutable-style reset via factory function.
 */

function createFreshState() {
    return {
        // Phase tracking
        phase: 'building',        // 'building' | 'kingdom' | 'fighting' | 'victory' | 'defeat'
        spinsLeft: DATA.categories.length,
        currentCategory: 0,
        traits: {},                // { 'Race': 'Elf 🧝', 'Strength': 'Strong 🦾', ... }

        region: {
            current: 'stonebridge',
            completed: []
        },

        // Hero stats (populated by hero-builder.js)
        hero: {
            hp: 0,
            maxHp: 0,
            atk: 0,
            def: 0,
            spd: 0,
            special: '',
            specialType: 'damage',
            passive: '',
            passiveType: 'balanced',
            potions: DATA.caps.maxPotions,
            critChance: DATA.caps.heroBaseCrit,
            dodgeChance: DATA.caps.heroBaseDodge,
            lifesteal: 0,
            thorns: 0,
            burnChance: 0,
            stunChance: 0,
            potionCap: DATA.caps.maxPotions,
            ally: null,           // { name: 'Wolf 🐺', effect: '+ATK' } or null
        },
        heroCurrentHp: 0,

        // Boss state
        currentBossIndex: 0,
        boss: null,               // Current boss object (copy from DATA.bosses)
        bossCurrentHp: 0,

        // Combat flags
        defending: false,
        bossDebuffTurns: 0,       // Stun turns remaining for boss
        heroBuffedTurns: 0,       // War Cry turns remaining
        burnDamage: 0,            // Current hero-applied burn DoT on boss
        heroBurnDamage: 0,        // Current boss-applied burn DoT on hero
        bonusTags: [],            // Visual tags for build summary

        // Kingdom meta-game state
        kingdom: {
            gold: DATA.kingdom.startingGold,
            weaponLevel: 0,
            inventory: [],
            mercenaries: [],
            activeContract: null,
            completedContracts: [],
            nextPath: 'safe',
            activePath: 'safe',
            lastMessage: 'The village gates are open. Spend wisely before the next hunt.'
        },

        contractStats: {
            potionsUsed: 0,
            specialsUsed: 0,
            endingHpPct: 1
        },

        mercState: {
            heroActions: 0,
            shieldBlockUsed: false
        },

        dev: {
            enabled: false,
            infiniteHealth: false
        },

        run: {
            startedAt: new Date().toISOString(),
            recorded: false
        },

        // Safety
        isSpinning: false,
        bossTurnTimer: null,      // setTimeout ID for boss turn
        combatActive: false,      // Guard against double-actions
    };
}

let STATE = createFreshState();

// Reset state completely (called on "Forge New Hero")
function resetState() {
    // Clear any pending timer
    if (STATE.bossTurnTimer) {
        clearTimeout(STATE.bossTurnTimer);
        STATE.bossTurnTimer = null;
    }
    STATE = createFreshState();
}
