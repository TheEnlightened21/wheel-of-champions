/**
 * hero-builder.js — Calculates hero stats from trait selections.
 * Pure stat calculation, no DOM manipulation.
 */

const HeroBuilder = {
    /**
     * Main entry point: process all traits and finalize hero stats.
     */
    finalize() {
        const t = STATE.traits;
        let hp = 80, atk = 10, def = 4, spd = 5;
        let specialType = 'damage';
        let crit = DATA.caps.heroBaseCrit;
        let dodge = DATA.caps.heroBaseDodge;
        let lifesteal = 0, thorns = 0, burn = 0, stun = 0;
        let ally = null;
        const tags = [];

        // Helper: safely check if a trait value contains a substring
        const has = (category, substring) => {
            const val = t[category];
            return val ? val.includes(substring) : false;
        };

        // ========== RACE ==========
        if (has('Race', 'Human'))       { hp += 8;  atk += 3; def += 3; spd += 3; tags.push('Balanced'); }
        if (has('Race', 'Elf'))         { spd += 6; atk += 1; dodge += 0.08; tags.push('Agile'); }
        if (has('Race', 'Dwarf'))       { def += 6; hp += 15; thorns += 3; tags.push('Sturdy'); }
        if (has('Race', 'Orc'))         { hp += 25; atk += 4; crit += 0.05; tags.push('Brutal'); }
        if (has('Race', 'Undead'))      { hp += 10; lifesteal += 0.20; tags.push('Undying'); }
        if (has('Race', 'Dragonborn'))  { atk += 5; hp += 20; burn += 0.15; tags.push('Scaled'); }
        if (has('Race', 'Half-Giant'))  { hp += 40; atk += 6; spd -= 2; tags.push('Massive'); }
        if (has('Race', 'Dark Elf'))    { atk += 3; spd += 4; crit += 0.06; tags.push('Shadowy'); }
        if (has('Race', 'Halfling'))    { spd += 5; dodge += 0.12; hp -= 5; tags.push('Nimble'); }
        if (has('Race', 'Tiefling'))    { atk += 4; burn += 0.10; tags.push('Hellish'); }

        // ========== STRENGTH ==========
        if (has('Strength', 'Weak'))            { atk -= 2; hp -= 10; tags.push('Feeble'); }
        if (has('Strength', 'Below Average'))   { atk -= 1; tags.push('Soft'); }
        if (has('Strength', 'Average'))         { atk += 1; tags.push('Steady'); }
        if (has('Strength', 'Strong'))          { atk += 6; hp += 12; tags.push('Powerful'); }
        if (has('Strength', 'Monster'))         { atk += 10; hp += 22; def -= 1; tags.push('Savage'); }
        if (has('Strength', 'Titanic'))         { atk += 15; hp += 35; def -= 2; spd -= 2; crit += 0.08; tags.push('Colossal'); }

        // ========== CLASS ==========
        if (has('Class', 'Warrior'))     { atk += 4; def += 4; specialType = 'damage'; tags.push('Vanguard'); }
        if (has('Class', 'Mage'))        { atk += 6; def -= 1; spd += 1; tags.push('Arcane'); }
        if (has('Class', 'Rogue'))       { atk += 5; spd += 6; def -= 1; specialType = 'backstab'; crit += 0.08; tags.push('Stealthy'); }
        if (has('Class', 'Cleric'))      { def += 3; hp += 18; specialType = 'heal'; tags.push('Holy'); }
        if (has('Class', 'Ranger'))      { atk += 3; spd += 4; crit += 0.04; tags.push('Marksman'); }
        if (has('Class', 'Berserker'))   { atk += 8; def -= 2; hp += 30; specialType = 'rage'; tags.push('Frenzied'); }
        if (has('Class', 'Paladin'))     { atk += 3; def += 5; hp += 15; specialType = 'defend'; tags.push('Righteous'); }
        if (has('Class', 'Necromancer')) { atk += 5; lifesteal += 0.15; specialType = 'pact'; tags.push('Deathly'); }
        if (has('Class', 'Monk'))        { atk += 3; spd += 5; dodge += 0.06; tags.push('Disciplined'); }
        if (has('Class', 'Bard'))        { atk += 2; spd += 3; hp += 10; specialType = 'buff'; tags.push('Inspiring'); }

        // ========== TRAIT ==========
        if (has('Trait', 'Fire-blooded'))   { atk += 3; burn += 0.12; tags.push('Blazing'); }
        if (has('Trait', 'Cursed'))         { atk += 6; hp -= 10; specialType = 'pact'; tags.push('Hexed'); }
        if (has('Trait', 'Blessed'))        { hp += 22; def += 3; specialType = 'defend'; tags.push('Divine'); }
        if (has('Trait', 'Quick-footed'))   { spd += 7; dodge += 0.07; tags.push('Swift'); }
        if (has('Trait', 'Giant'))          { hp += 40; atk += 5; spd -= 3; tags.push('Towering'); }
        if (has('Trait', 'Iron-skinned'))   { def += 8; thorns += 5; tags.push('Armored'); }
        if (has('Trait', 'Vampiric'))       { atk += 3; lifesteal += 0.25; specialType = 'vampiric'; tags.push('Bloodthirsty'); }
        if (has('Trait', 'Lucky'))          { spd += 3; atk += 2; def += 2; hp += 8; crit += 0.05; dodge += 0.04; tags.push('Fortunate'); }
        if (has('Trait', 'Shadow-touched')) { atk += 4; spd += 4; dodge += 0.05; tags.push('Ethereal'); }
        if (has('Trait', 'Thunder-born'))   { atk += 5; stun += 0.12; tags.push('Electric'); }
        if (has('Trait', 'Poison-veined'))  { atk += 3; burn += 0.10; tags.push('Venomous'); }
        if (has('Trait', 'Frost-heart'))    { def += 3; stun += 0.08; tags.push('Frozen'); }

        // ========== WEAPON ==========
        if (has('Weapon', 'Longsword'))    { atk += 4; tags.push('Blade'); }
        if (has('Weapon', 'Battle Axe'))   { atk += 6; crit += 0.04; tags.push('Axeman'); }
        if (has('Weapon', 'Staff'))        { atk += 5; tags.push('Channeler'); }
        if (has('Weapon', 'Daggers'))      { atk += 3; spd += 4; crit += 0.05; tags.push('Dual-Wield'); }
        if (has('Weapon', 'Bow'))          { atk += 4; spd += 2; crit += 0.03; tags.push('Sniper'); }
        if (has('Weapon', 'Warhammer'))    { atk += 7; spd -= 1; stun += 0.08; tags.push('Crusher'); }
        if (has('Weapon', 'Bare Fists'))   { atk += 2; spd += 3; dodge += 0.05; tags.push('Brawler'); }
        if (has('Weapon', 'Cursed Blade')) { atk += 8; hp -= 5; lifesteal += 0.10; tags.push('Doomed'); }
        if (has('Weapon', 'Holy Spear'))   { atk += 5; def += 2; tags.push('Sacred'); }
        if (has('Weapon', 'Chain Sickle')) { atk += 4; spd += 2; tags.push('Reaper'); }
        if (has('Weapon', 'Greatshield'))  { def += 6; atk += 1; thorns += 4; tags.push('Guardian'); }
        if (has('Weapon', 'Whip Blade'))   { atk += 5; spd += 3; tags.push('Lasher'); }

        // ========== ARMOR ==========
        if (has('Armor', 'Cloth'))         { spd += 4; tags.push('Light'); }
        if (has('Armor', 'Leather'))       { def += 2; spd += 2; tags.push('Nimble'); }
        if (has('Armor', 'Chainmail'))     { def += 4; tags.push('Linked'); }
        if (has('Armor', 'Plate'))         { def += 7; hp += 10; spd -= 1; tags.push('Heavy'); }
        if (has('Armor', 'Dragon Scale'))  { def += 5; hp += 15; burn += 0.05; tags.push('Draconic'); }
        if (has('Armor', 'Shadow Cloak'))  { dodge += 0.10; spd += 3; tags.push('Shrouded'); }
        if (has('Armor', 'Bone'))          { def += 4; lifesteal += 0.05; tags.push('Osseous'); }
        if (has('Armor', 'No Armor'))      { spd += 5; dodge += 0.04; tags.push('Unarmored'); }

        // ========== ALLY ==========
        if (has('Ally', 'Wolf'))        { atk += 3; ally = { name: 'Wolf 🐺', effect: '+ATK' }; tags.push('Pack'); }
        if (has('Ally', 'Hawk'))        { spd += 3; crit += 0.03; ally = { name: 'Hawk 🦅', effect: '+SPD/Crit' }; tags.push('Eagle-Eyed'); }
        if (has('Ally', 'Healer'))      { hp += 12; ally = { name: 'Squire 💚', effect: '+HP' }; tags.push('Tended'); }
        if (has('Ally', 'Fire Sprite')) { atk += 3; burn += 0.05; ally = { name: 'Sprite 🔥', effect: '+Burn' }; tags.push('Ignited'); }
        if (has('Ally', 'Shadow Imp'))  { dodge += 0.05; ally = { name: 'Imp 👤', effect: '+Dodge' }; tags.push('Mischievous'); }
        if (has('Ally', 'Hound'))       { atk += 2; ally = { name: 'Hound 🐕', effect: '+ATK' }; tags.push('Faithful'); }
        if (has('Ally', 'Golem'))       { def += 3; hp += 8; ally = { name: 'Golem 🪨', effect: '+DEF/HP' }; tags.push('Stony'); }
        if (has('Ally', 'Solo'))        { atk += 2; spd += 2; ally = null; tags.push('Lone Wolf'); }

        // ========== BLESSING ==========
        if (has('Blessing', 'Fire'))      { atk += 4; burn += 0.08; tags.push('Flame-Blessed'); }
        if (has('Blessing', 'Water'))     { hp += 15; def += 2; tags.push('Tide-Blessed'); }
        if (has('Blessing', 'Earth'))     { def += 4; hp += 20; thorns += 3; tags.push('Stone-Blessed'); }
        if (has('Blessing', 'Wind'))      { spd += 6; dodge += 0.06; tags.push('Storm-Blessed'); }
        if (has('Blessing', 'Light'))     { hp += 10; atk += 2; specialType = 'heal'; tags.push('Sun-Blessed'); }
        if (has('Blessing', 'Dark'))      { atk += 6; lifesteal += 0.10; specialType = 'vampiric'; tags.push('Night-Blessed'); }
        if (has('Blessing', 'War God'))   { atk += 5; crit += 0.07; tags.push('War-Favored'); }
        if (has('Blessing', 'Trickster')) { spd += 4; dodge += 0.08; tags.push('Chaos-Favored'); }

        // ========== PASSIVE CALCULATION ==========
        let passiveName, passiveType;
        if (thorns >= 5) {
            passiveName = `Thorns Aura (reflect ${Math.min(thorns, DATA.caps.thorns.max)} dmg)`;
            passiveType = 'thorns';
        } else if (lifesteal >= 0.25) {
            passiveName = 'Greater Vampirism (heal 25% dmg)';
            passiveType = 'lifesteal';
        } else if (dodge >= 0.20) {
            passiveName = 'Elusive (high dodge chance)';
            passiveType = 'dodge';
        } else if (crit >= 0.30) {
            passiveName = 'Deadly Precision (high crit)';
            passiveType = 'crit';
        } else if (stun >= 0.12) {
            passiveName = 'Concussive Blows (stun chance)';
            passiveType = 'stun';
        } else if (lifesteal > 0) {
            passiveName = `Minor Vampirism (${Math.round(lifesteal * 100)}% lifesteal)`;
            passiveType = 'lifesteal';
        } else if (thorns > 0) {
            passiveName = `Spiked Defense (reflect ${thorns} dmg)`;
            passiveType = 'thorns';
        } else {
            passiveName = 'Battle Hardened (balanced)';
            passiveType = 'balanced';
        }

        // ========== ASSIGN TO STATE ==========
        STATE.hero = {
            hp: Math.max(DATA.caps.hp.min, hp),
            maxHp: Math.max(DATA.caps.hp.min, hp),
            atk: Math.max(DATA.caps.atk.min, atk),
            def: Math.max(DATA.caps.def.min, def),
            spd: Math.max(DATA.caps.spd.min, spd),
            special: DATA.specialNames[specialType] || DATA.specialNames.damage,
            specialType: specialType,
            passive: passiveName,
            passiveType: passiveType,
            potions: DATA.caps.maxPotions,
            critChance: Math.min(DATA.caps.critChance.max, crit),
            dodgeChance: Math.min(DATA.caps.dodgeChance.max, dodge),
            lifesteal: Math.min(DATA.caps.lifesteal.max, lifesteal),
            thorns: Math.min(DATA.caps.thorns.max, thorns),
            burnChance: Math.min(DATA.caps.burnChance.max, burn),
            stunChance: Math.min(DATA.caps.stunChance.max, stun),
            potionCap: DATA.caps.maxPotions,
            ally: ally
        };
        STATE.heroCurrentHp = STATE.hero.maxHp;
        STATE.bonusTags = tags;

        UI.showFinalCharacter();
    }
};
