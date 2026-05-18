/**
 * kingdom.js — Village hub economy, upgrades, mercenaries, and route choices.
 */

const Kingdom = {
    activeTab: 'shop',

    getPath(id = STATE.kingdom.nextPath) {
        return DATA.kingdom.paths.find(path => path.id === id) || DATA.kingdom.paths[0];
    },

    weaponCost() {
        return DATA.kingdom.weaponBaseCost +
            STATE.kingdom.weaponLevel * DATA.kingdom.weaponCostStep;
    },

    spend(amount) {
        if (STATE.kingdom.gold < amount) return false;
        STATE.kingdom.gold -= amount;
        return true;
    },

    addGold(amount, reason) {
        STATE.kingdom.gold += amount;
        STATE.kingdom.lastMessage = `+${amount} gold${reason ? ` — ${reason}` : ''}.`;
    },

    applyEffect(effect) {
        if (!effect) return;
        if (effect.maxHp) {
            STATE.hero.maxHp += effect.maxHp;
            STATE.hero.hp = STATE.hero.maxHp;
            STATE.heroCurrentHp = Math.min(STATE.hero.maxHp, STATE.heroCurrentHp + effect.maxHp);
        }
        if (effect.atk) STATE.hero.atk += effect.atk;
        if (effect.def) STATE.hero.def += effect.def;
        if (effect.spd) STATE.hero.spd += effect.spd;
        if (effect.dodgeChance) {
            STATE.hero.dodgeChance = Math.min(DATA.caps.dodgeChance.max, STATE.hero.dodgeChance + effect.dodgeChance);
        }
        if (effect.burnChance) {
            STATE.hero.burnChance = Math.min(DATA.caps.burnChance.max, STATE.hero.burnChance + effect.burnChance);
        }
        if (effect.potionCap) {
            STATE.hero.potionCap += effect.potionCap;
            STATE.hero.potions = Math.min(STATE.hero.potionCap, STATE.hero.potions + effect.potionCap);
        }
        if (effect.potions) {
            STATE.hero.potions = Math.min(STATE.hero.potionCap, STATE.hero.potions + effect.potions);
        }
    },

    contractById(contractId) {
        return DATA.kingdom.contracts.find(entry => entry.id === contractId);
    },

    chooseContract(contractId) {
        const contract = this.contractById(contractId);
        if (!contract) return;
        STATE.kingdom.activeContract = contract.id;
        STATE.kingdom.lastMessage = `${contract.name} accepted for the next fight.`;
        UI.renderKingdom();
    },

    clearContract() {
        STATE.kingdom.activeContract = null;
        STATE.kingdom.lastMessage = 'Contract board cleared.';
        UI.renderKingdom();
    },

    applyContractReward(contract) {
        const reward = contract.reward || {};
        if (reward.gold) STATE.kingdom.gold += reward.gold;
        this.applyEffect(reward);
        STATE.kingdom.completedContracts.push(contract.id);
    },

    resolveContract() {
        const contract = this.contractById(STATE.kingdom.activeContract);
        if (!contract) return;

        const stats = STATE.contractStats;
        const passed =
            (contract.id === 'no_potions' && stats.potionsUsed === 0) ||
            (contract.id === 'specialist' && stats.specialsUsed >= 2) ||
            (contract.id === 'bounty_route' && STATE.kingdom.activePath === 'bounty') ||
            (contract.id === 'bloodied' && stats.endingHpPct <= 0.5);

        if (passed) {
            this.applyContractReward(contract);
            STATE.kingdom.lastMessage = `Contract complete: ${contract.name}. Reward: ${contract.rewardText}.`;
        } else {
            STATE.kingdom.lastMessage = `Contract failed: ${contract.name}.`;
        }
        STATE.kingdom.activeContract = null;
    },

    buyItem(itemId) {
        const item = DATA.kingdom.shopItems.find(entry => entry.id === itemId);
        if (!item) return;
        if (!item.repeatable && STATE.kingdom.inventory.includes(item.id)) {
            STATE.kingdom.lastMessage = `${item.name} is already in your pack.`;
            UI.renderKingdom();
            return;
        }
        if (item.id === 'potion' && STATE.hero.potions >= STATE.hero.potionCap) {
            STATE.kingdom.lastMessage = 'Your potion satchel is already full.';
            UI.renderKingdom();
            return;
        }
        if (!this.spend(item.cost)) {
            STATE.kingdom.lastMessage = `Not enough gold for ${item.name}.`;
            UI.renderKingdom();
            return;
        }
        if (!item.repeatable) STATE.kingdom.inventory.push(item.id);
        this.applyEffect(item.effect);
        STATE.kingdom.lastMessage = `Bought ${item.name}.`;
        UI.renderKingdom();
    },

    recruit(mercId) {
        const merc = DATA.kingdom.mercenaries.find(entry => entry.id === mercId);
        if (!merc) return;
        if (STATE.kingdom.mercenaries.includes(merc.id)) {
            STATE.kingdom.lastMessage = `${merc.name} has already joined you.`;
            UI.renderKingdom();
            return;
        }
        if (!this.spend(merc.cost)) {
            STATE.kingdom.lastMessage = `Not enough gold to recruit ${merc.name}.`;
            UI.renderKingdom();
            return;
        }
        STATE.kingdom.mercenaries.push(merc.id);
        this.applyEffect(merc.effect);
        STATE.kingdom.lastMessage = `${merc.name} joins the company.`;
        UI.renderKingdom();
    },

    upgradeWeapon() {
        if (STATE.kingdom.weaponLevel >= DATA.kingdom.maxWeaponLevel) {
            STATE.kingdom.lastMessage = 'Your weapon is already masterworked.';
            UI.renderKingdom();
            return;
        }
        const cost = this.weaponCost();
        if (!this.spend(cost)) {
            STATE.kingdom.lastMessage = 'Not enough gold for the blacksmith.';
            UI.renderKingdom();
            return;
        }
        STATE.kingdom.weaponLevel++;
        STATE.hero.atk += DATA.kingdom.weaponAtkBonus;
        STATE.kingdom.lastMessage =
            `Weapon upgraded to +${STATE.kingdom.weaponLevel} (+${DATA.kingdom.weaponAtkBonus} ATK).`;
        UI.renderKingdom();
    },

    rest() {
        if (STATE.heroCurrentHp >= STATE.hero.maxHp) {
            STATE.kingdom.lastMessage = 'You are already fully rested.';
            UI.renderKingdom();
            return;
        }
        if (!this.spend(DATA.kingdom.innCost)) {
            STATE.kingdom.lastMessage = 'Not enough gold for the inn.';
            UI.renderKingdom();
            return;
        }
        STATE.heroCurrentHp = STATE.hero.maxHp;
        STATE.heroBurnDamage = 0;
        STATE.kingdom.lastMessage = 'A warm bed restores you to full health.';
        UI.renderKingdom();
    },

    choosePath(pathId) {
        const path = this.getPath(pathId);
        STATE.kingdom.nextPath = path.id;
        STATE.kingdom.lastMessage = `${path.name} selected for the next march.`;
        UI.renderKingdom();
    },

    embark() {
        const path = this.getPath();
        STATE.kingdom.activePath = path.id;
        STATE.contractStats = { potionsUsed: 0, specialsUsed: 0, endingHpPct: 1 };
        STATE.mercState = { heroActions: 0, shieldBlockUsed: false };
        if (path.preHeal) {
            const heal = Math.floor(STATE.hero.maxHp * path.preHeal);
            STATE.heroCurrentHp = Math.min(STATE.hero.maxHp, STATE.heroCurrentHp + heal);
        }
        if (STATE.currentBossIndex === 0 && !STATE.boss) {
            Combat.start();
        } else {
            Combat.nextBoss();
        }
    },

    handleAction(action, id) {
        if (action === 'buy') this.buyItem(id);
        if (action === 'recruit') this.recruit(id);
        if (action === 'upgrade') this.upgradeWeapon();
        if (action === 'rest') this.rest();
        if (action === 'path') this.choosePath(id);
        if (action === 'contract') this.chooseContract(id);
        if (action === 'clear-contract') this.clearContract();
        if (action === 'embark') this.embark();
    }
};

