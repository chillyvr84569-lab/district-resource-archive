/**
 * 🟡 VAULT-OS: GOLD EDITION (PROXY-FREE ARCHIVE)
 * Features: Power Monitoring, Reactor Clock, Ghost Image Fallback,
 *           Live Search, Spin-the-Vault Randomizer, Recently Played,
 *           about:blank Launcher ("Google Drive" cloak)
 */

const CONFIG = {
    jsonPath: './games.json',
    recentKey: 'vault_os_recent_v1',
    maxRecent: 6,
    cloakTitle: 'Google Drive',
    ghostImage: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIzMDAiIGhlaWdodD0iMjAwIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjMTAxMDEwIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZpbGw9IiNmZmNjMDAiIGZvbnQtZmFtaWx5PSJtb25vc3BhY2UiIGZvbnQtc2l6ZT0iMjAiIHRleHQtYW5jaG9yPSJtaWRkbGUiIHN0eWxlPSJkb21pbmFudC1iYXNlbGluZTptaWRkbGUiPltOTyBTSUdOQUxdPC90ZXh0Pjwvc3ZnPg=='
};

// --- STATUS BAR LOGIC ---
function updateStatus() {
    const clockEl = document.getElementById('reactor-clock');
    if (clockEl) {
        const now = new Date();
        const hh = now.getHours().toString().padStart(2, '0');
        const mm = now.getMinutes().toString().padStart(2, '0');
        const ss = now.getSeconds().toString().padStart(2, '0');
        clockEl.innerText = `REACTOR TIME: ${hh}:${mm}:${ss}`;
    }

    const battEl = document.getElementById('battery-status');
    if (battEl && navigator.getBattery) {
        navigator.getBattery().then(battery => {
            const level = Math.floor(battery.level * 100);
            battEl.innerText = `POWER CELL: ${level}% ${battery.charging ? '⚡' : ''}`;
        });
    }
}
updateStatus();
setInterval(updateStatus, 1000);

// --- TAB SYSTEM ---
function switchTab(tabId, btn) {
    document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    const tabEl = document.getElementById(tabId);
    if (tabEl) tabEl.classList.add('active');
    if (btn) btn.classList.add('active');
}

// --- VAULT ENGINE ---
class VaultOS {
    constructor() {
        this.db = [];
        this.filterQuery = '';
        this.recent = this.loadRecent();
        this.init();
    }

    async init() {
        this.setupControls();
        try {
            const res = await fetch(`${CONFIG.jsonPath}?nocache=${Date.now()}`);
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            this.db = await res.json();
            this.render();
        } catch (e) {
            console.error('VAULT DATA CORRUPTED', e);
            const grid = document.getElementById('games-grid');
            if (grid) {
                grid.innerHTML = '<div class="vault-empty">VAULT ARCHIVE OFFLINE — CHECK games.json</div>';
            }
        }
    }

    loadRecent() {
        try {
            const raw = localStorage.getItem(CONFIG.recentKey);
            const parsed = raw ? JSON.parse(raw) : [];
            return Array.isArray(parsed) ? parsed : [];
        } catch {
            return [];
        }
    }

    saveRecent(item) {
        const filtered = this.recent.filter(entry => entry.url !== item.url);
        filtered.unshift({ title: item.title, url: item.url, thumb: item.thumb || '' });
        this.recent = filtered.slice(0, CONFIG.maxRecent);
        try {
            localStorage.setItem(CONFIG.recentKey, JSON.stringify(this.recent));
        } catch {
            // Ignore storage restrictions
        }
        this.renderRecent();
    }

