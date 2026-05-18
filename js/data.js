/**
 * data.js — All static game data: categories, bosses, wheel colors.
 * No logic, pure constants.
 */

const DATA = {
    categories: [
        {
            name: 'Race',
            options: [
                'Human 👤', 'Elf 🧝', 'Dwarf ⛏️', 'Orc 👹', 'Undead 💀',
                'Dragonborn 🐉', 'Half-Giant 🦍', 'Dark Elf 🕷️', 'Halfling 🦶', 'Tiefling 😈'
            ]
        },
        {
            name: 'Strength',
            options: [
                'Weak 😓', 'Below Average 🤏', 'Average 💪', 'Strong 🦾',
                'Monster 👊', 'Titanic 🏔️'
            ]
        },
        {
            name: 'Class',
            options: [
                'Warrior ⚔️', 'Mage 🔮', 'Rogue 🗡️', 'Cleric ✨', 'Ranger 🏹',
                'Berserker 🤬', 'Paladin 🛡️', 'Necromancer ☠️', 'Monk 🥋', 'Bard 🎵'
            ]
        },
        {
            name: 'Trait',
            options: [
                'Fire-blooded 🔥', 'Cursed 👁️', 'Blessed 🙏', 'Quick-footed 💨',
                'Giant 🦍', 'Iron-skinned 🛡️', 'Vampiric 🧛', 'Lucky 🍀',
                'Shadow-touched 🌑', 'Thunder-born ⚡', 'Poison-veined 🐍', 'Frost-heart ❄️'
            ]
        },
        {
            name: 'Weapon',
            options: [
                'Longsword 🗡️', 'Battle Axe 🪓', 'Wizard Staff 🪄', 'Twin Daggers 🔪',
                'War Bow 🏹', 'Warhammer 🔨', 'Bare Fists ✊', 'Cursed Blade 🌑',
                'Holy Spear 🔱', 'Chain Sickle ⛓️', 'Greatshield 🛡️', 'Whip Blade 🐍'
            ]
        },
        {
            name: 'Armor',
            options: [
                'Cloth Robes 👘', 'Leather Armor 🦺', 'Chainmail ⛓️', 'Plate Armor 🛡️',
                'Dragon Scale 🐉', 'Shadow Cloak 🌑', 'Bone Carapace 💀', 'No Armor ✊'
            ]
        },
        {
            name: 'Ally',
            options: [
                'Wolf Companion 🐺', 'Hawk Familiar 🦅', 'Healer Squire 💚', 'Fire Sprite 🔥',
                'Shadow Imp 👤', 'Loyal Hound 🐕', 'Mini Golem 🪨', 'None (Solo) 🚶'
            ]
        },
        {
            name: 'Blessing',
            options: [
                'Fire Blessing 🔥', 'Water Blessing 💧', 'Earth Blessing 🪨', 'Wind Blessing 💨',
                'Light Blessing ☀️', 'Dark Blessing 🌑', 'War God Favor ⚔️', 'Trickster Favor 🃏'
            ]
        }
    ],

    bosses: [
        {
            id: 'goblin_chief',
            name: 'Goblin Chief Grubnuk',
            hp: 65, atk: 13, def: 3, spd: 6, icon: '👺',
            gold: 35,
            special: 'Sneak Stab (ignores half DEF)',
            specialType: 'pierce'
        },
        {
            id: 'shadow_knight',
            name: 'Shadow Knight Maldred',
            hp: 90, atk: 17, def: 7, spd: 8, icon: '🦹',
            gold: 48,
            special: 'Dark Slash (1.5x damage)',
            specialType: 'power'
        },
        {
            id: 'fire_drake',
            name: 'Fire Drake Ignathor',
            hp: 120, atk: 21, def: 5, spd: 10, icon: '🐉',
            gold: 62,
            special: 'Fire Breath (AoE + burn)',
            specialType: 'burn'
        },
        {
            id: 'lich_king',
            name: 'Lich King Vorkalth',
            hp: 150, atk: 25, def: 9, spd: 7, icon: '💀',
            gold: 78,
            special: 'Soul Drain (heals 30% dmg dealt)',
            specialType: 'lifesteal'
        },
        {
            id: 'demon_lord',
            name: 'Demon Lord Azrakar',
            hp: 200, atk: 30, def: 12, spd: 12, icon: '👿',
            gold: 96,
            special: 'Hellfire (2x dmg + heavy burn)',
            specialType: 'burn'
        },
        {
            id: 'ancient_dragon',
            name: 'Ancient Dragon Eldrithor',
            hp: 260, atk: 35, def: 15, spd: 14, icon: '🐲',
            gold: 140,
            special: 'Cataclysm (2.5x massive damage)',
            specialType: 'power'
        }
    ],

    kingdom: {
        startingGold: 45,
        innCost: 18,
        weaponBaseCost: 30,
        weaponCostStep: 22,
        weaponAtkBonus: 4,
        maxWeaponLevel: 5,
        shopItems: [
            {
                id: 'potion',
                name: 'Potion Satchel',
                icon: '🧪',
                cost: 16,
                description: 'Restore one potion charge, up to the cap.',
                effect: { potions: 1 },
                repeatable: true
            },
            {
                id: 'iron_charm',
                name: 'Iron Charm',
                icon: '❤️',
                cost: 34,
                description: '+18 max HP and immediate healing.',
                effect: { maxHp: 18 },
                repeatable: false
            },
            {
                id: 'warding_rune',
                name: 'Warding Rune',
                icon: '🛡️',
                cost: 38,
                description: '+3 defense for the gauntlet.',
                effect: { def: 3 },
                repeatable: false
            },
            {
                id: 'swift_boots',
                name: 'Swift Boots',
                icon: '💨',
                cost: 42,
                description: '+3 speed and +4% dodge.',
                effect: { spd: 3, dodgeChance: 0.04 },
                repeatable: false
            }
        ],
        mercenaries: [
            {
                id: 'sellsword',
                name: 'Sellsword',
                icon: '🗡️',
                cost: 45,
                description: '+5 attack. Strikes every 3 hero actions.',
                ability: 'Every 3 hero actions, deals 45% ATK as bonus damage.',
                effect: { atk: 5 }
            },
            {
                id: 'shieldbearer',
                name: 'Shieldbearer',
                icon: '🛡️',
                cost: 50,
                description: '+3 defense and +12 max HP. Blocks one lethal hit per fight.',
                ability: 'Once per fight, prevents lethal damage and leaves you at 1 HP.',
                effect: { def: 3, maxHp: 12 }
            },
            {
                id: 'apothecary',
                name: 'Apothecary',
                icon: '🌿',
                cost: 55,
                description: '+1 potion capacity. Potions heal 20% more.',
                ability: 'Potion healing is increased by 20%.',
                effect: { potionCap: 1 }
            },
            {
                id: 'fire_adept',
                name: 'Fire Adept',
                icon: '🔥',
                cost: 60,
                description: '+7% burn chance. Specials ignite if no burn is active.',
                ability: 'Damage specials apply a small burn when the boss is not already burning.',
                effect: { burnChance: 0.07 }
            }
        ],
        contracts: [
            {
                id: 'no_potions',
                name: 'Dry Victory',
                icon: '📜',
                description: 'Defeat the next boss without drinking a potion.',
                rewardText: '+30 gold',
                reward: { gold: 30 }
            },
            {
                id: 'specialist',
                name: 'Signature Flourish',
                icon: '✨',
                description: 'Use your special at least 2 times in the next fight.',
                rewardText: '+2 ATK, +18 gold',
                reward: { atk: 2, gold: 18 }
            },
            {
                id: 'bounty_route',
                name: 'Risk Premium',
                icon: '💰',
                description: 'Defeat the next boss on the Bounty Trail.',
                rewardText: '+45 gold',
                reward: { gold: 45 }
            },
            {
                id: 'bloodied',
                name: 'Bloodied But Unbowed',
                icon: '❤️',
                description: 'Win while ending at or below 50% HP.',
                rewardText: '+16 max HP',
                reward: { maxHp: 16 }
            }
        ],
        paths: [
            {
                id: 'safe',
                name: 'Guarded Road',
                icon: '🛤️',
                description: 'No modifier. Reliable march to the next boss.',
                bossHp: 1,
                bossAtk: 1,
                goldBonus: 0
            },
            {
                id: 'bounty',
                name: 'Bounty Trail',
                icon: '💰',
                description: 'Next boss is tougher, but pays +40% gold.',
                bossHp: 1.15,
                bossAtk: 1.1,
                goldBonus: 0.4
            },
            {
                id: 'shrine',
                name: 'Shrine Path',
                icon: '✨',
                description: 'Heal 20% before the fight, but earn less gold.',
                bossHp: 1,
                bossAtk: 0.95,
                goldBonus: -0.2,
                preHeal: 0.2
            }
        ]
    },

    wheelColors: [
        '#c0392b', '#d4a444', '#2c6e49', '#2980b9',
        '#8e44ad', '#e67e22', '#1abc9c', '#e74c3c',
        '#3498db', '#9b59b6', '#f39c12', '#2ecc71'
    ],

    // Scaling factor per boss index
    bossScaling: 0.08,

    // Special ability display names
    specialNames: {
        heal: 'Holy Light (heal 40% HP)',
        rage: 'Blood Rage (2.5x ATK, lose 10% HP)',
        pact: 'Dark Pact (3x ATK, lose 15% HP)',
        defend: 'Divine Shield (immune + reflect)',
        vampiric: 'Life Drain (heal 60% dmg)',
        backstab: 'Backstab (2x ATK, ignores DEF)',
        buff: 'War Cry (buff ATK 2 turns)',
        damage: 'Power Strike (1.8x ATK)'
    },

    // Caps to prevent broken builds
    caps: {
        hp: { min: 35 },
        atk: { min: 2 },
        def: { min: 0 },
        spd: { min: 1 },
        critChance: { max: 0.45 },
        dodgeChance: { max: 0.35 },
        lifesteal: { max: 0.30 },
        thorns: { max: 10 },
        burnChance: { max: 0.25 },
        stunChance: { max: 0.20 },
        maxPotions: 3,
        maxBonusTags: 8,
        burnDecay: 2,
        bossSpecialChance: 0.20,
        bossCritChance: 0.10,
        heroBaseCrit: 0.12,
        heroBaseDodge: 0.05,
        healAfterBoss: 0.25,
        potionHealPercent: 0.35,
        potionHealBonus: 15
    }
};

