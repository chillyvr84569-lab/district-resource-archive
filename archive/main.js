/**
 * 🟡 VAULT-OS: GOLD EDITION
 * Features: Power Monitoring, Reactor Clock, Ghost Image Fallback, about:blank Launcher
 */

const CONFIG = {
    jsonPath: './games.json',
    proxyPrefix: '', // Optional proxy prefix, e.g. 'https://your-proxy-host/service/'
    searchEngine: 'https://duckduckgo.com/?q=',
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
        this.init();
    }

    async init() {
        this.setupProxy();
        try {
            const res = await fetch(`${CONFIG.jsonPath}?nocache=${Date.now()}`);
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            this.db = await res.json();
            this.render();
        } catch (e) {
            console.error("VAULT DATA CORRUPTED", e);
        }
    }

    resolveInput(rawVal) {
        const val = (rawVal || '').trim();
        if (!val) return null;

        const hasProtocol = /^https?:\/\//i.test(val);
        const looksLikeUrl = val.includes('.') && !val.includes(' ');
        const isSearch = !looksLikeUrl;
        const targetUrl = looksLikeUrl
            ? (hasProtocol ? val : `https://${val}`)
            : `${CONFIG.searchEngine}${encodeURIComponent(val)}&kp=-1`;

        return { targetUrl, isSearch };
    }

    setupProxy() {
        const input = document.getElementById('proxy-input');
        const goBtn = document.getElementById('proxy-go-btn');

        const trigger = () => {
            if (!input) return;
            const parsed = this.resolveInput(input.value);
            if (!parsed) return;
            this.launch(parsed.targetUrl, input.value.trim() || "TERMINAL SEARCH", {
                directTop: parsed.isSearch && !CONFIG.proxyPrefix
            });
        };

        if (input) {
            input.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    trigger();
                }
            });
        }

        if (goBtn) {
            goBtn.addEventListener('click', trigger);
        }
    }

    launch(url, title, options = {}) {
        const proxiedUrl = CONFIG.proxyPrefix
            ? `${CONFIG.proxyPrefix}${encodeURIComponent(url)}`
            : url;

        const win = window.open('about:blank', '_blank');
        if (!win) {
            alert("VAULT ACCESS DENIED: Enable Popups");
            return;
        }

        win.document.title = "Google Drive"; // Stealth

        if (options.directTop) {
            win.location.replace(proxiedUrl);
            return;
        }

        win.document.body.style.margin = "0";
        win.document.body.style.background = "#000";

        const iframe = win.document.createElement('iframe');
        iframe.referrerPolicy = 'no-referrer';
        Object.assign(iframe.style, {
            position: 'fixed',
            inset: '0',
            width: '100vw',
            height: '100vh',
            border: 'none',
            outline: 'none',
            background: '#000'
        });
        iframe.src = proxiedUrl;
        win.document.body.appendChild(iframe);
    }

    render() {
        const grid = document.getElementById('games-grid');
        if (!grid) return;
        grid.innerHTML = this.db.map(item => `
            <div class="gold-card">
                <img src="${item.thumb}" onerror="this.src='${CONFIG.ghostImage}'">
                <div style="margin: 10px 0; font-size: 14px;">${item.title}</div>
                <button class="btn-init" onclick="Vault.launch('${item.url}', '${String(item.title).replace(/'/g, "\\'")}')">ACCESS</button>
            </div>
        `).join('');
    }
}

const Vault = new VaultOS();
