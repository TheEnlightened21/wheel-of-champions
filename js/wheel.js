/**
 * wheel.js — Wheel rendering and spinning logic.
 */

const Wheel = {
    /**
     * Build wheel segments from an array of option strings.
     * @param {string[]} options
     */
    build(options) {
        const wheel = document.getElementById('wheel');
        wheel.innerHTML = '';
        wheel.classList.remove('spinning');
        wheel.classList.add('idle');
        wheel.style.transition = 'none';
        wheel.style.transform = 'rotate(0deg)';

        const n = options.length;
        const angle = 360 / n;
        const gradientStops = options.map((_, i) => {
            const start = i * angle;
            const end = (i + 1) * angle;
            const color = DATA.wheelColors[i % DATA.wheelColors.length];
            return `${color} ${start}deg ${end}deg`;
        });
        wheel.style.background = `conic-gradient(from -90deg, ${gradientStops.join(', ')})`;

        options.forEach((opt, i) => {
            const seg = document.createElement('div');
            const centerAngle = i * angle + angle / 2 - 90;
            seg.className = 'wheel-segment';
            seg.style.transform =
                `translate(-50%, -50%) rotate(${centerAngle}deg) translateY(var(--label-radius)) rotate(${-centerAngle}deg)`;
            seg.textContent = opt;
            wheel.appendChild(seg);
        });

        // Store segment data on the element for spin calculations
        wheel._segCount = n;
        wheel._segAngle = angle;
        wheel._targetIndex = undefined;
    },

    /**
     * Initiate a spin. Picks random segment, animates wheel.
     */
    spin() {
        // Guard clauses
        if (STATE.isSpinning) return;
        if (STATE.spinsLeft <= 0) return;
        if (STATE.currentCategory >= DATA.categories.length) return;

        STATE.isSpinning = true;
        const btn = document.getElementById('btnSpin');
        btn.disabled = true;
        btn.textContent = '🎰 SPINNING...';

        const wheel = document.getElementById('wheel');
        const n = wheel._segCount;
        const angle = wheel._segAngle;

        // Pick winner
        const targetIndex = Math.floor(Math.random() * n);

        // Calculate rotation to land pointer on target segment's center
        // Segment i center angle = i*angle - 90 + angle/2
        // To align with pointer (top), rotate wheel by 360 - segmentCenter
        const segCenter = targetIndex * angle - 90 + angle / 2;
        const landingAngle = ((360 - segCenter) % 360 + 360) % 360;

        // Add dramatic spins (5-8 full rotations)
        const extraSpins = 360 * (5 + Math.floor(Math.random() * 4));
        const totalSpin = extraSpins + landingAngle;

        // Reset and trigger animation
        wheel.classList.remove('idle');
        wheel.style.transition = 'none';
        wheel.style.transform = 'rotate(0deg)';
        // Force reflow
        void wheel.offsetHeight;
        wheel.classList.add('spinning');
        wheel.style.transition = 'transform 4.5s cubic-bezier(0.12, 0.7, 0.08, 1)';
        wheel.style.transform = `rotate(${totalSpin}deg)`;

        wheel._targetIndex = targetIndex;
    },

    /**
     * Handle transitionend: record result, advance state.
     */
    onTransitionEnd() {
        if (!STATE.isSpinning) return;

        const wheel = document.getElementById('wheel');
        const idx = wheel._targetIndex;
        if (idx === undefined) return;

        // Record the chosen trait
        const cat = DATA.categories[STATE.currentCategory];
        STATE.traits[cat.name] = cat.options[idx];
        STATE.spinsLeft--;
        STATE.currentCategory++;

        // Update character panel progressively
        UI.refreshCharacterPanel();

        // Reset wheel visual state
        STATE.isSpinning = false;
        const btn = document.getElementById('btnSpin');
        btn.textContent = '🎰 SPIN THE WHEEL';
        wheel.classList.remove('spinning');
        wheel.classList.add('idle');
        wheel._targetIndex = undefined;

        // Check if all categories done
        if (STATE.currentCategory >= DATA.categories.length) {
            HeroBuilder.finalize();
        } else {
            // Load next category
            Wheel.build(DATA.categories[STATE.currentCategory].options);
        }
        UI.updateSpinButton();
        if (typeof SaveManager !== 'undefined') SaveManager.saveAuto();
    }
};
