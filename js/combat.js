/**
 * combat.js — Battle system: player actions, boss AI, damage calculations.
 * All combat logic, no direct DOM manipulation (uses UI module for display).
 *
 * NEW: refreshStatusEffects() — updates the #statusBar with active effect chips.
 * NEW: Visual animation helpers — animateBossHit(), animateHeroHit(), animateHeal(),
 *       animateSpecial() — add/remove CSS classes for shake/flash effects.
 */

const Combat = {
    /** Start the boss gauntlet */
    start() {
        this.clearTimer();
        STATE.phase = 'fighting';
        STATE.hero.potions = Math.min(STATE.hero.potionCap, STATE.hero.potions);
        STATE.defending = false;
        STATE.bossDebuffTurns = 0;
        STATE.heroBuffedTurns = 0;
        STATE.burnDamage = 0;
        STATE.heroBurnDamage = 0;
        STATE.combatActive = false;
        STATE.contractStats = { potionsUsed: 0, specialsUsed: 0, endingHpPct: 1 };
        STATE.mercState = { heroActions: 0, shieldBlockUsed: false };

        UI.showCombatScreen();
        this.spawnBoss(STATE.currentBossIndex);
    },

    /** Clear pending boss turn timer */
    clearTimer() {
        if (STATE.bossTurnTimer) {
            clearTimeout(STATE.bossTurnTimer);
            STATE.bossTurnTimer = null;
        }
    },

    /** Spawn a boss by index */
    spawnBoss(index) {
        this.clearTimer();
        const bosses = GameData.bosses();
        const template = bosses[index];
        const path = Kingdom.getPath(STATE.kingdom.activePath);
        const scale = 1 + index * DATA.bossScaling;

        STATE.boss = {
            ...template,
            hp: Math.floor(template.hp * scale * path.bossHp),
            atk: Math.floor(template.atk * scale * path.bossAtk),
            def: Math.floor(template.def * scale),
            spd: Math.floor(template.spd * scale),
        };
        STATE.bossCurrentHp = STATE.boss.hp;
        STATE.defending = false;
        STATE.bossDebuffTurns = 0;
        STATE.burnDamage = 0;
        STATE.heroBurnDamage = 0;
        STATE.combatActive = false;
        STATE.mercState = { heroActions: 0, shieldBlockUsed: false };

        UI.showBossSpawned(index);
        this.refreshUI();
        this.refreshStatusEffects();
        this.enableButtons(true);
    },

    /** Add a line to the combat log */
    log(msg, cls = 'log-info') {
        const log = document.getElementById('combatLog');
        log.insertAdjacentHTML('beforeend', `<div class="${cls}">${msg}</div>`);
        log.scrollTop = log.scrollHeight;
    },

    /** Update HP bars and text */
    refreshUI() {
        const bPct = Math.max(0, (STATE.bossCurrentHp / STATE.boss.hp) * 100);
        document.getElementById('bossHPBar').style.width = bPct + '%';
        document.getElementById('bossHPText').textContent =
            `HP: ${Math.max(0, STATE.bossCurrentHp)} / ${STATE.boss.hp}`;

        const hPct = Math.max(0, (STATE.heroCurrentHp / STATE.hero.maxHp) * 100);
        document.getElementById('heroHPBar').style.width = hPct + '%';
        document.getElementById('heroHPText').textContent =
            `HP: ${Math.max(0, STATE.heroCurrentHp)} / ${STATE.hero.maxHp}`;

        const potionBtn = document.getElementById('btnPotion');
        potionBtn.textContent = `🧪 Potion (${STATE.hero.potions}/${STATE.hero.potionCap})`;
        if (!potionBtn.disabled) {
            potionBtn.disabled = STATE.hero.potions <= 0 || STATE.heroCurrentHp >= STATE.hero.maxHp;
        }
    },

    /**
     * Refresh the status effect chips above the hero HP bar.
     * Shows: 🔥 boss burn, 🔥 hero burn, 😵 stun, 🛡️ defending, 💪 war cry buff.
     */
    refreshStatusEffects() {
        const bar = document.getElementById('statusBar');
        if (!bar) return;

        const chips = [];

        if (STATE.burnDamage > 0) {
            chips.push(`<span class="status-chip burn-boss">🔥 Boss Burn ${STATE.burnDamage}/turn</span>`);
        }
        if (STATE.heroBurnDamage > 0) {
            chips.push(`<span class="status-chip burn-hero">🔥 You Burn ${STATE.heroBurnDamage}/turn</span>`);
        }
        if (STATE.bossDebuffTurns > 0) {
            chips.push(`<span class="status-chip stun">😵 Boss Stunned ×${STATE.bossDebuffTurns}</span>`);
        }
        if (STATE.defending) {
            chips.push(`<span class="status-chip defend">🛡️ Defending</span>`);
        }
        if (STATE.heroBuffedTurns > 0) {
            chips.push(`<span class="status-chip buff">💪 War Cry ×${STATE.heroBuffedTurns}</span>`);
        }

        bar.innerHTML = chips.join('');
    },

    // ==================== ANIMATION HELPERS ====================

    /** Shake the boss HP bar panel + optional gold flash for crit */
    animateBossHit(isCrit = false) {
        const bar = document.getElementById('bossHPBar');
        if (!bar) return;
        const outer = bar.parentElement;
        outer.classList.remove('anim-shake-boss', 'anim-flash-gold');
        // Force reflow so re-adding the class triggers the animation again
        void outer.offsetWidth;
        outer.classList.add('anim-shake-boss');
        if (isCrit) outer.classList.add('anim-flash-gold');
        setTimeout(() => {
            outer.classList.remove('anim-shake-boss', 'anim-flash-gold');
        }, 450);
    },

    /** Shake the hero HP bar panel on damage */
    animateHeroHit() {
        const bar = document.getElementById('heroHPBar');
        if (!bar) return;
        const outer = bar.parentElement;
        outer.classList.remove('anim-shake-hero', 'anim-flash-red');
        void outer.offsetWidth;
        outer.classList.add('anim-shake-hero', 'anim-flash-red');
        setTimeout(() => {
            outer.classList.remove('anim-shake-hero', 'anim-flash-red');
        }, 450);
    },

    /** Green flash on hero heal */
    animateHeal() {
        const bar = document.getElementById('heroHPBar');
        if (!bar) return;
        const outer = bar.parentElement;
        outer.classList.remove('anim-flash-green');
        void outer.offsetWidth;
        outer.classList.add('anim-flash-green');
        setTimeout(() => outer.classList.remove('anim-flash-green'), 550);
    },

    /** Purple flash on special ability */
    animateSpecial() {
        const btn = document.getElementById('btnSpecial');
        if (!btn) return;
        btn.classList.remove('anim-flash-purple');
        void btn.offsetWidth;
        btn.classList.add('anim-flash-purple');
        setTimeout(() => btn.classList.remove('anim-flash-purple'), 550);
    },

    // ==================== CORE UTILITIES ====================

    /** Enable/disable all combat buttons */
    enableButtons(on) {
        const ids = ['btnAttack', 'btnDefend', 'btnSpecial', 'btnPotion'];
        ids.forEach(id => {
            const btn = document.getElementById(id);
            if (btn) btn.disabled = !on;
        });
        if (on) {
            document.getElementById('btnPotion').disabled =
                STATE.hero.potions <= 0 || STATE.heroCurrentHp >= STATE.hero.maxHp;
        }
    },

    /** Check if combat should end (boss dead or hero dead) */
    checkEnd() {
        if (STATE.dev.infiniteHealth && STATE.heroCurrentHp <= 0) {
            STATE.heroCurrentHp = STATE.hero.maxHp;
            this.refreshUI();
            this.refreshStatusEffects();
            this.log('🧪 Developer Mode restores your HP.', 'log-special');
            return false;
        }
        if (STATE.bossCurrentHp <= 0) {
            STATE.bossCurrentHp = 0;
            this.refreshUI();
            this.refreshStatusEffects();
            this.bossDefeated();
            return true;
        }
        if (STATE.heroCurrentHp <= 0) {
            STATE.heroCurrentHp = 0;
            this.refreshUI();
            this.refreshStatusEffects();
            this.heroDefeated();
            return true;
        }
        return false;
    },

    /** Apply thorns damage to boss */
    applyThorns() {
        if (STATE.hero.thorns > 0 && STATE.bossCurrentHp > 0) {
            STATE.bossCurrentHp -= STATE.hero.thorns;
            this.log(`🌵 Thorns reflect <span class="log-hit">${STATE.hero.thorns} damage</span>!`);
            this.animateBossHit();
        }
    },

    /** Apply burn DoT to boss */
    applyBurn() {
        if (STATE.burnDamage > 0 && STATE.bossCurrentHp > 0) {
            STATE.bossCurrentHp -= STATE.burnDamage;
            this.log(`🔥 Burn deals <span class="log-hit">${STATE.burnDamage} damage</span>!`);
            STATE.burnDamage = Math.max(0, STATE.burnDamage - DATA.caps.burnDecay);
            this.animateBossHit();
        }
    },

    /** Apply burn DoT to hero */
    applyHeroBurn() {
        if (STATE.heroBurnDamage > 0 && STATE.heroCurrentHp > 0) {
            STATE.heroCurrentHp -= STATE.heroBurnDamage;
            this.protectInfiniteHealth();
            this.log(`🔥 You burn for <span class="log-hit">${STATE.heroBurnDamage} damage</span>!`);
            STATE.heroBurnDamage = Math.max(0, STATE.heroBurnDamage - DATA.caps.burnDecay);
            this.animateHeroHit();
        }
    },

    /** Schedule boss turn or skip if stunned */
    scheduleBossTurn() {
        if (STATE.bossDebuffTurns > 0) {
            STATE.bossDebuffTurns--;
            this.log('😵 Boss is stunned — turn skipped!', 'log-special');
            this.refreshStatusEffects();
            this.enableButtons(true);
            STATE.combatActive = false;
            return;
        }
        STATE.bossTurnTimer = setTimeout(() => this.bossTurn(), 900);
    },

    hasMerc(mercId) {
        return STATE.kingdom.mercenaries.includes(mercId);
    },

    protectInfiniteHealth() {
        if (STATE.dev.infiniteHealth && STATE.heroCurrentHp <= 0) {
            STATE.heroCurrentHp = STATE.hero.maxHp;
            this.log('🧪 Developer Mode prevents defeat.', 'log-special');
            this.animateHeal();
            return true;
        }
        return false;
    },

    recordHeroAction() {
        STATE.mercState.heroActions++;
        if (this.hasMerc('sellsword') && STATE.mercState.heroActions % 3 === 0 && STATE.bossCurrentHp > 0) {
            const dmg = Math.max(1, Math.floor(STATE.hero.atk * 0.45));
            STATE.bossCurrentHp -= dmg;
            this.log(`🗡️ Sellsword follows up for <span class="log-hit">${dmg} damage</span>!`, 'log-special');
            this.animateBossHit();
        }
    },

    maybeFireAdeptIgnite() {
        if (this.hasMerc('fire_adept') && STATE.burnDamage <= 0 && STATE.bossCurrentHp > 0) {
            STATE.burnDamage = Math.max(2, Math.floor(STATE.hero.atk * 0.2));
            this.log(`🔥 Fire Adept ignites the boss (${STATE.burnDamage}/turn)!`, 'log-special');
        }
    },

    // ==================== PLAYER ACTIONS ====================

    playerAttack() {
        if (STATE.combatActive) return;
        STATE.combatActive = true;
        this.clearTimer();
        this.enableButtons(false);

        // War Cry buff
        let bonusAtk = 0;
        if (STATE.heroBuffedTurns > 0) {
            bonusAtk = Math.floor(STATE.hero.atk * 0.3);
            STATE.heroBuffedTurns--;
            this.log(`💪 War Cry: +${bonusAtk} ATK (${STATE.heroBuffedTurns} turns left)`, 'log-special');
        }

        // Pre-damage effects
        this.applyHeroBurn();
        if (this.checkEnd()) { STATE.combatActive = false; return; }
        this.applyBurn();
        if (this.checkEnd()) { STATE.combatActive = false; return; }

        // Damage calc
        let dmg = Math.max(1, (STATE.hero.atk + bonusAtk) - STATE.boss.def + Math.floor(Math.random() * 6));
        const crit = Math.random() < STATE.hero.critChance;
        if (crit) dmg = Math.floor(dmg * 2);

        // Proc effects
        if (Math.random() < STATE.hero.stunChance && STATE.bossCurrentHp > 0) {
            STATE.bossDebuffTurns = 1;
            this.log('⚡ Stunning blow! Boss stunned!', 'log-special');
        }
        if (Math.random() < STATE.hero.burnChance) {
            STATE.burnDamage = Math.max(STATE.burnDamage, Math.floor(STATE.hero.atk * 0.3));
            this.log(`🔥 Ignited! (burn: ${STATE.burnDamage}/turn)`, 'log-special');
        }

        STATE.bossCurrentHp -= dmg;
        this.log(`⚔️ Strike for <span class="log-hit">${dmg} damage</span>${crit ? ' 💥CRIT!' : ''}!`);
        this.animateBossHit(crit);
        this.recordHeroAction();

        // Lifesteal
        if (STATE.hero.lifesteal > 0) {
            const heal = Math.floor(dmg * STATE.hero.lifesteal);
            if (heal > 0) {
                STATE.heroCurrentHp = Math.min(STATE.hero.maxHp, STATE.heroCurrentHp + heal);
                this.log(`🩸 Lifesteal: <span class="log-heal">+${heal} HP</span>.`);
                this.animateHeal();
            }
        }

        if (this.checkEnd()) { STATE.combatActive = false; return; }
        this.applyThorns();
        if (this.checkEnd()) { STATE.combatActive = false; return; }
        this.refreshUI();
        this.refreshStatusEffects();
        this.scheduleBossTurn();
    },

    playerDefend() {
        if (STATE.combatActive) return;
        STATE.combatActive = true;
        this.clearTimer();
        this.enableButtons(false);
        STATE.defending = true;
        this.log('🛡️ Bracing — defense raised!');
        this.recordHeroAction();

        this.applyHeroBurn();
        if (this.checkEnd()) { STATE.combatActive = false; return; }
        this.applyBurn();
        if (this.checkEnd()) { STATE.combatActive = false; return; }
        this.applyThorns();
        if (this.checkEnd()) { STATE.combatActive = false; return; }
        this.refreshUI();
        this.refreshStatusEffects();
        this.scheduleBossTurn();
    },

    playerSpecial() {
        if (STATE.combatActive) return;
        STATE.combatActive = true;
        this.clearTimer();
        this.enableButtons(false);
        this.animateSpecial();
        STATE.contractStats.specialsUsed++;

        this.applyHeroBurn();
        if (this.checkEnd()) { STATE.combatActive = false; return; }
        this.applyBurn();
        if (this.checkEnd()) { STATE.combatActive = false; return; }

        const st = STATE.hero.specialType;

        // --- Non-damage specials ---
        if (st === 'heal') {
            const heal = Math.floor(STATE.hero.maxHp * 0.4);
            STATE.heroCurrentHp = Math.min(STATE.hero.maxHp, STATE.heroCurrentHp + heal);
            this.log(`✨ <span class="log-heal">Holy Light!</span> +${heal} HP!`, 'log-special');
            this.animateHeal();
            this.recordHeroAction();
            this.refreshUI();
            this.refreshStatusEffects();
            this.scheduleBossTurn();
            return;
        }
        if (st === 'defend') {
            STATE.defending = true;
            const reflect = Math.max(1, Math.floor(STATE.hero.atk * 0.6) - STATE.boss.def);
            STATE.bossCurrentHp -= reflect;
            this.log(`🛡️ <span class="log-special">Divine Shield!</span> Immune + reflect ${reflect}!`, 'log-special');
            this.animateBossHit();
            this.recordHeroAction();
            if (this.checkEnd()) { STATE.combatActive = false; return; }
            this.refreshUI();
            this.refreshStatusEffects();
            this.scheduleBossTurn();
            return;
        }
        if (st === 'buff') {
            STATE.heroBuffedTurns = 2;
            this.log('📯 <span class="log-special">War Cry!</span> ATK boosted 2 turns!', 'log-special');
            this.recordHeroAction();
            this.refreshUI();
            this.refreshStatusEffects();
            this.scheduleBossTurn();
            return;
        }

        // --- Damage specials ---
        let dmg;
        if (st === 'rage') {
            dmg = Math.floor(STATE.hero.atk * 2.5) - STATE.boss.def;
            const recoil = Math.floor(STATE.hero.maxHp * 0.1);
            STATE.heroCurrentHp -= recoil;
            this.protectInfiniteHealth();
            this.log(`🤬 <span class="log-special">Blood Rage!</span> (recoil -${recoil} HP)`, 'log-special');
            this.animateHeroHit();
        } else if (st === 'pact') {
            dmg = Math.floor(STATE.hero.atk * 3) - STATE.boss.def;
            const recoil = Math.floor(STATE.hero.maxHp * 0.15);
            STATE.heroCurrentHp -= recoil;
            this.protectInfiniteHealth();
            this.log(`👁️ <span class="log-special">Dark Pact!</span> (recoil -${recoil} HP)`, 'log-special');
            this.animateHeroHit();
        } else if (st === 'backstab') {
            dmg = Math.floor(STATE.hero.atk * 2); // Ignores DEF
            this.log('🗡️ <span class="log-special">Backstab!</span> Ignore DEF!', 'log-special');
        } else if (st === 'vampiric') {
            dmg = Math.floor(STATE.hero.atk * 1.8) - STATE.boss.def;
            const heal = Math.floor(Math.max(1, dmg) * 0.6);
            STATE.heroCurrentHp = Math.min(STATE.hero.maxHp, STATE.heroCurrentHp + heal);
            this.log(`🧛 <span class="log-special">Life Drain!</span> (heal +${heal} HP)`, 'log-special');
            this.animateHeal();
        } else {
            dmg = Math.floor(STATE.hero.atk * 1.8) - STATE.boss.def + Math.floor(Math.random() * 6);
            this.log('✨ <span class="log-special">Power Strike!</span>', 'log-special');
        }

        dmg = Math.max(1, dmg);
        STATE.bossCurrentHp -= dmg;
        this.animateBossHit();
        this.maybeFireAdeptIgnite();
        this.recordHeroAction();

        // Lifesteal on damage specials (but not vampiric which already healed)
        if (STATE.hero.lifesteal > 0 && st !== 'vampiric') {
            const lsHeal = Math.floor(dmg * STATE.hero.lifesteal);
            if (lsHeal > 0) {
                STATE.heroCurrentHp = Math.min(STATE.hero.maxHp, STATE.heroCurrentHp + lsHeal);
                this.log(`🩸 Lifesteal: +${lsHeal} HP.`, 'log-heal');
                this.animateHeal();
            }
        }

        if (this.checkEnd()) { STATE.combatActive = false; return; }
        this.applyThorns();
        if (this.checkEnd()) { STATE.combatActive = false; return; }
        this.refreshUI();
        this.refreshStatusEffects();
        this.scheduleBossTurn();
    },

    playerPotion() {
        if (STATE.combatActive) return;
        if (STATE.hero.potions <= 0 || STATE.heroCurrentHp >= STATE.hero.maxHp) return;
        STATE.combatActive = true;
        this.clearTimer();
        this.enableButtons(false);

        STATE.hero.potions--;
        STATE.contractStats.potionsUsed++;
        const heal = Math.floor(STATE.hero.maxHp * DATA.caps.potionHealPercent) +
                     Math.floor(Math.random() * DATA.caps.potionHealBonus);
        const mercBonus = this.hasMerc('apothecary') ? Math.floor(heal * 0.2) : 0;
        STATE.heroCurrentHp = Math.min(STATE.hero.maxHp, STATE.heroCurrentHp + heal + mercBonus);
        this.log(`🧪 <span class="log-heal">Potion!</span> +${heal + mercBonus} HP (${STATE.hero.potions} left)`);
        this.animateHeal();
        this.recordHeroAction();
        this.refreshUI();
        this.refreshStatusEffects();
        this.scheduleBossTurn();
    },

    // ==================== BOSS TURN ====================

    bossTurn() {
        this.clearTimer();

        const bossIdx = STATE.currentBossIndex;
        // Guard: shouldn't fire after gauntlet ends, but just in case
        const bosses = GameData.bosses();
        if (bossIdx >= bosses.length) { STATE.combatActive = false; return; }

        const bossData = bosses[bossIdx];
        let dmg;
        let bossLifesteal = false;
        const useSpecial = Math.random() < DATA.caps.bossSpecialChance;

        if (useSpecial) {
            // Boss-specific special logic
            switch (bossData.specialType) {
                case 'pierce':
                    dmg = STATE.boss.atk - Math.floor(STATE.hero.def * 0.5);
                    break;
                case 'power':
                    dmg = Math.floor(STATE.boss.atk * 1.5) - STATE.hero.def;
                    break;
                case 'burn':
                    dmg = STATE.boss.atk - STATE.hero.def;
                    STATE.heroBurnDamage = Math.max(STATE.heroBurnDamage, Math.floor(STATE.boss.atk * 0.25));
                    break;
                case 'lifesteal':
                    dmg = STATE.boss.atk - STATE.hero.def;
                    bossLifesteal = true;
                    break;
                default:
                    dmg = STATE.boss.atk - STATE.hero.def;
            }
            dmg = Math.max(1, dmg);
            this.log(`💢 ${STATE.boss.name} uses <span class="log-special">${bossData.special}</span>!`, 'log-special');
        } else {
            dmg = Math.max(1, STATE.boss.atk - STATE.hero.def + Math.floor(Math.random() * 5));
        }

        // Defend handling
        if (STATE.defending) {
            if (STATE.hero.specialType === 'defend') {
                dmg = 0;
                this.log('🛡️ Divine Shield absorbs the blow completely!');
            } else {
                dmg = Math.floor(dmg * 0.4);
                this.log('🛡️ Defense reduces the blow!');
            }
            STATE.defending = false;
        }

        // Dodge check
        if (Math.random() < STATE.hero.dodgeChance && dmg > 0) {
            dmg = 0;
            this.log('💨 Dodged!', 'log-heal');
        }

        // Boss crit
        const bossCrit = Math.random() < DATA.caps.bossCritChance;
        const finalDmg = bossCrit ? Math.floor(dmg * 2) : dmg;

        if (finalDmg > 0) {
            let actualDmg = finalDmg;
            if (this.hasMerc('shieldbearer') && !STATE.mercState.shieldBlockUsed && STATE.heroCurrentHp - finalDmg <= 0) {
                actualDmg = Math.max(0, STATE.heroCurrentHp - 1);
                STATE.mercState.shieldBlockUsed = true;
                this.log('🛡️ Shieldbearer blocks a lethal blow!', 'log-special');
            }
            STATE.heroCurrentHp -= actualDmg;
            this.protectInfiniteHealth();
            this.log(`👊 ${STATE.boss.name} deals <span class="log-hit">${actualDmg} damage</span>${bossCrit ? ' 💢CRIT!' : ''}!`);
            this.animateHeroHit();
            if (bossLifesteal) {
                const heal = Math.floor(actualDmg * 0.3);
                STATE.bossCurrentHp = Math.min(STATE.boss.hp, STATE.bossCurrentHp + heal);
                this.log(`💀 ${STATE.boss.name} drains <span class="log-heal">+${heal} HP</span>.`, 'log-special');
            }
        } else {
            this.log(`👊 ${STATE.boss.name} attacks — no damage!`);
        }

        // Thorns after boss attack
        if (finalDmg > 0 && STATE.hero.thorns > 0 && STATE.bossCurrentHp > 0) {
            STATE.bossCurrentHp -= STATE.hero.thorns;
            this.log(`🌵 Thorns reflect <span class="log-hit">${STATE.hero.thorns} damage</span>!`);
            this.animateBossHit();
        }

        if (this.checkEnd()) { STATE.combatActive = false; return; }
        this.refreshUI();
        this.refreshStatusEffects();
        this.enableButtons(true);
        STATE.combatActive = false;
        if (typeof SaveManager !== 'undefined') SaveManager.saveAuto();
    },

    // ==================== BATTLE RESOLUTION ====================

    bossDefeated() {
        this.clearTimer();
        this.enableButtons(false);
        STATE.burnDamage = 0;
        STATE.heroBurnDamage = 0;
        STATE.contractStats.endingHpPct = STATE.heroCurrentHp / STATE.hero.maxHp;
        this.log(`🏆 ${STATE.boss.name} defeated!`, 'log-boss');
        const path = Kingdom.getPath(STATE.kingdom.activePath);
        const bosses = GameData.bosses();
        const baseGold = bosses[STATE.currentBossIndex].gold || 30;
        const gold = Math.max(0, Math.floor(baseGold * (1 + path.goldBonus)));
        Kingdom.addGold(gold, `${path.name} reward`);
        Kingdom.resolveContract();

        // Post-battle heal
        const heal = Math.floor(STATE.hero.maxHp * DATA.caps.healAfterBoss);
        STATE.heroCurrentHp = Math.min(STATE.hero.maxHp, STATE.heroCurrentHp + heal);
        this.log(`<span class="log-heal">💚 Recover ${heal} HP.</span>`);
        this.animateHeal();

        // Restore one potion (up to max)
        if (STATE.hero.potions < STATE.hero.potionCap) {
            STATE.hero.potions++;
        }
        this.refreshUI();
        this.refreshStatusEffects();

        STATE.currentBossIndex++;
        if (STATE.currentBossIndex >= bosses.length) {
            const nextRegion = GameData.nextRegion();
            if (nextRegion) {
                if (!STATE.region.completed.includes(STATE.region.current)) {
                    STATE.region.completed.push(STATE.region.current);
                }
                STATE.region.current = nextRegion.id;
                STATE.currentBossIndex = 0;
                STATE.boss = null;
                STATE.kingdom.nextPath = 'safe';
                STATE.kingdom.activePath = 'safe';
                STATE.kingdom.lastMessage = `${nextRegion.name} unlocked. ${nextRegion.intro}`;
                setTimeout(() => UI.showKingdom(), 1200);
            } else {
                setTimeout(() => UI.showVictory(), 1200);
            }
        } else {
            setTimeout(() => UI.showKingdom(), 1000);
            document.getElementById('combatActions').classList.add('hidden');
        }
        STATE.combatActive = false;
    },

    heroDefeated() {
        this.clearTimer();
        this.enableButtons(false);
        document.getElementById('combatActions').classList.add('hidden');
        document.getElementById('btnContinue').classList.add('hidden');
        this.log(`<div class="log-hit">💀 Fallen... ${STATE.boss.name} wins.</div>`);
        setTimeout(() => UI.showDefeat(), 1000);
        STATE.combatActive = false;
    },

    nextBoss() {
        this.clearTimer();
        STATE.phase = 'fighting';
        STATE.heroBuffedTurns = 0;
        document.getElementById('btnContinue').classList.add('hidden');
        document.getElementById('combatActions').classList.remove('hidden');
        UI.showCombatScreen();
        this.spawnBoss(STATE.currentBossIndex);
    }
};