DATA.regions = [
    {
        id: 'stonebridge',
        name: 'Stonebridge',
        villageName: 'Stonebridge Village',
        icon: '🏰',
        intro: 'The village gates are open. Spend wisely before the next hunt.',
        bosses: DATA.bosses
    },
    {
        id: 'ashenpeak',
        name: 'Ashenpeak Dominion',
        villageName: 'Emberfall Bastion',
        icon: '🌋',
        intro: 'Ash falls over Emberfall. The next warband will not forgive weak steel.',
        bosses: [
            {
                id: 'slag_troll',
                name: 'Slag Troll Brakk',
                hp: 310, atk: 39, def: 16, spd: 9, icon: '🪨',
                gold: 165,
                special: 'Molten Hide (heavy thorns)',
                specialType: 'power'
            },
            {
                id: 'ember_witch',
                name: 'Ember Witch Vaelra',
                hp: 345, atk: 43, def: 14, spd: 16, icon: '🧙',
                gold: 185,
                special: 'Cinder Hex (burn)',
                specialType: 'burn'
            },
            {
                id: 'iron_maw',
                name: 'Iron Maw Behemoth',
                hp: 410, atk: 48, def: 22, spd: 8, icon: '🐲',
                gold: 210,
                special: 'Crushing Bite (1.5x damage)',
                specialType: 'power'
            },
            {
                id: 'void_lancer',
                name: 'Void Lancer Soryn',
                hp: 380, atk: 55, def: 18, spd: 22, icon: '🗡️',
                gold: 235,
                special: 'Phase Thrust (ignores half DEF)',
                specialType: 'pierce'
            },
            {
                id: 'grave_colossus',
                name: 'Grave Colossus Morvane',
                hp: 500, atk: 58, def: 26, spd: 10, icon: '💀',
                gold: 270,
                special: 'Ossuary Drain (heals 30% dmg dealt)',
                specialType: 'lifesteal'
            },
            {
                id: 'storm_tyrant',
                name: 'Storm Tyrant Auralis',
                hp: 540, atk: 66, def: 24, spd: 24, icon: '⚡',
                gold: 315,
                special: 'Thunder Rupture (2x damage)',
                specialType: 'power'
            },
            {
                id: 'obsidian_king',
                name: 'Obsidian King Maelgor',
                hp: 680, atk: 76, def: 32, spd: 18, icon: '👑',
                gold: 420,
                special: 'Crown of Ruin (2.5x massive damage)',
                specialType: 'power'
            }
        ]
    }
];

const GameData = {
    region(regionId) {
        const id = regionId || (typeof STATE !== 'undefined' && STATE.region ? STATE.region.current : 'stonebridge');
        return DATA.regions.find(region => region.id === id) || DATA.regions[0];
    },

    regionIndex(regionId) {
        const id = regionId || (typeof STATE !== 'undefined' && STATE.region ? STATE.region.current : 'stonebridge');
        return Math.max(0, DATA.regions.findIndex(region => region.id === id));
    },

    bosses(regionId) {
        return this.region(regionId).bosses;
    },

    nextRegion(regionId) {
        return DATA.regions[this.regionIndex(regionId) + 1] || null;
    },

    totalBosses() {
        return DATA.regions.reduce((total, region) => total + region.bosses.length, 0);
    }
};

// Freeze to prevent accidental mutation
Object.freeze(DATA);
Object.freeze(DATA.categories);
Object.freeze(DATA.bosses);
Object.freeze(DATA.regions);
Object.freeze(DATA.wheelColors);
Object.freeze(DATA.caps);
DATA.categories.forEach(cat => Object.freeze(cat.options));
DATA.regions.forEach(region => Object.freeze(region.bosses));