    setupControls() {
        const input = document.getElementById('proxy-input') || document.getElementById('vault-search');
        const goBtn = document.getElementById('proxy-go-btn') || document.getElementById('vault-launch-top');
        const randomBtn = document.getElementById('random-game-btn');

        if (input) {
            input.placeholder = 'SEARCH VAULT ARCHIVE...';
            input.addEventListener('input', (e) => {
                this.filterQuery = e.target.value.trim().toLowerCase();
                this.render();
            });
            input.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    const matches = this.getFilteredGames();
                    if (matches.length > 0) {
                        this.launch(matches[0].url, matches[0].title, matches[0].thumb);
                    }
                }
            });
        }

        if (goBtn) {
            goBtn.innerText = 'LAUNCH TOP';
            goBtn.addEventListener('click', () => {
                const matches = this.getFilteredGames();
                if (matches.length > 0) {
                    this.launch(matches[0].url, matches[0].title, matches[0].thumb);
                }
            });
        }

        if (randomBtn) {
            randomBtn.addEventListener('click', () => this.spinVault());
        }
    }

    getFilteredGames() {
        if (!this.filterQuery) return this.db;
        return this.db.filter(item =>
            String(item.title || '').toLowerCase().includes(this.filterQuery)
        );
    }

    spinVault() {
        const pool = this.getFilteredGames().length ? this.getFilteredGames() : this.db;
        if (!pool.length) return;

        const cards = Array.from(document.querySelectorAll('#games-grid .gold-card'));
        const pick = pool[Math.floor(Math.random() * pool.length)];

        if (!cards.length) {
            this.launch(pick.url, pick.title, pick.thumb);
            return;
        }

        let ticks = 0;
        const maxTicks = 8;
        const timer = setInterval(() => {
            cards.forEach(c => c.classList.remove('vault-spin-highlight'));
            const flashCard = cards[Math.floor(Math.random() * cards.length)];
            if (flashCard) flashCard.classList.add('vault-spin-highlight');

            ticks += 1;
            if (ticks >= maxTicks) {
                clearInterval(timer);
                setTimeout(() => {
                    cards.forEach(c => c.classList.remove('vault-spin-highlight'));
                    this.launch(pick.url, pick.title, pick.thumb);
                }, 180);
            }
        }, 70);
    }

    launch(url, title, thumb = '') {
        const win = window.open('about:blank', '_blank');
        if (!win) {
            alert('VAULT ACCESS DENIED: Enable Popups');
            return;
        }

        win.document.title = CONFIG.cloakTitle;
        win.document.body.style.margin = '0';
        win.document.body.style.background = '#000';
        win.document.body.style.overflow = 'hidden';

        const iframe = win.document.createElement('iframe');
        iframe.referrerPolicy = 'no-referrer';
        iframe.allow = 'fullscreen; autoplay; gamepad';
        Object.assign(iframe.style, {
            position: 'fixed',
            inset: '0',
            width: '100vw',
            height: '100vh',
            border: 'none',
            outline: 'none',
            background: '#000'
        });
        iframe.src = url;
        win.document.body.appendChild(iframe);

        this.saveRecent({ title, url, thumb });
    }

    escapeAttr(val) {
        return String(val || '')
            .replace(/\\/g, '\\\\')
            .replace(/'/g, "\\'");
    }

    escapeHtml(val) {
        return String(val || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    renderRecent() {
        const recentGrid = document.getElementById('recent-games-grid');
        if (!recentGrid) return;

        if (!this.recent.length) {
            recentGrid.innerHTML = '<div class="vault-empty">NO RECENT LAUNCHES</div>';
            return;
        }

        recentGrid.innerHTML = this.recent.map(item => `
            <div class="gold-card recent-card">
                <img src="${this.escapeAttr(item.thumb || CONFIG.ghostImage)}" onerror="this.src='${CONFIG.ghostImage}'">
                <div class="vault-card-title">${this.escapeHtml(item.title)}</div>
                <button class="btn-init" onclick="Vault.launch('${this.escapeAttr(item.url)}', '${this.escapeAttr(item.title)}', '${this.escapeAttr(item.thumb)}')">RELAUNCH</button>
            </div>
        `).join('');
    }

    render() {
        this.renderRecent();
        const grid = document.getElementById('games-grid');
        const countEl = document.getElementById('vault-count');
        if (!grid) return;

        const items = this.getFilteredGames();
        if (countEl) {
            countEl.innerText = `ENTRIES: ${items.length}/${this.db.length}`;
        }

        if (!items.length) {
            grid.innerHTML = '<div class="vault-empty">NO MATCHING VAULT ENTRIES</div>';
            return;
        }

        grid.innerHTML = items.map(item => `
            <div class="gold-card">
                <div class="vault-thumb-wrap">
                    <img src="${this.escapeAttr(item.thumb || CONFIG.ghostImage)}" onerror="this.src='${CONFIG.ghostImage}'">
                </div>
                <div class="vault-card-title">${this.escapeHtml(item.title)}</div>
                <button class="btn-init" onclick="Vault.launch('${this.escapeAttr(item.url)}', '${this.escapeAttr(item.title)}', '${this.escapeAttr(item.thumb)}')">ACCESS</button>
            </div>
        `).join('');
    }
}

const Vault = new VaultOS();
