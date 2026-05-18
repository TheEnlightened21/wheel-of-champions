/**
 * ui.js — All DOM manipulation and screen transitions.
 * No game logic — purely rendering and visibility.
 *
 * NEW: renderBossPreview() — shows upcoming boss stats/special in the Kingdom hub.
 * NEW: showVictory/showDefeat use result-pop animation class.
 * NEW: btnEmbark gets pulse animation while in kingdom.
 */

const UI = {
    /** Render the app after loading a saved STATE object */
    renderFromState() {
        Combat.clearTimer();
        document.getElementById('wheelWrapper').classList.add('hidden');
        document.getElementById('btnSpin').classList.add('hidden');
        document.getElementById('btnFight').classList.add('hidden');
        document.getElementById('btnReset').classList.add('hidden');
        document.getElementById('charPanel').classList.add('hidden');
        document.getElementById('kingdomArea').classList.add('hidden');
        document.getElementById('combatArea').classList.add('hidden');
        document.getElementById('resultArea').classList.add('hidden');

        if (STATE.currentCategory < DATA.categories.length) {
            Wheel.build(DATA.categories[STATE.currentCategory].options);
        }

        if (Object.keys(STATE.traits).length > 0) {
            this.refreshCharacterPanel();
        }

        if (STATE.phase === 'building') {
            document.getElementById('wheelWrapper').classList.remove('hidden');
            this.updateSpinButton();
            document.getElementById('phaseBadge').innerHTML = '🎡 <span>Phase 1:</span> Build Your Character';
            if (STATE.currentCategory >= DATA.categories.length) this.showFinalCharacter();
        } else if (STATE.phase === 'kingdom') {
            this.showKingdom();
        } else if (STATE.phase === 'fighting') {
            this.showCombatScreen();
            const bosses = GameData.bosses();
            if (!STATE.boss && STATE.currentBossIndex < bosses.length) {
                Combat.spawnBoss(STATE.currentBossIndex);
            } else {
                document.getElementById('bossName').textContent =
                    `${STATE.boss.icon} ${STATE.boss.name} (Boss ${STATE.currentBossIndex + 1}/${bosses.length})`;
                document.getElementById('combatLog').innerHTML =
                    '<div class="log-info">Saved fight restored.</div>';
                Combat.refreshUI();
                Combat.refreshStatusEffects();
                Combat.enableButtons(true);
            }
        } else if (STATE.phase === 'victory') {
            this.showVictory();
        } else if (STATE.phase === 'defeat') {
            this.showDefeat();
        }

        this.renderDevMode();
    },

    /** Update the character panel during wheel spins */
    refreshCharacterPanel() {
        const panel = document.getElementById('charPanel');
        panel.classList.remove('hidden');

        const traitsList = document.getElementById('traitsList');
        traitsList.innerHTML = Object.entries(STATE.traits)
            .map(([k, v]) =>
                `<div class="trait-row"><span class="trait-label">${k}:</span><span class="trait-value">${v}</span></div>`
            )
            .join('');
    },

    /** Show/hide the spin button based on state */
    updateSpinButton() {
        const btn = document.getElementById('btnSpin');
        if (STATE.spinsLeft <= 0 || STATE.currentCategory >= DATA.categories.length) {
            btn.classList.add('hidden');
        } else {
            btn.classList.remove('hidden');
            btn.disabled = false;
        }
    },

    /** Display finalized character stats */
    showFinalCharacter() {
        const h = STATE.hero;
        document.getElementById('statHP').textContent = h.maxHp;
        document.getElementById('statATK').textContent = h.atk;
        document.getElementById('statDEF').textContent = h.def;
        document.getElementById('statSPD').textContent = h.spd;
        document.getElementById('specialAbility').textContent = '✨ ' + h.special;
        document.getElementById('passiveAbility').textContent = '🔮 Passive: ' + h.passive;

        // Bonus tags (limit display)
        const tagsHtml = STATE.bonusTags
            .slice(0, DATA.caps.maxBonusTags)
            .map(t => `<span class="bonus-tag">${t}</span>`)
            .join('');
        document.getElementById('bonusTags').innerHTML = tagsHtml;

        // Hero name
        const nameA = (STATE.traits['Trait'] || 'Brave').split(' ')[0];
        const nameB = (STATE.traits['Class'] || 'Champion').split(' ')[0];
        document.getElementById('charName').textContent = `${nameA} the ${nameB}`;

        // Button visibility
        document.getElementById('btnFight').classList.remove('hidden');
        document.getElementById('btnFight').textContent = '🏰 ENTER THE VILLAGE';
        document.getElementById('btnSpin').classList.add('hidden');
        document.getElementById('phaseBadge').innerHTML =
            '✅ <span>Character Complete!</span> Ready to fight?';
    },

    /** Switch to the village hub */
    showKingdom() {
        STATE.phase = 'kingdom';
        Combat.clearTimer();
        document.getElementById('wheelWrapper').classList.add('hidden');
        document.getElementById('btnFight').classList.add('hidden');
        document.getElementById('btnSpin').classList.add('hidden');
        document.getElementById('combatArea').classList.add('hidden');
        document.getElementById('charPanel').classList.add('hidden');
        document.getElementById('resultArea').classList.add('hidden');
        document.getElementById('kingdomArea').classList.remove('hidden');
        document.getElementById('btnReset').classList.add('hidden');
        document.getElementById('phaseBadge').innerHTML =
            `${GameData.region().icon} <span>${GameData.region().name}</span> — Prepare for Boss ${STATE.currentBossIndex + 1}`;

        // Pulse the embark button to draw attention
        const embark = document.getElementById('btnEmbark');
        embark.classList.add('anim-embark-pulse');

        this.renderKingdom();
        this.renderDevMode();
        if (typeof SaveManager !== 'undefined') SaveManager.saveAuto();
    },

    /**
     * Render the upcoming boss preview card above the tabs.
     * Shows scaled stats using the same formula as Combat.spawnBoss().
     */
    renderBossPreview() {
        const area = document.getElementById('bossPreviewArea');
        if (!area) return;

        const idx = STATE.currentBossIndex;
        const bosses = GameData.bosses();
        if (idx >= bosses.length) {
            area.innerHTML = '';
            return;
        }

        const template = bosses[idx];
        const path = Kingdom.getPath(STATE.kingdom.nextPath);
        const scale = 1 + idx * DATA.bossScaling;

        // Compute actual scaled stats (mirrors spawnBoss logic exactly)
        const scaledHp  = Math.floor(template.hp  * scale * path.bossHp);
        const scaledAtk = Math.floor(template.atk * scale * path.bossAtk);
        const scaledDef = Math.floor(template.def * scale);
        const scaledSpd = Math.floor(template.spd * scale);

        area.innerHTML = `
            <div class="boss-preview">
                <div class="boss-preview-header">
                    <span class="boss-preview-icon">${template.icon}</span>
                    <div class="boss-preview-title">
                        <div class="boss-preview-name">${template.name}</div>
                        <div class="boss-preview-label">⚠️ ${GameData.region().name} Boss ${idx + 1} / ${bosses.length} — Next Encounter</div>
                    </div>
                </div>
                <div class="boss-preview-stats">
                    <div class="boss-preview-stat"><div class="val">${scaledHp}</div><div class="lbl">❤️ HP</div></div>
                    <div class="boss-preview-stat"><div class="val">${scaledAtk}</div><div class="lbl">⚔️ ATK</div></div>
                    <div class="boss-preview-stat"><div class="val">${scaledDef}</div><div class="lbl">🛡️ DEF</div></div>
                    <div class="boss-preview-stat"><div class="val">${scaledSpd}</div><div class="lbl">💨 SPD</div></div>
                </div>
                <div class="boss-preview-special">✨ Special: ${template.special}</div>
            </div>`;
    },

    /** Render the active kingdom tab */
    renderKingdom() {
        const k = STATE.kingdom;
        const h = STATE.hero;
        const path = Kingdom.getPath();
        const region = GameData.region();
        const bosses = GameData.bosses();
        document.querySelector('.kingdom-title').textContent = `${region.icon} ${region.villageName}`;
        document.getElementById('kingdomGold').textContent = `💰 ${k.gold}`;
        document.getElementById('kingdomProgress').textContent =
            `Next: ${region.name} Boss ${STATE.currentBossIndex + 1}/${bosses.length} via ${path.name}`;
        document.getElementById('kingdomStatus').innerHTML = `
            <div><b>HP</b> ${Math.max(0, STATE.heroCurrentHp)} / ${h.maxHp}</div>
            <div><b>ATK</b> ${h.atk}</div>
            <div><b>DEF</b> ${h.def}</div>
            <div><b>Potions</b> ${h.potions}/${h.potionCap}</div>
            <div><b>Weapon</b> +${k.weaponLevel}</div>
            <div class="kingdom-message">${k.lastMessage}</div>`;

        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.tab === Kingdom.activeTab);
        });

        // Always render boss preview (re-renders when path changes too)
        this.renderBossPreview();

        const panel = document.getElementById('kingdomPanel');
        if (Kingdom.activeTab === 'shop') {
            panel.innerHTML = DATA.kingdom.shopItems.map(item => this.renderKingdomCard({
                icon: item.icon,
                name: item.name,
                description: item.description,
                meta: `${item.cost} gold`,
                action: 'buy',
                id: item.id,
                disabled: (!item.repeatable && k.inventory.includes(item.id)) ||
                    (item.id === 'potion' && h.potions >= h.potionCap),
                disabledLabel: item.id === 'potion' && h.potions >= h.potionCap ? 'Full' : 'Owned'
            })).join('');
            return;
        }

        if (Kingdom.activeTab === 'mercs') {
            panel.innerHTML = DATA.kingdom.mercenaries.map(merc => this.renderKingdomCard({
                icon: merc.icon,
                name: merc.name,
                description: `${merc.description} ${merc.ability}`,
                meta: `${merc.cost} gold`,
                action: 'recruit',
                id: merc.id,
                disabled: k.mercenaries.includes(merc.id)
            })).join('');
            return;
        }

        if (Kingdom.activeTab === 'contracts') {
            const active = Kingdom.contractById(k.activeContract);
            const clearButton = active
                ? `<button class="kingdom-card contract-active" data-action="clear-contract" data-id="clear">
                    <span class="kingdom-card-icon">${active.icon}</span>
                    <span class="kingdom-card-copy">
                        <span class="kingdom-card-title">Active: ${active.name}</span>
                        <span class="kingdom-card-desc">${active.description}</span>
                    </span>
                    <span class="kingdom-card-meta">Clear</span>
                </button>`
                : '';
            panel.innerHTML = clearButton + DATA.kingdom.contracts.map(contract => this.renderKingdomCard({
                icon: contract.icon,
                name: contract.name,
                description: `${contract.description} Reward: ${contract.rewardText}.`,
                meta: k.activeContract === contract.id ? 'Active' : 'Accept',
                action: 'contract',
                id: contract.id,
                selected: k.activeContract === contract.id
            })).join('');
            return;
        }

        if (Kingdom.activeTab === 'forge') {
            const maxed = k.weaponLevel >= DATA.kingdom.maxWeaponLevel;
            const cost = Kingdom.weaponCost();
            panel.innerHTML = `
                ${this.renderKingdomCard({
                    icon: '⚒️',
                    name: `Weapon +${k.weaponLevel}`,
                    description: `Upgrade for +${DATA.kingdom.weaponAtkBonus} attack. Maximum +${DATA.kingdom.maxWeaponLevel}.`,
                    meta: maxed ? 'Masterworked' : `${cost} gold`,
                    action: 'upgrade',
                    id: 'weapon',
                    disabled: maxed
                })}
                ${this.renderKingdomCard({
                    icon: '🛏️',
                    name: 'Rest at the Inn',
                    description: 'Restore to full HP and clear burns.',
                    meta: `${DATA.kingdom.innCost} gold`,
                    action: 'rest',
                    id: 'inn',
                    disabled: STATE.heroCurrentHp >= h.maxHp
                })}`;
            return;
        }

        // Paths tab — boss preview already rendered above, just show path cards
        panel.innerHTML = DATA.kingdom.paths.map(option => this.renderKingdomCard({
            icon: option.icon,
            name: option.name,
            description: option.description,
            meta: k.nextPath === option.id ? 'Selected' : 'Choose route',
            action: 'path',
            id: option.id,
            selected: k.nextPath === option.id
        })).join('');
    },

    renderDevMode() {
        const panel = document.getElementById('devPanel');
        const toggle = document.getElementById('btnDevToggle');
        if (!panel || !toggle) return;
        panel.classList.toggle('hidden', !STATE.dev.enabled);
        toggle.classList.toggle('active', STATE.dev.enabled);
        const godButton = panel.querySelector('[data-dev-action="god"]');
        if (godButton) {
            godButton.textContent = `Infinite HP: ${STATE.dev.infiniteHealth ? 'On' : 'Off'}`;
        }
    },

    renderKingdomCard({ icon, name, description, meta, action, id, disabled = false, selected = false, disabledLabel = 'Owned' }) {
        return `
            <button class="kingdom-card${selected ? ' selected' : ''}" data-action="${action}" data-id="${id}" ${disabled ? 'disabled' : ''}>
                <span class="kingdom-card-icon">${icon}</span>
                <span class="kingdom-card-copy">
                    <span class="kingdom-card-title">${name}</span>
                    <span class="kingdom-card-desc">${description}</span>
                </span>
                <span class="kingdom-card-meta">${disabled && !selected ? disabledLabel : meta}</span>
            </button>`;
    },

    /** Switch to combat screen */
    showCombatScreen() {
        document.getElementById('wheelWrapper').classList.add('hidden');
        document.getElementById('btnFight').classList.add('hidden');
        document.getElementById('btnSpin').classList.add('hidden');
        document.getElementById('combatArea').classList.remove('hidden');
        document.getElementById('kingdomArea').classList.add('hidden');
        document.getElementById('charPanel').classList.add('hidden');
        document.getElementById('resultArea').classList.add('hidden');
        document.getElementById('btnReset').classList.add('hidden');
        document.getElementById('btnContinue').classList.add('hidden');
        document.getElementById('phaseBadge').innerHTML =
            `⚔️ <span>${GameData.region().name}</span> — Fight ${GameData.bosses().length} Bosses`;

        // Stop embark pulse (we're now in combat)
        const embark = document.getElementById('btnEmbark');
        if (embark) embark.classList.remove('anim-embark-pulse');
        this.renderDevMode();
    },

    /** Show boss spawn message */
    showBossSpawned(index) {
        const bosses = GameData.bosses();
        const b = bosses[index];
        document.getElementById('bossName').textContent =
            `${b.icon} ${b.name} (${GameData.region().name} Boss ${index + 1}/${bosses.length})`;
        document.getElementById('combatLog').innerHTML =
            `<div class="log-boss">⚔️ ${b.name} appears! "${b.special}"</div>`;
        if (STATE.hero.ally) {
            Combat.log(`🐾 Your ${STATE.hero.ally.name} stands ready!`, 'log-info');
        }
        // Clear status bar on new boss
        const statusBar = document.getElementById('statusBar');
        if (statusBar) statusBar.innerHTML = '';
    },

    /** Victory screen */
    showVictory() {
        Combat.clearTimer();
        STATE.phase = 'victory';
        if (typeof SaveManager !== 'undefined') SaveManager.recordRun('Victory');
        document.getElementById('combatArea').classList.add('hidden');
        document.getElementById('kingdomArea').classList.add('hidden');
        document.getElementById('resultArea').classList.remove('hidden');
        document.getElementById('btnReset').classList.remove('hidden');
        document.getElementById('phaseBadge').innerHTML = '🏆 <span>VICTORY!</span>';
        const el = document.getElementById('resultArea');
        el.innerHTML = `
            <div class="result-pop">
                <div class="result-icon">👑</div>
                <div class="result-title">ALL ${GameData.totalBosses()} BOSSES DEFEATED!</div>
                <p style="margin:6px 0;color:var(--muted);">Eternal glory is yours!</p>
                <p style="color:var(--gold);">HP: ${Math.max(0, STATE.heroCurrentHp)} / ${STATE.hero.maxHp}</p>
                <p style="color:#a569bd;">Passive: ${STATE.hero.passive}</p>
            </div>`;
        if (typeof SaveManager !== 'undefined') SaveManager.saveAuto();
    },

    /** Defeat screen */
    showDefeat() {
        Combat.clearTimer();
        STATE.phase = 'defeat';
        if (typeof SaveManager !== 'undefined') SaveManager.recordRun('Defeat');
        document.getElementById('combatArea').classList.add('hidden');
        document.getElementById('kingdomArea').classList.add('hidden');
        document.getElementById('resultArea').classList.remove('hidden');
        document.getElementById('btnReset').classList.remove('hidden');
        document.getElementById('phaseBadge').innerHTML = '💀 <span>DEFEATED</span>';
        const bossName = STATE.boss ? STATE.boss.name : 'Unknown';
        const el = document.getElementById('resultArea');
        el.innerHTML = `
            <div class="result-pop">
                <div class="result-icon">💀</div>
                <div class="result-title">YOUR HERO HAS FALLEN</div>
                <p style="margin:6px 0;color:var(--muted);">
                    Slain by <b>${bossName}</b> (${GameData.region().name} Boss ${STATE.currentBossIndex + 1}/${GameData.bosses().length})
                </p>
                <p style="color:#e74c3c;">Forge a new champion and try again!</p>
            </div>`;
        if (typeof SaveManager !== 'undefined') SaveManager.saveAuto();
    },

    /** Full game reset */
    resetAll() {
        resetState(); // from state.js
        Kingdom.activeTab = 'shop';
        document.getElementById('wheelWrapper').classList.remove('hidden');
        document.getElementById('btnSpin').classList.remove('hidden');
        document.getElementById('btnSpin').disabled = false;
        document.getElementById('btnSpin').textContent = '🎰 SPIN THE WHEEL';
        document.getElementById('btnFight').classList.add('hidden');
        document.getElementById('btnReset').classList.add('hidden');
        document.getElementById('combatArea').classList.add('hidden');
        document.getElementById('kingdomArea').classList.add('hidden');
        document.getElementById('resultArea').classList.add('hidden');
        document.getElementById('charPanel').classList.add('hidden');
        document.getElementById('phaseBadge').innerHTML = '🎡 <span>Phase 1:</span> Build Your Character';
        document.getElementById('wheel')._targetIndex = undefined;

        // Clear boss preview and status bar from previous run
        const bpa = document.getElementById('bossPreviewArea');
        if (bpa) bpa.innerHTML = '';
        const sb = document.getElementById('statusBar');
        if (sb) sb.innerHTML = '';

        // Remove embark pulse in case reset happened mid-kingdom
        const embark = document.getElementById('btnEmbark');
        if (embark) embark.classList.remove('anim-embark-pulse');

        Wheel.build(DATA.categories[0].options);
        this.renderDevMode();
        if (typeof SaveManager !== 'undefined') SaveManager.saveAuto();
    }
};
