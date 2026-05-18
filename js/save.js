/**
 * save.js — Local browser saves, manual slots, and Hall of Champions.
 */

const SaveManager = {
    version: 1,
    autoKey: 'wheelOfChampions.auto',
    hallKey: 'wheelOfChampions.hall',
    view: 'slots',

    slotKey(slot) {
        return `wheelOfChampions.slot.${slot}`;
    },

    cloneState() {
        const copy = JSON.parse(JSON.stringify(STATE));
        copy.bossTurnTimer = null;
        copy.isSpinning = false;
        copy.combatActive = false;
        return copy;
    },

    makePayload(label = 'Auto-save') {
        return {
            version: this.version,
            label,
            savedAt: new Date().toISOString(),
            state: this.cloneState()
        };
    },

    safeSet(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (_err) {
            return false;
        }
    },

    safeGet(key) {
        try {
            const raw = localStorage.getItem(key);
            return raw ? JSON.parse(raw) : null;
        } catch (_err) {
            return null;
        }
    },

    saveAuto() {
        if (!window.localStorage) return;
        const ok = this.safeSet(this.autoKey, this.makePayload('Auto-save'));
        this.updateAutoLabel(ok ? 'Auto-saved' : 'Auto-save failed');
        this.renderPanel();
    },

    saveSlot(slot) {
        const heroName = this.heroName();
        const ok = this.safeSet(this.slotKey(slot), this.makePayload(heroName || `Save ${slot}`));
        this.updateAutoLabel(ok ? `Saved slot ${slot}` : 'Save failed');
        this.renderPanel();
    },

    loadPayload(payload) {
        if (!payload || !payload.state) return false;
        if (STATE.bossTurnTimer) clearTimeout(STATE.bossTurnTimer);

        const fresh = createFreshState();
        STATE = this.deepMerge(fresh, payload.state);
        STATE.bossTurnTimer = null;
        STATE.isSpinning = false;
        STATE.combatActive = false;

        UI.renderFromState();
        this.updateAutoLabel(`Loaded ${payload.label || 'save'}`);
        this.renderPanel();
        return true;
    },

    loadAuto() {
        return this.loadPayload(this.safeGet(this.autoKey));
    },

    loadSlot(slot) {
        return this.loadPayload(this.safeGet(this.slotKey(slot)));
    },

    deleteSlot(slot) {
        localStorage.removeItem(this.slotKey(slot));
        this.updateAutoLabel(`Deleted slot ${slot}`);
        this.renderPanel();
    },

    deepMerge(base, patch) {
        if (!patch || typeof patch !== 'object') return base;
        Object.keys(patch).forEach(key => {
            if (
                patch[key] &&
                typeof patch[key] === 'object' &&
                !Array.isArray(patch[key]) &&
                base[key] &&
                typeof base[key] === 'object' &&
                !Array.isArray(base[key])
            ) {
                base[key] = this.deepMerge(base[key], patch[key]);
            } else {
                base[key] = patch[key];
            }
        });
        return base;
    },

    heroName(state = STATE) {
        const trait = (state.traits && state.traits.Trait ? state.traits.Trait : 'Brave').split(' ')[0];
        const cls = (state.traits && state.traits.Class ? state.traits.Class : 'Champion').split(' ')[0];
        return `${trait} the ${cls}`;
    },

    summarize(payload) {
        if (!payload) return 'Empty slot';
        const state = payload.state || {};
        const date = new Date(payload.savedAt).toLocaleString();
        const region = GameData.region(state.region ? state.region.current : 'stonebridge');
        const boss = Math.min((state.currentBossIndex || 0) + 1, region.bosses.length);
        const gold = state.kingdom ? state.kingdom.gold : 0;
        return `${payload.label || this.heroName(state)} • ${region.name} ${boss}/${region.bosses.length} • ${gold} gold • ${date}`;
    },

    hall() {
        return this.safeGet(this.hallKey) || [];
    },

    recordRun(outcome) {
        if (STATE.run.recorded) return;
        STATE.run.recorded = true;
        const entry = {
            id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
            outcome,
            heroName: this.heroName(),
            date: new Date().toISOString(),
            region: GameData.region().name,
            regionsCompleted: STATE.region.completed.length + (outcome === 'Victory' ? 1 : 0),
            bossesDefeated: outcome === 'Victory' ? GameData.totalBosses() : STATE.region.completed.reduce((total, id) => total + GameData.bosses(id).length, 0) + STATE.currentBossIndex,
            gold: STATE.kingdom.gold,
            contracts: STATE.kingdom.completedContracts.length,
            mercs: STATE.kingdom.mercenaries.length,
            weaponLevel: STATE.kingdom.weaponLevel,
            maxHp: STATE.hero.maxHp,
            atk: STATE.hero.atk,
            def: STATE.hero.def
        };
        const hall = [entry, ...this.hall()].slice(0, 12);
        this.safeSet(this.hallKey, hall);
        this.renderPanel();
    },

    clearHall() {
        localStorage.removeItem(this.hallKey);
        this.updateAutoLabel('Hall cleared');
        this.renderPanel();
    },

    updateAutoLabel(text) {
        const el = document.getElementById('autosaveLabel');
        if (!el) return;
        el.textContent = text;
    },

    renderPanel() {
        const body = document.getElementById('savePanelBody');
        if (!body) return;
        document.querySelectorAll('.save-toggle').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.saveView === this.view);
        });

        if (this.view === 'hall') {
            const entries = this.hall();
            body.innerHTML = `
                <div class="save-list">
                    ${entries.length ? entries.map(entry => `
                        <div class="hall-card">
                            <div><b>${entry.outcome}</b> — ${entry.heroName}</div>
                            <span>${entry.region || 'Campaign'} • ${entry.bossesDefeated}/${GameData.totalBosses()} bosses • ${entry.gold} gold • ${entry.contracts} contracts • ${entry.mercs} mercs • Weapon +${entry.weaponLevel}</span>
                            <span>${new Date(entry.date).toLocaleString()}</span>
                        </div>`).join('') : '<div class="save-empty">No champions recorded yet.</div>'}
                    <button class="save-mini-btn" data-save-action="clear-hall">Clear Hall</button>
                </div>`;
            return;
        }

        body.innerHTML = `
            <div class="save-list">
                <div class="autosave-card">
                    <span>${this.summarize(this.safeGet(this.autoKey))}</span>
                    <button class="save-mini-btn" data-save-action="load-auto">Load Auto</button>
                </div>
                ${[1, 2, 3].map(slot => {
                    const payload = this.safeGet(this.slotKey(slot));
                    return `<div class="slot-card">
                        <span><b>Slot ${slot}</b> — ${this.summarize(payload)}</span>
                        <span class="slot-actions">
                            <button class="save-mini-btn" data-save-action="save-slot" data-slot="${slot}">Save</button>
                            <button class="save-mini-btn" data-save-action="load-slot" data-slot="${slot}" ${payload ? '' : 'disabled'}>Load</button>
                            <button class="save-mini-btn" data-save-action="delete-slot" data-slot="${slot}" ${payload ? '' : 'disabled'}>Delete</button>
                        </span>
                    </div>`;
                }).join('')}
            </div>`;
    },

    handleClick(event) {
        const view = event.target.closest('[data-save-view]');
        if (view) {
            this.view = view.dataset.saveView;
            this.renderPanel();
            return true;
        }

        const action = event.target.closest('[data-save-action]');
        if (!action) return false;
        const slot = Number(action.dataset.slot);
        if (action.dataset.saveAction === 'save-slot') this.saveSlot(slot);
        if (action.dataset.saveAction === 'load-slot') this.loadSlot(slot);
        if (action.dataset.saveAction === 'delete-slot') this.deleteSlot(slot);
        if (action.dataset.saveAction === 'load-auto') this.loadAuto();
        if (action.dataset.saveAction === 'clear-hall') this.clearHall();
        return true;
    }
};