const DevMode = {
    togglePanel() {
        STATE.dev.enabled = !STATE.dev.enabled;
        UI.renderDevMode();
    },

    handle(action) {
        if (action === 'gold') {
            STATE.kingdom.gold += 100;
            STATE.kingdom.lastMessage = 'Developer Mode: +100 gold.';
        }
        if (action === 'heal') {
            STATE.heroCurrentHp = STATE.hero.maxHp;
            STATE.heroBurnDamage = 0;
        }
        if (action === 'potions') {
            STATE.hero.potions = STATE.hero.potionCap;
        }
        if (action === 'stats') {
            STATE.hero.maxHp += 50;
            STATE.heroCurrentHp = STATE.hero.maxHp;
            STATE.hero.atk += 10;
            STATE.hero.def += 5;
            STATE.hero.spd += 5;
        }
        if (action === 'kill' && STATE.boss && STATE.phase === 'fighting') {
            STATE.bossCurrentHp = 0;
            Combat.checkEnd();
        }
        if (action === 'god') {
            STATE.dev.infiniteHealth = !STATE.dev.infiniteHealth;
        }

        if (STATE.phase === 'kingdom') UI.renderKingdom();
        if (STATE.phase === 'fighting' && STATE.boss) {
            Combat.refreshUI();
            Combat.refreshStatusEffects();
        }
        UI.renderDevMode();
    }
};
