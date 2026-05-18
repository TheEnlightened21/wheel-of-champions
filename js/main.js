/**
 * main.js — Entry point. Event bindings and initialization.
 * All modules are loaded before this file (see index.html script order).
 */

(function () {
    'use strict';

    // ========== EVENT BINDINGS ==========
    document.getElementById('btnSpin').addEventListener('click', () => Wheel.spin());
    document.getElementById('btnFight').addEventListener('click', () => UI.showKingdom());
    document.getElementById('btnReset').addEventListener('click', () => UI.resetAll());
    document.getElementById('btnAttack').addEventListener('click', () => Combat.playerAttack());
    document.getElementById('btnDefend').addEventListener('click', () => Combat.playerDefend());
    document.getElementById('btnSpecial').addEventListener('click', () => Combat.playerSpecial());
    document.getElementById('btnPotion').addEventListener('click', () => Combat.playerPotion());
    document.getElementById('btnContinue').addEventListener('click', () => Combat.nextBoss());
    document.getElementById('btnEmbark').addEventListener('click', () => Kingdom.embark());
    document.getElementById('btnDevToggle').addEventListener('click', () => DevMode.togglePanel());
    document.getElementById('devPanel').addEventListener('click', (event) => {
        const button = event.target.closest('[data-dev-action]');
        if (button) DevMode.handle(button.dataset.devAction);
    });
    document.querySelector('.save-panel').addEventListener('click', (event) => {
        SaveManager.handleClick(event);
    });
    document.getElementById('kingdomArea').addEventListener('click', (event) => {
        const tab = event.target.closest('.tab-btn');
        if (tab) {
            Kingdom.activeTab = tab.dataset.tab;
            UI.renderKingdom();
            return;
        }
        const actionButton = event.target.closest('[data-action]');
        if (actionButton && !actionButton.disabled) {
            Kingdom.handleAction(actionButton.dataset.action, actionButton.dataset.id);
        }
    });

    // Wheel transition end listener
    document.getElementById('wheel').addEventListener('transitionend', (e) => {
        if (e.propertyName === 'transform') {
            Wheel.onTransitionEnd();
        }
    });

    // ========== INITIALIZATION ==========
    Wheel.build(DATA.categories[0].options);
    SaveManager.renderPanel();
    document.addEventListener('click', (event) => {
        if (event.target.closest('.save-panel')) return;
        setTimeout(() => SaveManager.saveAuto(), 0);
    });
    window.addEventListener('beforeunload', () => SaveManager.saveAuto());

    // Debug helpers for console inspection.
    if (typeof window !== 'undefined') {
        Object.defineProperty(window, '__STATE', {
            configurable: true,
            get: () => STATE
        });
        window.__DATA = DATA;
    }
})();
