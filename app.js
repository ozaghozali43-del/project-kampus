/* =====================================================================
   KAMPUSAI – app.js  (satu file JavaScript: latar hidup, inti, halaman, logika)
   ===================================================================== */

/* ======================= KONFIGURASI (isi di sini) =======================
   - url / anonKey : dari Supabase > Project Settings > API (anon key memang publik,
                     data tetap aman karena Row Level Security).
   - aiEndpoint    : alamat fungsi AI (mis. 'https://nama-proyek.vercel.app/api/chat').
                     Kosongkan jika file ini disajikan dari Vercel / server.js yang sama.
   Cara termudah: isi di file config.js (tidak ikut berubah saat app.js diganti).
   Jika url/anonKey tetap kosong, nilainya diambil otomatis dari /api/config (Vercel). */
(function () { var d = { url: 'https://zkepjcsmqfwsrhqwhepj.supabase.co', anonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InprZXBqY3NtcWZ3c3JocXdoZXBqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU4MzY4MDksImV4cCI6MjExMTQxMjgwOX0.YALtWDJAONVlhoPVsjH8sniEQWKiPoC5j9Z3XfjjxDc', aiEndpoint: '' }, c = window.KAMPUSAI_CONFIG || {}; window.KAMPUSAI_CONFIG = { url: c.url || d.url, anonKey: c.anonKey || d.anonKey, aiEndpoint: c.aiEndpoint || d.aiEndpoint }; })();

/* ======================= 1. LATAR BELAKANG HIDUP ======================= */
/* Hitam pekat + pita cahaya biru/cyan yang mengalir organik, partikel debu, sorot kursor, parallax, riak.
   Ringan: kanvas resolusi rendah (di-upscale CSS), ±40 fps, jeda saat tab tersembunyi, mati bila prefers-reduced-motion. */
(function () {
    'use strict';
    const cv = document.getElementById('bg'); if (!cv) return;
    const cx = cv.getContext('2d', { alpha: false });
    const mqReduce = matchMedia('(prefers-reduced-motion: reduce)');
    const small = innerWidth < 760, SCALE = small ? 0.4 : 0.5;
    let W = 0, H = 0, px = .5, py = .5, tx = .5, ty = .5, raf = 0, last = 0, running = false;
    const ripples = [];
    const parts = Array.from({ length: small ? 16 : 36 }, () => ({ x: Math.random(), y: Math.random(), r: .5 + Math.random() * 1.4, v: .003 + Math.random() * .008, dx: (Math.random() - .5) * .003, ph: Math.random() * 6.28, d: .2 + Math.random() * .9 }));

    function size() {
        W = Math.max(2, Math.round(innerWidth * SCALE)); H = Math.max(2, Math.round(innerHeight * SCALE));
        cv.width = W; cv.height = H; if (!running) draw(performance.now() / 1000);
    }
    // lapisan pita: makin ke dalam makin tipis dan terang (biru tua -> cyan -> putih krem)
    // 16 lapisan halus: tebal & biru tua di luar -> tipis & cyan terang di inti (tanpa pita berundak)
    const lerp = (a, b, f) => a + (b - a) * f;
    const PASSES = Array.from({ length: 16 }, (_, i) => {
        const f = i / 15, c1 = [16, 44, 185], c2 = [55, 150, 255], c3 = [190, 238, 255];
        const m = f < .6 ? [0, 1, f / .6] : [1, 2, (f - .6) / .4], A = [c1, c2, c3];
        const col = [0, 1, 2].map(k => Math.round(lerp(A[m[0]][k], A[m[1]][k], m[2])));
        return { w: lerp(.26, .014, Math.pow(f, .8)), c: col.join(','), a: .026 + .03 * f };
    });
    function ribbon(t, o) {
        const L = (a, b) => a, par = (px - .5), pyy = (py - .5), S = Math.hypot(W, H);
        const p0 = [(o.x0 + Math.sin(t * .21 + o.ph) * .03 - par * .05) * W, o.y0 * H];
        const c1 = [(o.c1x + Math.sin(t * .17 + 1 + o.ph) * .05 - par * .08) * W, (o.c1y + Math.cos(t * .19 + o.ph) * .05 - pyy * .05) * H];
        const c2 = [(o.c2x + Math.sin(t * .15 + 2 + o.ph) * .06 - par * .06) * W, (o.c2y + Math.sin(t * .23 + o.ph) * .05 - pyy * .04) * H];
        const p1 = [(o.x1 + Math.sin(t * .13 + o.ph) * .04 - par * .04) * W, o.y1 * H];
        const path = dx => { cx.beginPath(); cx.moveTo(p0[0] + dx, p0[1]); cx.bezierCurveTo(c1[0] + dx, c1[1], c2[0] + dx, c2[1], p1[0] + dx, p1[1]); };
        cx.lineCap = 'round'; cx.lineJoin = 'round';
        for (const ps of PASSES) {
            const g = cx.createLinearGradient(p0[0], p0[1], p1[0], p1[1]);
            g.addColorStop(0, `rgba(${ps.c},${ps.a * .35 * o.k})`); g.addColorStop(.45, `rgba(${ps.c},${ps.a * o.k})`); g.addColorStop(1, `rgba(${ps.c},${ps.a * .8 * o.k})`);
            cx.strokeStyle = g; cx.lineWidth = Math.max(1, ps.w * S * o.s); path(0); cx.stroke();
        }
        // garis cahaya krem tipis di tepi pita (kilau)
        const hg = cx.createLinearGradient(p0[0], p0[1], p1[0], p1[1]);
        hg.addColorStop(0, 'rgba(255,240,215,0)'); hg.addColorStop(.42, `rgba(255,240,215,${.55 * o.k})`); hg.addColorStop(.7, `rgba(255,240,215,${.22 * o.k})`); hg.addColorStop(1, 'rgba(255,240,215,0)');
        cx.strokeStyle = hg; cx.lineWidth = Math.max(1, .012 * S * o.s); path(.045 * W * o.s); cx.stroke();
    }
    function glow(x, y, r, c, a) { const g = cx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(.5, `rgba(${c},${a * .35})`); g.addColorStop(1, `rgba(${c},0)`); cx.fillStyle = g; cx.fillRect(0, 0, W, H); }

    function draw(t) {
        cx.globalCompositeOperation = 'source-over'; cx.globalAlpha = 1; cx.fillStyle = '#000'; cx.fillRect(0, 0, W, H);
        cx.globalCompositeOperation = 'lighter';
        const M = Math.max(W, H), par = px - .5, pyy = py - .5;
        // cahaya besar di belakang judul (kanan atas) + titik panas cyan
        glow((.68 + Math.sin(t * .11) * .03 - par * .06) * W, (.14 + Math.cos(t * .13) * .03 - pyy * .04) * H, .52 * M, '35,100,255', .4);
        glow((.6 + Math.sin(t * .17 + 1) * .03 - par * .05) * W, (.3 + Math.cos(t * .15) * .03) * H, .22 * M, '90,215,255', .22);
        glow((.2 - par * .03) * W, (1.0 + Math.sin(t * .1) * .03) * H, .42 * M, '20,55,200', .28);
        // pita utama mengalir dari bawah ke kanan atas + pita redup untuk kedalaman
        ribbon(t, { x0: .33, y0: 1.18, c1x: .13, c1y: .62, c2x: .5, c2y: .3, x1: .82, y1: -.16, ph: 0, k: 1, s: 1 });
        ribbon(t, { x0: -.05, y0: .95, c1x: .05, c1y: .6, c2x: .22, c2y: .45, x1: .3, y1: .1, ph: 2.4, k: .3, s: .5 });
        // debu / partikel
        cx.globalCompositeOperation = 'source-over';
        for (const p of parts) {
            p.y -= p.v * .1; p.x += p.dx * .1 + Math.sin(t * .4 + p.ph) * .0002;
            if (p.y < -.02) { p.y = 1.02; p.x = Math.random(); } if (p.x < -.02) p.x = 1.02; if (p.x > 1.02) p.x = -.02;
            let x = (p.x - par * .05 * p.d) * W, y = (p.y - pyy * .05 * p.d) * H;
            const ddx = x - px * W, ddy = y - py * H, dd = Math.hypot(ddx, ddy), rad = W * .1;
            if (dd < rad && dd > 0) { const f = (1 - dd / rad) * 14; x += ddx / dd * f; y += ddy / dd * f; }
            const a = .12 + .3 * (Math.sin(t * 1.1 + p.ph) * .5 + .5), gr = cx.createRadialGradient(x, y, 0, x, y, p.r * 3);
            gr.addColorStop(0, `rgba(190,230,255,${a})`); gr.addColorStop(1, 'rgba(190,230,255,0)'); cx.fillStyle = gr; cx.fillRect(x - p.r * 3, y - p.r * 3, p.r * 6, p.r * 6);
        }
        // sorot kursor
        cx.globalCompositeOperation = 'lighter'; glow(px * W, py * H, .22 * M, '110,205,255', .14);
        // riak saat klik/sentuh
        for (let i = ripples.length - 1; i >= 0; i--) {
            const rp = ripples[i], k = Math.max(0, (t - rp.t) / 1.4); if (k >= 1) { ripples.splice(i, 1); continue; }
            const e = 1 - Math.pow(1 - k, 3), rad = Math.max(.5, e * M * .3), al = (1 - k) * .4;
            cx.beginPath(); cx.arc(rp.x * W, rp.y * H, rad, 0, 6.2832); cx.lineWidth = Math.max(1, 4 * (1 - k)); cx.strokeStyle = `rgba(150,225,255,${al})`; cx.stroke();
            const rg = cx.createRadialGradient(rp.x * W, rp.y * H, rad * .6, rp.x * W, rp.y * H, rad); rg.addColorStop(0, 'rgba(100,200,255,0)'); rg.addColorStop(1, `rgba(100,200,255,${al * .3})`);
            cx.fillStyle = rg; cx.beginPath(); cx.arc(rp.x * W, rp.y * H, rad, 0, 6.2832); cx.fill();
        }
    }
    function loop(ms) { raf = requestAnimationFrame(loop); if (ms - last < 24) return; last = ms; px += (tx - px) * .07; py += (ty - py) * .07; draw(ms / 1000); }
    function start() { if (running || mqReduce.matches || document.hidden) return; running = true; raf = requestAnimationFrame(loop); }
    function stop() { running = false; cancelAnimationFrame(raf); }
    addEventListener('pointermove', e => { tx = e.clientX / innerWidth; ty = e.clientY / innerHeight; }, { passive: true });
    addEventListener('pointerdown', e => { if (mqReduce.matches) return; ripples.push({ x: e.clientX / innerWidth, y: e.clientY / innerHeight, t: performance.now() / 1000 }); if (ripples.length > 6) ripples.shift(); }, { passive: true });
    document.addEventListener('visibilitychange', () => document.hidden ? stop() : start());
    mqReduce.addEventListener && mqReduce.addEventListener('change', () => { stop(); size(); start(); });
    let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(size, 150); });
    window.Bg = { setTheme() { if (!running) draw(performance.now() / 1000); } };
    size(); start();
})();

/* ======================= 2. INTI: UTILITAS, SUPABASE, DATA, AI, FORM ======================= */
/* Inti aplikasi: utilitas, koneksi Supabase, lapisan data (CRUD), AI, modal & form. */
(function () {
    'use strict';
    const K = window.K = { data: {}, user: null, profile: null, cfg: null, sb: null };
    const $ = K.$ = (s, r = document) => r.querySelector(s), $$ = K.$$ = (s, r = document) => [...r.querySelectorAll(s)];
    K.esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

    /* ---------- Tanggal & angka (zona waktu lokal) ---------- */
    const pad = n => String(n).padStart(2, '0');
    K.iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    K.today = () => K.iso(new Date());
    K.mkey = d => K.iso(d).slice(0, 7);
    K.parse = s => new Date(s + 'T00:00:00');
    K.fd = s => s ? K.parse(s).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : '';
    K.ft = s => s ? String(s).slice(0, 5) : '';
    K.fdt = s => s ? new Date(s).toLocaleString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '';
    K.dleft = s => Math.round((K.parse(s) - K.parse(K.today())) / 864e5);
    K.mname = m => new Date(m + '-01T00:00:00').toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
    K.rp = n => 'Rp ' + Math.round(Number(n) || 0).toLocaleString('id-ID');
    K.toLocalInput = iso => { const d = new Date(iso); return `${K.iso(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}`; };
    K.DAYS = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
    K.dow = d => (d.getDay() + 6) % 7;
    K.uuid = () => (crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => { const r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 3 | 8)).toString(16); }));

    /* ---------- Ikon ---------- */
    const IC = {
        dashboard: '<path d="m3 11 9-8 9 8"/><path d="M5 10v10h14V10"/>',
        assistant: '<path d="M21 12a8 8 0 0 1-11.6 7.1L3 21l1.9-5.4A8 8 0 1 1 21 12z"/>',
        planner: '<rect x="3" y="4" width="18" height="18" rx="3"/><path d="M16 2v4M8 2v4M3 10h18"/>',
        tasks: '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="m8 12 3 3 5-6"/>',
        finance: '<path d="M20 7H5a2 2 0 0 1 0-4h13v4z"/><rect x="3" y="7" width="18" height="14" rx="3"/><circle cx="16.5" cy="14" r="1"/>',
        documents: '<path d="M14 2H7a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7z"/><path d="M14 2v5h5M9 13h6M9 17h6"/>',
        notes: '<path d="M4 4h12a4 4 0 0 1 4 4v12H8a4 4 0 0 1-4-4z"/><path d="M8 9h8M8 13h6"/>',
        profile: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
        cap: '<path d="M22 10 12 5 2 10l10 5 10-5z"/><path d="M6 12v5c3 2 9 2 12 0v-5"/>',
        chev: '<path d="m6 9 6 6 6-6"/>', x: '<path d="M18 6 6 18M6 6l12 12"/>', check: '<path d="m5 12 5 5 9-10"/>',
        out: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
        moon: '<path d="M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10z"/>',
        plus: '<path d="M12 5v14M5 12h14"/>', edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
        trash: '<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14M10 11v6M14 11v6"/>', download: '<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>',
        bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10 21a2 2 0 0 0 4 0"/>', upload: '<path d="M12 15V3M7 8l5-5 5 5M5 21h14"/>',
        send: '<path d="m22 2-7 20-4-9-9-4z"/><path d="M22 2 11 13"/>', copy: '<rect x="9" y="9" width="12" height="12" rx="3"/><path d="M5 15V6a3 3 0 0 1 3-3h9"/>',
        pin: '<path d="M12 17v5M9 3h6l-1 6 3 3H7l3-3z"/>', pdf: '<path d="M14 2H7a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7z"/><path d="M14 2v5h5"/>'
    };
    K.svg = k => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${IC[k] || ''}</svg>`;

    /* ---------- Umpan balik: toast, pengumuman, indikator memuat ---------- */
    K.live = m => { const l = $('#live'); if (l) l.textContent = m; };
    K.toast = (m, type) => {
        const t = document.createElement('div'); t.className = 'toast' + (type === 'err' ? ' err' : ''); t.textContent = m; t.setAttribute('role', type === 'err' ? 'alert' : 'status');
        document.body.appendChild(t); K.live(m); setTimeout(() => t.remove(), type === 'err' ? 9000 : 2200);
    };
    let pending = 0; const lb = () => $('#loadbar');
    K.busy = d => {
        pending = Math.max(0, pending + d); const b = lb(); if (!b) return;
        if (pending > 0) { b.classList.remove('done'); b.classList.add('on'); }
        else { b.classList.add('done'); b.classList.remove('on'); setTimeout(() => b.classList.remove('done'), 400); }
    };
    K.mapErr = e => {
        const m = (e && e.message) || String(e), c = e && e.code;
        if (e instanceof Error && e.friendly) return e;
        let out = m;
        if (/failed to fetch|networkerror|load failed/i.test(m)) out = 'Tidak dapat terhubung ke server. Periksa koneksi internetmu.';
        else if (/jwt|token.*expired|not authenticated/i.test(m)) out = 'Sesi berakhir. Silakan masuk kembali.';
        else if (c === '42501' || /row-level security|permission denied/i.test(m)) out = 'Akses ditolak oleh aturan keamanan database. Detail: ' + m.slice(0, 140);
        else if (c === '23514') out = 'Data tidak memenuhi aturan validasi database.';
        else if (c === '23503') out = 'Data terkait tidak ditemukan atau sudah dihapus.';
        else if (c === '23505') out = 'Data yang sama sudah ada.';
        else if (c === '22P02' || c === '22007' || c === '22008') out = 'Format data tidak valid.';
        const er = new Error(out); er.friendly = true; er.original = e; return er;
    };
    K.fail = e => { const er = K.mapErr(e); console.warn('[KAMPUSAI]', er.original || e); K.toast(er.message, 'err'); return er; };

    /* ---------- Tema ---------- */
    K.isDark = () => true;
    K.setTheme = t => {
        document.documentElement.dataset.theme = t;
        try { localStorage.setItem('kampusai-theme', t); } catch (_) { }
        window.Bg && window.Bg.setTheme(t !== 'light');
        const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = t === 'light' ? '#eaf1ff' : '#06142e';
    };
    K.setTheme('dark');  // tampilan gelap permanen

    /* ---------- Supabase ---------- */
    K.init = async () => {
        const C = window.KAMPUSAI_CONFIG || {};
        let cfg = { url: C.url || '', anonKey: C.anonKey || '', aiEndpoint: C.aiEndpoint || '', aiEnabled: !!C.aiEndpoint };
        try { const l = JSON.parse(localStorage.getItem('kampusai-config') || '{}'); if (l.url && l.anonKey) { cfg.url = l.url; cfg.anonKey = l.anonKey; } } catch (_) { }   // diisi lewat formulir di aplikasi
        if (!cfg.url || !cfg.anonKey) {                       // belum diisi -> ambil dari server (Vercel / server.js)
            try { const r = await fetch('/api/config', { cache: 'no-store' }); const j = await r.json(); cfg = { ...cfg, url: j.url, anonKey: j.anonKey, aiEnabled: !!j.aiEnabled || cfg.aiEnabled }; } catch (_) { }
        }
        if (!cfg.url || !cfg.anonKey) { const e = new Error('Tempel Project URL dan kunci anon dari Supabase di bawah ini. Cukup sekali, tersimpan di browser ini.'); e.setup = true; throw e; }
        if (!window.supabase) { const e = new Error('Pustaka Supabase gagal dimuat. Periksa koneksi internet.'); e.setup = true; throw e; }
        K.cfg = cfg;
        K.sb = window.supabase.createClient(cfg.url, cfg.anonKey, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });
    };
    async function run(p) { K.busy(1); try { const { data, error } = await p; if (error) throw K.mapErr(error); return data; } finally { K.busy(-1); } }
    K.run = run;

    K.auth = {
        async session() { const { data } = await K.sb.auth.getSession(); return data.session; },
        async signUp(name, email, password) {
            const { data, error } = await K.sb.auth.signUp({ email, password, options: { data: { full_name: name } } });
            if (error) throw authErr(error); return data;
        },
        async signIn(email, password) { const { data, error } = await K.sb.auth.signInWithPassword({ email, password }); if (error) throw authErr(error); return data; },
        async signOut() { await K.sb.auth.signOut(); },
        async forgot(email) { const { error } = await K.sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin }); if (error) throw authErr(error); },
        async setPassword(pw) { const { error } = await K.sb.auth.updateUser({ password: pw }); if (error) throw authErr(error); }
    };
    function authErr(e) {
        const m = e.message || ''; let out = m;
        if (/invalid login/i.test(m)) out = 'Email atau kata sandi salah.';
        else if (/already registered|already been registered/i.test(m)) out = 'Email ini sudah terdaftar. Silakan masuk.';
        else if (/email not confirmed/i.test(m)) out = 'Email belum dikonfirmasi. Cek kotak masukmu.';
        else if (/password.*(short|least|weak)/i.test(m)) out = 'Kata sandi terlalu lemah (minimal 6 karakter).';
        else if (/rate limit|too many/i.test(m)) out = 'Terlalu banyak percobaan. Coba lagi beberapa saat lagi.';
        else if (/failed to fetch|network/i.test(m)) out = 'Tidak dapat terhubung ke server.';
        const er = new Error(out); er.friendly = true; return er;
    }

    /* ---------- Lapisan data: CRUD + cache ---------- */
    const DOC_COLS = 'id,title,kind,course_id,storage_path,file_name,file_size,mime_type,summary,created_at,updated_at';
    const LOAD = {
        courses: ['*', 'created_at', true], schedules: ['*', 'created_at', true], tasks: ['*', 'created_at', false],
        reminders: ['*', 'remind_at', true], notes: ['*', 'updated_at', false], transactions: ['*', 'occurred_on', false],
        budgets: ['*', 'month', false], documents: [DOC_COLS, 'updated_at', false], ai_conversations: ['*', 'updated_at', false]
    };
    K.db = {
        async load() {
            const names = Object.keys(LOAD);
            const res = await Promise.allSettled(names.map(t => run(K.sb.from(t).select(LOAD[t][0]).order(LOAD[t][1], { ascending: LOAD[t][2] }).limit(t === 'transactions' ? 5000 : 2000))));
            const failed = [];
            names.forEach((t, i) => { if (res[i].status === 'fulfilled') K.data[t] = res[i].value || []; else { K.data[t] = K.data[t] || []; failed.push(t); K.lastLoadErr = res[i].reason && res[i].reason.message; } });
            if (failed.length) { const e = new Error('Tabel yang gagal dibaca: ' + failed.join(', ') + '. ' + (K.lastLoadErr || '')); e.friendly = true; throw e; }
        },
        async loadProfile() {
            let p = await run(K.sb.from('profiles').select('*').eq('id', K.user.id).maybeSingle());
            if (!p) p = await run(K.sb.from('profiles').upsert({ id: K.user.id, full_name: (K.user.user_metadata && K.user.user_metadata.full_name) || '' }).select().single());
            K.profile = p; return p;
        },
        async updateProfile(patch) { K.profile = await run(K.sb.from('profiles').update(patch).eq('id', K.user.id).select().single()); return K.profile; },
        async add(t, row) { const d = await run(K.sb.from(t).insert({ ...row, user_id: K.user.id }).select(t === 'documents' ? DOC_COLS : '*').single()); K.data[t].push(d); return d; },
        async upd(t, id, patch, cols) {
            const d = await run(K.sb.from(t).update(patch).eq('id', id).select(cols || (t === 'documents' ? DOC_COLS : '*')).single());
            const i = K.data[t].findIndex(x => x.id === id); if (i >= 0) K.data[t][i] = { ...K.data[t][i], ...d }; return d;
        },
        async del(t, id) { await run(K.sb.from(t).delete().eq('id', id)); K.data[t] = K.data[t].filter(x => x.id !== id); K.db.pruneAfterDelete(t, id); },
        async budget(month, amount) {
            const d = await run(K.sb.from('budgets').upsert({ user_id: K.user.id, month, amount }, { onConflict: 'user_id,month' }).select().single());
            const i = K.data.budgets.findIndex(x => x.month === month); if (i >= 0) K.data.budgets[i] = d; else K.data.budgets.push(d); return d;
        },
        // Relasi yang dihapus oleh cascade di database: sinkronkan cache agar tampilan konsisten
        pruneAfterDelete(t, id) {
            if (t === 'courses') { K.data.schedules = K.data.schedules.filter(s => s.course_id !== id); K.data.tasks.forEach(x => { if (x.course_id === id) x.course_id = null; }); K.data.notes.forEach(x => { if (x.course_id === id) x.course_id = null; }); K.data.documents.forEach(x => { if (x.course_id === id) x.course_id = null; }); K.data.reminders = K.data.reminders.filter(r => !r.schedule_id || K.data.schedules.some(s => s.id === r.schedule_id)); }
            if (t === 'tasks') K.data.reminders = K.data.reminders.filter(r => r.task_id !== id);
            if (t === 'schedules') K.data.reminders = K.data.reminders.filter(r => r.schedule_id !== id);
        },
        async messages(cid) { return run(K.sb.from('ai_messages').select('id,role,content,created_at').eq('conversation_id', cid).order('created_at', { ascending: true }).limit(500)); },
        async docBody(id) { return run(K.sb.from('documents').select('content,extracted_text,summary').eq('id', id).single()); }
    };

    /* ---------- AI (lewat server; API key tidak pernah ada di browser) ---------- */
    K.ai = async body => {
        const s = await K.auth.session(); if (!s) throw Object.assign(new Error('Sesi berakhir. Silakan masuk kembali.'), { friendly: true });
        K.busy(1);
        try {
            const r = await fetch((K.cfg && K.cfg.aiEndpoint) || '/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + s.access_token }, body: JSON.stringify(body) });
            const j = await r.json().catch(() => ({}));
            if (!r.ok) throw Object.assign(new Error(j.error || 'Layanan AI gagal merespons.'), { friendly: true });
            return j.reply;
        } catch (e) { throw K.mapErr(e); } finally { K.busy(-1); }
    };

    /* ---------- Membaca isi file (PDF/teks) di browser ---------- */
    const PDFJS = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';
    const loadScript = src => new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error('Gagal memuat pembaca PDF.')); document.head.appendChild(s); });
    async function pdfText(file) {
        if (!window.pdfjsLib) await loadScript(PDFJS + 'pdf.min.js');
        if (!pdfjsLib.GlobalWorkerOptions.workerSrc) {
            const code = await (await fetch(PDFJS + 'pdf.worker.min.js')).text();
            pdfjsLib.GlobalWorkerOptions.workerSrc = URL.createObjectURL(new Blob([code], { type: 'text/javascript' }));
        }
        const doc = await pdfjsLib.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;
        const out = []; let len = 0;
        for (let p = 1; p <= Math.min(doc.numPages, 150); p++) {
            const tc = await (await doc.getPage(p)).getTextContent(); const t = tc.items.map(i => i.str).join(' '); out.push(t); len += t.length; if (len > 190000) break;
        }
        return out.join('\n\n').replace(/[ \t]+/g, ' ').trim().slice(0, 190000);
    }
    K.fileText = async file => {
        if (file.type === 'application/pdf' || /\.pdf$/i.test(file.name)) return pdfText(file);
        if (/^text\//.test(file.type) || /\.(txt|md)$/i.test(file.name)) return (await file.text()).slice(0, 190000);
        return null;
    };

    /* ---------- Notifikasi browser ---------- */
    K.notify = (title, body) => { try { if ('Notification' in window && Notification.permission === 'granted') new Notification(title, { body }); } catch (_) { } };

    /* ---------- Markdown ringan ---------- */
    const inl = t => K.esc(t).replace(/^#{1,4} (.+)$/gm, '<b>$1</b>').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/`(.+?)`/g, '<code>$1</code>').replace(/^\s*[-*] (.+)$/gm, '• $1').replace(/\n/g, '<br>');
    K.md = s => String(s).split(/```(?:[\w+-]*)\n?([\s\S]*?)```/).map((p, i) => i % 2 ? `<pre class="cb"><code>${K.esc(p.replace(/\n$/, ''))}</code></pre>` : inl(p)).join('');

    /* ---------- Form deklaratif & modal ---------- */
    K.fieldHTML = (f, v) => {
        const val = v == null ? '' : v, id = 'f_' + f.k, a = `id="${id}" name="${f.k}"${f.req ? ' required' : ''}${f.ph ? ` placeholder="${K.esc(f.ph)}"` : ''}${f.max ? ` maxlength="${f.max}"` : ''}`;
        let el;
        if (f.t === 'select') el = `<select ${a}>${f.opts.map(([k, l]) => `<option value="${K.esc(k)}" ${String(k) === String(val) ? 'selected' : ''}>${K.esc(l)}</option>`).join('')}</select>`;
        else if (f.t === 'textarea') el = `<textarea ${a} rows="${f.rows || 4}">${K.esc(val)}</textarea>`;
        else if (f.t === 'checkbox') return `<div class="${f.w ? 'wide' : ''}"><label style="display:flex;gap:10px;align-items:center;margin-top:14px"><input type="checkbox" id="${id}" name="${f.k}" ${val ? 'checked' : ''}>${K.esc(f.l)}</label></div>`;
        else el = `<input ${a} type="${f.t || 'text'}" value="${K.esc(val)}"${f.min != null ? ` min="${f.min}"` : ''}${f.maxv != null ? ` max="${f.maxv}"` : ''}${f.step ? ` step="${f.step}"` : ''}>`;
        return `<div class="${f.w ? 'wide' : ''}"><label for="${id}">${K.esc(f.l)}</label>${el}</div>`;
    };
    K.formHTML = (fields, vals = {}) => `<div class="grid2">${fields.map(f => K.fieldHTML(f, vals[f.k] !== undefined ? vals[f.k] : f.def)).join('')}</div>`;
    K.readForm = (root, fields) => {
        const o = {};
        for (const f of fields) {
            const el = root.querySelector(`[name="${f.k}"]`); if (!el) continue;
            let v = f.t === 'checkbox' ? el.checked : el.value; if (typeof v === 'string') v = v.trim();
            if (f.req && (v === '' || v == null)) throw Object.assign(new Error(`${f.l} wajib diisi.`), { friendly: true, field: f.k });
            if (f.t === 'number' || f.t === 'range') {
                if (v === '') v = f.nullable ? null : 0; else { v = Number(v); if (!Number.isFinite(v)) throw Object.assign(new Error(`${f.l} harus berupa angka.`), { friendly: true }); }
                if (v != null && f.min != null && v < f.min) throw Object.assign(new Error(`${f.l} minimal ${f.min}.`), { friendly: true });
                if (v != null && f.maxv != null && v > f.maxv) throw Object.assign(new Error(`${f.l} maksimal ${f.maxv}.`), { friendly: true });
            } else if (v === '' && f.nullable) v = null;
            o[f.k] = v;
        }
        return o;
    };

    let lastFocus = null, closeCb = null;
    const mEl = () => $('#modal');
    K.modalClose = () => { const m = mEl(); if (!m || m.classList.contains('hide')) return; m.classList.add('hide'); $('#m-body').innerHTML = ''; $('#m-foot').innerHTML = ''; document.body.style.overflow = ''; if (lastFocus && lastFocus.focus) lastFocus.focus(); if (closeCb) { const c = closeCb; closeCb = null; c(); } };
    K.modal = ({ title, body, foot = [], wide, onClose }) => {
        const m = mEl(); lastFocus = document.activeElement; closeCb = onClose || null;
        $('#m-title').textContent = title; $('#m-body').innerHTML = body; const f = $('#m-foot'); f.innerHTML = '';
        $('.mdl', m).classList.toggle('wide', !!wide);
        foot.forEach(b => { const el = document.createElement('button'); el.type = 'button'; el.className = 'btn ' + (b.cls || ''); el.textContent = b.label; el.addEventListener('click', async () => { if (el.disabled) return; el.disabled = true; try { await b.onClick(); } catch (e) { K.fail(e); } finally { el.disabled = false; } }); f.appendChild(el); });
        m.classList.remove('hide'); document.body.style.overflow = 'hidden';
        setTimeout(() => { const first = $('#m-body input,#m-body select,#m-body textarea') || $('#m-foot button'); first && first.focus(); }, 30);
    };
    K.confirm = (msg, { ok = 'Hapus', danger = true, title = 'Konfirmasi' } = {}) => new Promise(res => {
        let done = false; const fin = v => { if (done) return; done = true; res(v); };
        K.modal({ title, body: `<p>${K.esc(msg)}</p>`, onClose: () => fin(false), foot: [{ label: 'Batal', cls: 'g', onClick: () => K.modalClose() }, { label: ok, cls: danger ? 'danger' : '', onClick: () => { fin(true); K.modalClose(); } }] });
    });
    // Modal formulir: validasi -> onSave(values) -> tutup bila sukses
    K.form = ({ title, fields, vals, onSave, submit = 'Simpan', extraFoot = [], wide }) => {
        K.modal({ title, wide, body: `<form id="mform" novalidate>${K.formHTML(fields, vals)}</form>`, foot: [...extraFoot, { label: 'Batal', cls: 'g', onClick: () => K.modalClose() }, { label: submit, onClick: async () => { const v = K.readForm($('#mform'), fields); await onSave(v); K.modalClose(); } }] });
        $('#mform').addEventListener('submit', e => { e.preventDefault(); const b = $('#m-foot .btn:last-child'); b && b.click(); });
    };
    document.addEventListener('keydown', e => {
        const m = mEl(); if (!m || m.classList.contains('hide')) return;
        if (e.key === 'Escape') K.modalClose();
        if (e.key === 'Tab') { const f = $$('#modal button,#modal input,#modal select,#modal textarea,#modal a[href]').filter(x => !x.disabled && x.offsetParent !== null); if (!f.length) return; const a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } }
    });
    document.addEventListener('mousedown', e => { if (e.target.id === 'modal') K.modalClose(); });
})();


/* ======================= SQL SETUP (disalin lewat tombol di aplikasi) ======================= */
K.SETUP_SQL = String.raw`-- =====================================================================
-- KAMPUSAI - SETUP LENGKAP (001 + 002 digabung). Aman dijalankan berulang.
-- Tempel seluruhnya di Supabase > SQL Editor > Run. Hasil akhir: tabel ringkasan.
-- =====================================================================

-- =====================================================================
-- KAMPUSAI – skema database Supabase (PostgreSQL)
-- Jalankan di: Supabase Dashboard > SQL Editor > New query > Run
-- Aman dijalankan ulang (idempotent).
-- =====================================================================

-- ---------- Fungsi umum ----------
create or replace function public.set_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end $$;

-- ---------- Tabel ----------
create table if not exists public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  full_name   text not null default '' check (char_length(full_name) <= 120),
  university  text not null default '' check (char_length(university) <= 160),
  major       text not null default '' check (char_length(major) <= 160),
  semester    smallint check (semester between 1 and 14),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table if not exists public.courses (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  name        text not null check (char_length(btrim(name)) between 1 and 120),
  code        text not null default '' check (char_length(code) <= 30),
  lecturer    text not null default '' check (char_length(lecturer) <= 120),
  room        text not null default '' check (char_length(room) <= 60),
  color       text not null default '#4f8dff' check (color ~ '^#[0-9a-fA-F]{6}$'),
  created_at  timestamptz not null default now()
);

create table if not exists public.schedules (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references auth.users(id) on delete cascade,
  course_id    uuid references public.courses(id) on delete cascade,
  kind         text not null check (kind in ('kuliah','ujian')),
  title        text not null default '' check (char_length(title) <= 160),
  day_of_week  smallint check (day_of_week between 0 and 6),   -- 0 = Senin ... 6 = Minggu
  exam_date    date,
  start_time   time not null,
  end_time     time,
  room         text not null default '' check (char_length(room) <= 60),
  created_at   timestamptz not null default now(),
  constraint schedules_kind_fields check (
    (kind = 'kuliah' and day_of_week is not null) or
    (kind = 'ujian'  and exam_date  is not null)
  ),
  constraint schedules_time_order check (end_time is null or end_time > start_time),
  constraint schedules_has_title check (course_id is not null or char_length(btrim(title)) > 0)
);

create table if not exists public.tasks (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references auth.users(id) on delete cascade,
  course_id     uuid references public.courses(id) on delete set null,
  title         text not null check (char_length(btrim(title)) between 1 and 200),
  description   text not null default '' check (char_length(description) <= 5000),
  priority      text not null default 'sedang' check (priority in ('rendah','sedang','tinggi')),
  status        text not null default 'belum' check (status in ('belum','dikerjakan','selesai')),
  progress      smallint not null default 0 check (progress between 0 and 100),
  due_date      date,
  completed_at  timestamptz,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create table if not exists public.reminders (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references auth.users(id) on delete cascade,
  title        text not null check (char_length(btrim(title)) between 1 and 200),
  remind_at    timestamptz not null,
  done         boolean not null default false,
  task_id      uuid references public.tasks(id) on delete cascade,
  schedule_id  uuid references public.schedules(id) on delete cascade,
  created_at   timestamptz not null default now()
);

create table if not exists public.notes (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  course_id   uuid references public.courses(id) on delete set null,
  title       text not null check (char_length(btrim(title)) between 1 and 200),
  content     text not null default '' check (char_length(content) <= 100000),
  kind        text not null default 'catatan' check (kind in ('catatan','rangkuman')),
  pinned      boolean not null default false,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table if not exists public.transactions (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references auth.users(id) on delete cascade,
  type         text not null check (type in ('pemasukan','pengeluaran')),
  amount       numeric(14,2) not null check (amount > 0),
  category     text not null check (char_length(btrim(category)) between 1 and 60),
  description  text not null default '' check (char_length(description) <= 200),
  occurred_on  date not null default current_date,
  created_at   timestamptz not null default now()
);

create table if not exists public.budgets (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  month       date not null check (extract(day from month) = 1),   -- selalu tanggal 1
  amount      numeric(14,2) not null check (amount >= 0),
  created_at  timestamptz not null default now(),
  unique (user_id, month)
);

create table if not exists public.documents (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references auth.users(id) on delete cascade,
  course_id       uuid references public.courses(id) on delete set null,
  title           text not null check (char_length(btrim(title)) between 1 and 200),
  kind            text not null default 'lainnya'
                  check (kind in ('makalah','laporan','proposal','esai','presentasi','pdf','lainnya')),
  content         text not null default '' check (char_length(content) <= 200000),
  storage_path    text unique,
  file_name       text,
  file_size       bigint check (file_size is null or file_size >= 0),
  mime_type       text,
  extracted_text  text check (extracted_text is null or char_length(extracted_text) <= 200000),
  summary         text,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create table if not exists public.ai_conversations (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references auth.users(id) on delete cascade,
  title        text not null default 'Percakapan baru' check (char_length(title) <= 200),
  document_id  uuid references public.documents(id) on delete set null,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create table if not exists public.ai_messages (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid not null references auth.users(id) on delete cascade,
  conversation_id  uuid not null references public.ai_conversations(id) on delete cascade,
  role             text not null check (role in ('user','assistant')),
  content          text not null check (char_length(content) between 1 and 50000),
  created_at       timestamptz not null default now()
);

-- ---------- Indeks ----------
create index if not exists courses_user_idx        on public.courses (user_id);
create index if not exists schedules_user_idx      on public.schedules (user_id, kind, day_of_week);
create index if not exists schedules_exam_idx      on public.schedules (user_id, exam_date) where kind = 'ujian';
create index if not exists schedules_course_idx    on public.schedules (course_id);
create index if not exists tasks_user_due_idx      on public.tasks (user_id, status, due_date);
create index if not exists tasks_course_idx        on public.tasks (course_id);
create index if not exists reminders_user_idx      on public.reminders (user_id, done, remind_at);
create index if not exists reminders_task_idx      on public.reminders (task_id);
create index if not exists reminders_schedule_idx  on public.reminders (schedule_id);
create index if not exists notes_user_idx          on public.notes (user_id, updated_at desc);
create index if not exists notes_course_idx        on public.notes (course_id);
create index if not exists transactions_user_idx   on public.transactions (user_id, occurred_on desc);
create index if not exists documents_user_idx      on public.documents (user_id, updated_at desc);
create index if not exists documents_course_idx    on public.documents (course_id);
create index if not exists ai_conv_user_idx        on public.ai_conversations (user_id, updated_at desc);
create index if not exists ai_conv_doc_idx         on public.ai_conversations (document_id);
create index if not exists ai_msg_conv_idx         on public.ai_messages (conversation_id, created_at);

-- ---------- Trigger ----------
drop trigger if exists profiles_updated  on public.profiles;
create trigger profiles_updated  before update on public.profiles  for each row execute function public.set_updated_at();
drop trigger if exists tasks_updated     on public.tasks;
create trigger tasks_updated     before update on public.tasks     for each row execute function public.set_updated_at();
drop trigger if exists notes_updated     on public.notes;
create trigger notes_updated     before update on public.notes     for each row execute function public.set_updated_at();
drop trigger if exists documents_updated on public.documents;
create trigger documents_updated before update on public.documents for each row execute function public.set_updated_at();
drop trigger if exists ai_conv_updated   on public.ai_conversations;
create trigger ai_conv_updated   before update on public.ai_conversations for each row execute function public.set_updated_at();

-- Konsistensi tugas: selesai => progres 100 dan completed_at terisi; selain itu completed_at kosong
create or replace function public.tasks_sync() returns trigger
language plpgsql as $$
begin
  if new.status = 'selesai' then
    new.progress := 100;
    new.completed_at := coalesce(new.completed_at, now());
  else
    new.completed_at := null;
  end if;
  return new;
end $$;
drop trigger if exists tasks_sync_trg on public.tasks;
create trigger tasks_sync_trg before insert or update on public.tasks
for each row execute function public.tasks_sync();

-- Profil otomatis dibuat saat pengguna mendaftar
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(left(new.raw_user_meta_data ->> 'full_name', 120), ''))
  on conflict (id) do nothing;
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();

-- ---------- Fungsi pembantu RLS: relasi hanya boleh ke data milik sendiri ----------
-- (security invoker: subquery ikut dibatasi RLS, jadi hanya baris milik pengguna yang terlihat)
create or replace function public.owns_course(cid uuid) returns boolean
language sql stable as $$ select cid is null or exists (select 1 from public.courses where id = cid) $$;
create or replace function public.owns_task(tid uuid) returns boolean
language sql stable as $$ select tid is null or exists (select 1 from public.tasks where id = tid) $$;
create or replace function public.owns_schedule(sid uuid) returns boolean
language sql stable as $$ select sid is null or exists (select 1 from public.schedules where id = sid) $$;
create or replace function public.owns_document(did uuid) returns boolean
language sql stable as $$ select did is null or exists (select 1 from public.documents where id = did) $$;
create or replace function public.owns_conversation(cid uuid) returns boolean
language sql stable as $$ select cid is not null and exists (select 1 from public.ai_conversations where id = cid) $$;

-- ---------- Row Level Security ----------
alter table public.profiles         enable row level security;
alter table public.courses          enable row level security;
alter table public.schedules        enable row level security;
alter table public.tasks            enable row level security;
alter table public.reminders        enable row level security;
alter table public.notes            enable row level security;
alter table public.transactions     enable row level security;
alter table public.budgets          enable row level security;
alter table public.documents        enable row level security;
alter table public.ai_conversations enable row level security;
alter table public.ai_messages      enable row level security;

drop policy if exists profiles_own on public.profiles;
create policy profiles_own on public.profiles for all to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

drop policy if exists courses_own on public.courses;
create policy courses_own on public.courses for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
drop policy if exists transactions_own on public.transactions;
create policy transactions_own on public.transactions for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
drop policy if exists budgets_own on public.budgets;
create policy budgets_own on public.budgets for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

drop policy if exists schedules_own on public.schedules;
create policy schedules_own on public.schedules for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()) and public.owns_course(course_id));
drop policy if exists tasks_own on public.tasks;
create policy tasks_own on public.tasks for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()) and public.owns_course(course_id));
drop policy if exists reminders_own on public.reminders;
create policy reminders_own on public.reminders for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()) and public.owns_task(task_id) and public.owns_schedule(schedule_id));
drop policy if exists notes_own on public.notes;
create policy notes_own on public.notes for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()) and public.owns_course(course_id));
drop policy if exists documents_own on public.documents;
create policy documents_own on public.documents for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()) and public.owns_course(course_id));
drop policy if exists ai_conv_own on public.ai_conversations;
create policy ai_conv_own on public.ai_conversations for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()) and public.owns_document(document_id));
drop policy if exists ai_msg_own on public.ai_messages;
create policy ai_msg_own on public.ai_messages for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()) and public.owns_conversation(conversation_id));

-- anon tidak punya policy sama sekali => tidak bisa membaca/menulis apa pun
revoke all on all tables in schema public from anon;

-- ---------- Storage: bucket privat "documents" ----------
-- Struktur path: <user_id>/<uuid>-<nama-file>
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('documents', 'documents', false, 10485760, array[
  'application/pdf','text/plain','text/markdown',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'image/png','image/jpeg'
])
on conflict (id) do update
  set public = false,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists documents_obj_select on storage.objects;
create policy documents_obj_select on storage.objects for select to authenticated
  using (bucket_id = 'documents' and (storage.foldername(name))[1] = (select auth.uid())::text);
drop policy if exists documents_obj_insert on storage.objects;
create policy documents_obj_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'documents' and (storage.foldername(name))[1] = (select auth.uid())::text);
drop policy if exists documents_obj_update on storage.objects;
create policy documents_obj_update on storage.objects for update to authenticated
  using (bucket_id = 'documents' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'documents' and (storage.foldername(name))[1] = (select auth.uid())::text);
drop policy if exists documents_obj_delete on storage.objects;
create policy documents_obj_delete on storage.objects for delete to authenticated
  using (bucket_id = 'documents' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- ---------- Hak akses Data API (wajib pada proyek Supabase baru) ----------
-- RLS membatasi BARIS; GRANT memberi izin akses ke TABEL. Keduanya dibutuhkan.
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant execute on all functions in schema public to authenticated;
alter default privileges in schema public grant select, insert, update, delete on tables to authenticated;


-- =====================================================================
-- 002_fix_akses.sql – PERBAIKAN "Akses ditolak" (aman dijalankan berulang)
-- Prasyarat: 001_init.sql sudah dijalankan (tabelnya sudah ada).
-- Jalankan di: Supabase > SQL Editor > editor baru > tempel > Run
-- =====================================================================

-- 1) Beri izin akses tabel untuk pengguna yang login (RLS tetap membatasi baris per pengguna)
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant execute on all functions in schema public to authenticated;
alter default privileges in schema public grant select, insert, update, delete on tables to authenticated;

-- 2) Pastikan RLS aktif di semua tabel aplikasi
alter table public.profiles         enable row level security;
alter table public.courses          enable row level security;
alter table public.schedules        enable row level security;
alter table public.tasks            enable row level security;
alter table public.reminders        enable row level security;
alter table public.notes            enable row level security;
alter table public.transactions     enable row level security;
alter table public.budgets          enable row level security;
alter table public.documents        enable row level security;
alter table public.ai_conversations enable row level security;
alter table public.ai_messages      enable row level security;

-- 3) Buat profil untuk akun yang sudah terdaftar sebelum trigger profil ada
insert into public.profiles (id, full_name)
select u.id, coalesce(left(u.raw_user_meta_data ->> 'full_name', 120), '')
from auth.users u
on conflict (id) do nothing;

-- 4) Muat ulang skema API agar perubahan langsung berlaku
notify pgrst, 'reload schema';

-- 5) Ringkasan keadaan database (hasil tampil di tabel bawah setelah Run)
-- Nilai yang diharapkan: tabel=11, rls_aktif=11, policy=11, izin_insert=11, trigger_profil=1, bucket=1
select 'tabel' as cek, count(*)::text as hasil from pg_tables where schemaname = 'public'
  and tablename in ('profiles','courses','schedules','tasks','reminders','notes','transactions','budgets','documents','ai_conversations','ai_messages')
union all select 'rls_aktif', count(*)::text from pg_tables where schemaname = 'public' and rowsecurity
  and tablename in ('profiles','courses','schedules','tasks','reminders','notes','transactions','budgets','documents','ai_conversations','ai_messages')
union all select 'policy', count(*)::text from pg_policies where schemaname = 'public'
union all select 'izin_insert', count(*)::text from information_schema.role_table_grants
  where grantee = 'authenticated' and table_schema = 'public' and privilege_type = 'INSERT'
  and table_name in ('profiles','courses','schedules','tasks','reminders','notes','transactions','budgets','documents','ai_conversations','ai_messages')
union all select 'trigger_profil', count(*)::text from pg_trigger where tgname = 'on_auth_user_created'
union all select 'bucket_documents', count(*)::text from storage.buckets where id = 'documents'
union all select 'profil_user', (select count(*) from public.profiles)::text || ' dari ' || (select count(*) from auth.users)::text;
`;

/* ======================= 3. TAMPILAN HALAMAN ======================= */
/* Halaman & tampilan. Semua data berasal dari Supabase (K.data) – tidak ada data contoh. */
(function () {
    'use strict';
    const { esc, svg, rp, fd, ft, dleft, fdt } = K;
    const D = () => K.data;
    const now = () => new Date();
    const S = K.S = { pt: 'kalender', cm: K.mkey(now()), cd: K.today(), tf: 'semua', ts: 'due', fm: K.mkey(now()), nq: '', nc: '', nk: '', dq: '', dk: '', docId: null, docBody: null, conv: '', msgs: [], attach: '', busy: false };

    K.CATS = {
        pengeluaran: ['Makanan & minuman', 'Transport', 'Kos / tempat tinggal', 'Kuliah & buku', 'Internet & pulsa', 'Hiburan', 'Kesehatan', 'Lainnya'],
        pemasukan: ['Uang saku', 'Beasiswa', 'Pekerjaan / freelance', 'Lainnya']
    };
    const course = id => D().courses.find(c => c.id === id);
    const cdot = id => { const c = course(id); return c ? `<span class="dot" style="background:${esc(c.color)}" aria-hidden="true"></span> ` : ''; };
    const cname = id => (course(id) || {}).name || '';
    const cOpts = (none = 'Tanpa mata kuliah') => [['', none], ...D().courses.map(c => [c.id, c.name])];
    const empty = (m, b = '') => `<div class="empty">${m}${b}</div>`;
    const btn = (a, label, cls = '', extra = '') => `<button class="btn ${cls}" data-a="${a}" ${extra}>${label}</button>`;
    const acts = (t, id) => `<button class="x" data-a="edit" data-t="${t}" data-id="${id}" aria-label="Ubah">${svg('edit')}</button><button class="x del" data-a="del" data-t="${t}" data-id="${id}" aria-label="Hapus">${svg('trash')}</button>`;
    const mins = t => { const [h, m] = String(t).split(':'); return (+h) * 60 + (+m); };
    const endMin = s => s.end_time ? mins(s.end_time) : mins(s.start_time) + 100;
    const byTime = (a, b) => a.start_time.localeCompare(b.start_time);
    const byDue = (a, b) => (a.due_date || '9999').localeCompare(b.due_date || '9999') || a.created_at.localeCompare(b.created_at);
    const sumsFor = m => { const t = D().transactions.filter(x => x.occurred_on.slice(0, 7) === m); const i = t.filter(x => x.type === 'pemasukan').reduce((a, x) => a + Number(x.amount), 0), o = t.filter(x => x.type === 'pengeluaran').reduce((a, x) => a + Number(x.amount), 0); return { i, o, b: i - o, list: t }; };
    const budgetFor = m => { const b = D().budgets.find(x => x.month === m + '-01'); return b ? Number(b.amount) : 0; };
    K.sumsFor = sumsFor; K.budgetFor = budgetFor;
    const greet = () => { const h = now().getHours(); return h < 11 ? 'pagi' : h < 15 ? 'siang' : h < 19 ? 'sore' : 'malam'; };
    K.greet = greet;
    const dueTag = t => { if (!t.due_date) return ''; const n = dleft(t.due_date); return t.status === 'selesai' ? '' : n < 0 ? '<span class="tag bad">Terlambat</span>' : n === 0 ? '<span class="tag warn">Hari ini</span>' : n <= 3 ? `<span class="tag warn">${n} hari lagi</span>` : ''; };

    /* ---------- Definisi field formulir (dipakai tambah & ubah) ---------- */
    const PRI = [['rendah', 'Rendah'], ['sedang', 'Sedang'], ['tinggi', 'Tinggi']];
    const STAT = [['belum', 'Belum dikerjakan'], ['dikerjakan', 'Sedang dikerjakan'], ['selesai', 'Selesai']];
    K.F = {
        course: [{ k: 'name', l: 'Nama mata kuliah', req: 1, w: 1, max: 120 }, { k: 'code', l: 'Kode', max: 30 }, { k: 'room', l: 'Ruang', max: 60 }, { k: 'lecturer', l: 'Dosen', max: 120, w: 1 }, { k: 'color', l: 'Warna', t: 'color', def: '#4f8dff' }],
        klass: () => [{ k: 'course_id', l: 'Mata kuliah', t: 'select', opts: cOpts('Pilih / tanpa mata kuliah'), nullable: 1, w: 1 }, { k: 'title', l: 'Nama kegiatan (jika tanpa mata kuliah)', max: 160, w: 1 }, { k: 'day_of_week', l: 'Hari', t: 'select', opts: K.DAYS.map((d, i) => [i, d]), def: K.dow(now()) }, { k: 'start_time', l: 'Mulai', t: 'time', req: 1, def: '08:00' }, { k: 'end_time', l: 'Selesai (opsional)', t: 'time', nullable: 1 }, { k: 'room', l: 'Ruang', max: 60 }],
        exam: (create) => [{ k: 'course_id', l: 'Mata kuliah', t: 'select', opts: cOpts('Pilih / tanpa mata kuliah'), nullable: 1, w: 1 }, { k: 'title', l: 'Nama ujian (mis. UTS Basis Data)', max: 160, w: 1 }, { k: 'exam_date', l: 'Tanggal', t: 'date', req: 1 }, { k: 'start_time', l: 'Jam mulai', t: 'time', req: 1, def: '08:00' }, { k: 'end_time', l: 'Selesai (opsional)', t: 'time', nullable: 1 }, { k: 'room', l: 'Ruang', max: 60 }].concat(create ? [{ k: 'remind', l: 'Ingatkan H-1 pukul 08.00', t: 'checkbox', w: 1, def: true }] : []),
        reminder: [{ k: 'title', l: 'Pengingat', req: 1, w: 1, max: 200 }, { k: 'remind_at', l: 'Waktu', t: 'datetime-local', req: 1, w: 1 }],
        task: (edit) => [{ k: 'title', l: 'Judul tugas', req: 1, w: 1, max: 200 }, { k: 'course_id', l: 'Mata kuliah', t: 'select', opts: cOpts(), nullable: 1 }, { k: 'priority', l: 'Prioritas', t: 'select', opts: PRI, def: 'sedang' }, { k: 'due_date', l: 'Tenggat', t: 'date', nullable: 1 }].concat(edit ? [{ k: 'status', l: 'Status', t: 'select', opts: STAT }, { k: 'progress', l: 'Progres (%)', t: 'number', min: 0, maxv: 100, step: 5 }] : [{ k: 'remind', l: 'Ingatkan H-1 pukul 08.00 (butuh tenggat)', t: 'checkbox', w: 1 }]).concat([{ k: 'description', l: 'Catatan', t: 'textarea', rows: 3, w: 1, max: 5000 }]),
        note: [{ k: 'title', l: 'Judul', req: 1, w: 1, max: 200 }, { k: 'course_id', l: 'Mata kuliah', t: 'select', opts: null, nullable: 1 }, { k: 'kind', l: 'Jenis', t: 'select', opts: [['catatan', 'Catatan'], ['rangkuman', 'Rangkuman']], def: 'catatan' }, { k: 'content', l: 'Isi', t: 'textarea', rows: 12, w: 1, max: 100000 }, { k: 'pinned', l: 'Sematkan di atas', t: 'checkbox', w: 1 }],
        tx: (type) => [{ k: 'type', l: 'Jenis', t: 'select', opts: [['pengeluaran', 'Pengeluaran'], ['pemasukan', 'Pemasukan']], def: type || 'pengeluaran' }, { k: 'amount', l: 'Nominal (Rp)', t: 'number', req: 1, min: 1, step: 1 }, { k: 'category', l: 'Kategori', t: 'select', opts: (K.CATS[type || 'pengeluaran']).map(c => [c, c]) }, { k: 'occurred_on', l: 'Tanggal', t: 'date', req: 1, def: K.today() }, { k: 'description', l: 'Keterangan (opsional)', w: 1, max: 200 }],
        doc: [{ k: 'title', l: 'Judul dokumen', req: 1, w: 1, max: 200 }, { k: 'kind', l: 'Jenis', t: 'select', opts: [['makalah', 'Makalah'], ['laporan', 'Laporan'], ['proposal', 'Proposal'], ['esai', 'Esai'], ['presentasi', 'Presentasi'], ['lainnya', 'Lainnya']], def: 'makalah' }, { k: 'course_id', l: 'Mata kuliah', t: 'select', opts: null, nullable: 1 }],
        profile: [{ k: 'full_name', l: 'Nama lengkap', req: 1, w: 1, max: 120 }, { k: 'university', l: 'Perguruan tinggi', max: 160, w: 1 }, { k: 'major', l: 'Program studi', max: 160 }, { k: 'semester', l: 'Semester', t: 'number', min: 1, maxv: 14, nullable: 1 }]
    };
    K.withCourses = fields => fields.map(f => f.k === 'course_id' && !f.opts ? { ...f, opts: cOpts() } : f);

    K.docTemplate = (kind, title) => ({
        makalah: `# ${title}\n\n## Abstrak\n\n## BAB I Pendahuluan\n### 1.1 Latar Belakang\n\n### 1.2 Rumusan Masalah\n\n### 1.3 Tujuan\n\n## BAB II Pembahasan\n\n## BAB III Penutup\n### 3.1 Kesimpulan\n\n### 3.2 Saran\n\n## Daftar Pustaka\n`,
        laporan: `# ${title}\n\n## 1. Tujuan\n\n## 2. Dasar Teori\n\n## 3. Alat dan Bahan\n\n## 4. Langkah Kerja\n\n## 5. Hasil dan Pengamatan\n\n## 6. Pembahasan\n\n## 7. Kesimpulan\n\n## Daftar Pustaka\n`,
        proposal: `# ${title}\n\n## 1. Latar Belakang\n\n## 2. Rumusan Masalah\n\n## 3. Tujuan dan Manfaat\n\n## 4. Tinjauan Pustaka\n\n## 5. Metode Pelaksanaan\n\n## 6. Jadwal Kegiatan\n\n## 7. Rencana Anggaran Biaya\n\n## Daftar Pustaka\n`,
        esai: `# ${title}\n\n## Pembuka\n(Pertanyaan pemantik dan tesis utama)\n\n## Isi\n### Argumen 1\n\n### Argumen 2\n\n### Argumen 3\n\n## Penutup\n`,
        presentasi: `# ${title}\n\n## Slide 1 – Judul dan identitas\n\n## Slide 2 – Latar belakang\n\n## Slide 3 – Tujuan\n\n## Slide 4 – Pembahasan utama\n\n## Slide 5 – Contoh / studi kasus\n\n## Slide 6 – Kesimpulan\n\n## Slide 7 – Tanya jawab\n`,
        lainnya: `# ${title}\n\n`
    }[kind] || `# ${title}\n\n`);

    const P = K.P = {};

    /* ======================= DASHBOARD ======================= */
    P.dashboard = () => {
        const d = D(), t = K.today(), dow = K.dow(now());
        const classes = d.schedules.filter(s => s.kind === 'kuliah' && s.day_of_week === dow).sort(byTime);
        const exams = d.schedules.filter(s => s.kind === 'ujian' && s.exam_date >= t).sort((a, b) => a.exam_date.localeCompare(b.exam_date) || byTime(a, b));
        const pend = d.tasks.filter(x => x.status !== 'selesai').sort(byDue);
        const over = pend.filter(x => x.due_date && dleft(x.due_date) < 0).length;
        const rem = d.reminders.filter(r => !r.done).sort((a, b) => a.remind_at.localeCompare(b.remind_at));
        const m = K.mkey(now()), s = sumsFor(m), bud = budgetFor(m);
        const nextDue = pend.find(x => x.due_date);
        const days = [...Array(7)].map((_, i) => { const x = now(); x.setDate(x.getDate() - 6 + i); return x; });
        const cnt = days.map(x => d.tasks.filter(k => k.completed_at && K.iso(new Date(k.completed_at)) === K.iso(x)).length), mx = Math.max(1, ...cnt), total = cnt.reduce((a, b) => a + b, 0);
        const weekAgo = new Date(Date.now() - 7 * 864e5).toISOString();
        const notesWeek = d.notes.filter(n => n.updated_at >= weekAgo).length;
        const steps = [[d.courses.length > 0, 'Tambahkan mata kuliah', 'planner'], [d.schedules.length > 0, 'Isi jadwal kuliah atau ujian', 'planner'], [d.tasks.length > 0, 'Tambahkan tugas pertama', 'tasks'], [d.transactions.length > 0 || d.budgets.length > 0, 'Atur anggaran atau catat transaksi', 'finance'], [d.ai_conversations.length > 0, 'Mulai bertanya ke Asisten Belajar', 'assistant']];
        const left = steps.filter(x => !x[0]).length;
        return `${K.loadError ? `<div class="blk" style="border-top:1px solid var(--line)"><div class="tip warn">Sebagian data gagal dimuat: ${esc(K.loadError)}<br><br>${btn('diag', 'Jalankan diagnosa', 's')} ${btn('copysql', 'Salin SQL perbaikan', 'g s')}</div></div>` : ''}<div class="strip"><div class="st"><span>Kuliah hari ini</span><b class="num">${classes.length}</b></div><div class="st"><span>Tugas aktif</span><b class="num">${pend.length}</b>${over ? `<span class="neg"> ${over} terlambat</span>` : ''}</div><div class="st"><span>Deadline terdekat</span><b>${nextDue ? (dleft(nextDue.due_date) < 0 ? 'Terlambat' : dleft(nextDue.due_date) === 0 ? 'Hari ini' : dleft(nextDue.due_date) + ' hari') : '–'}</b></div><div class="st"><span>Pengingat menunggu</span><b class="num">${rem.length}</b></div></div>
${left ? `<div class="blk"><div class="bh"><h3>Langkah awal</h3><span class="mut sm">${5 - left} dari 5 selesai</span></div>${steps.map(x => `<div class="rw step ${x[0] ? 'ok' : ''}"><span class="ck">${x[0] ? svg('check') : ''}</span><div class="f"><b>${x[1]}</b></div>${x[0] ? '' : `<a class="lnk" href="#${x[2]}">Mulai</a>`}</div>`).join('')}</div>` : ''}
<div class="cols top1"><section class="blk"><div class="bh"><h3>Jadwal hari ini</h3><a class="lnk" href="#planner">Kelola</a></div>
${classes.length ? classes.map(c => `<div class="rw"><b class="num" style="width:96px">${ft(c.start_time)}${c.end_time ? '–' + ft(c.end_time) : ''}</b><div class="f">${cdot(c.course_id)}<b>${esc(c.title || cname(c.course_id))}</b>${c.room ? `<small>${esc(c.room)}</small>` : ''}</div></div>`).join('') : empty('Tidak ada kuliah hari ini.')}
${exams.length ? `<div class="dayh">Ujian mendatang</div>${exams.slice(0, 3).map(e => `<div class="rw"><div class="f">${cdot(e.course_id)}<b>${esc(e.title || cname(e.course_id))}</b><small>${fd(e.exam_date)} · ${ft(e.start_time)}${e.room ? ' · ' + esc(e.room) : ''}</small></div><span class="tag ${dleft(e.exam_date) <= 3 ? 'warn' : ''}">${dleft(e.exam_date) === 0 ? 'Hari ini' : dleft(e.exam_date) + ' hari'}</span></div>`).join('')}` : ''}</section>
<section class="blk"><div class="bh"><h3>Tugas terdekat</h3><a class="lnk" href="#tasks">Kelola</a></div>${pend.length ? pend.slice(0, 5).map(x => `<div class="rw"><div class="f">${cdot(x.course_id)}<b>${esc(x.title)}</b><small>${x.due_date ? fd(x.due_date) : 'Tanpa tenggat'} · ${x.progress}%</small></div>${dueTag(x)}<span class="tag ${x.priority}">${x.priority}</span></div>`).join('') : empty('Belum ada tugas aktif.', `<br>${btn('add-task', 'Tambah tugas', 's')}`)}</section></div>
<div class="cols top1"><section class="blk"><div class="bh"><h3>Pengingat</h3><a class="lnk" href="#planner" data-a="goto-rem">Kelola</a></div>${rem.length ? rem.slice(0, 4).map(r => `<div class="rw"><div class="f"><b>${esc(r.title)}</b><small>${fdt(r.remind_at)}</small></div>${new Date(r.remind_at) < new Date() ? '<span class="tag bad">Lewat waktu</span>' : ''}</div>`).join('') : empty('Tidak ada pengingat yang menunggu.')}</section>
<section class="blk"><div class="bh"><h3>Ringkasan aktivitas</h3></div><div class="mut sm">Tugas selesai 7 hari terakhir</div>${total ? `<div class="chart">${days.map((x, i) => `<div class="c"><b>${cnt[i] || ''}</b><i style="height:${cnt[i] ? Math.max(10, cnt[i] / mx * 70) : 3}px"></i><span>${K.DAYS[K.dow(x)].slice(0, 3)}</span></div>`).join('')}</div>` : empty('Belum ada tugas yang diselesaikan pekan ini.')}
<div class="rw"><div class="f">Catatan diperbarui pekan ini</div><b class="num">${notesWeek}</b></div>
<div class="rw"><div class="f">Pengeluaran bulan ini${bud ? ` (anggaran ${rp(bud)})` : ''}</div><b class="num ${bud && s.o > bud ? 'neg' : ''}">${rp(s.o)}</b></div>${bud ? `<div class="bar ${s.o > bud ? 'over' : ''}"><i style="width:${Math.min(100, s.o / bud * 100)}%"></i></div>` : ''}</section></div>`;
    };

    /* ======================= ASISTEN ======================= */
    P.assistant = () => {
        const d = D(), off = K.cfg && !K.cfg.aiEnabled;
        const msgs = S.msgs.map((m, i) => `<div class="m ${m.role}">${K.md(m.content)}${m.role === 'assistant' ? `<div class="ma"><button class="lnk" data-a="copyMsg" data-i="${i}">Salin</button><button class="lnk" data-a="msgNote" data-i="${i}">Simpan ke catatan</button></div>` : ''}</div>`).join('');
        const intro = !S.msgs.length && !S.busy ? `<div class="mut">Tanyakan materi kuliah, minta penjelasan konsep, buat soal latihan, atau rangkum dokumen yang sudah kamu unggah.</div>` : '';
        return `<div class="chat">${off ? '<div class="tip warn">Layanan AI belum diaktifkan di server (ANTHROPIC_API_KEY belum diatur). Chat tidak bisa dijawab sampai dikonfigurasi.</div>' : ''}
<div class="chead"><select id="cv" data-ch="conv" aria-label="Riwayat percakapan">${[['', '+ Percakapan baru'], ...d.ai_conversations.map(c => [c.id, c.title])].map(([k, l]) => `<option value="${esc(k)}" ${k === S.conv ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>
<select id="at" data-ch="attach" aria-label="Dokumen terlampir">${[['', 'Tanpa dokumen terlampir'], ...d.documents.map(x => [x.id, x.title])].map(([k, l]) => `<option value="${esc(k)}" ${k === S.attach ? 'selected' : ''}>${k ? 'Dokumen: ' : ''}${esc(l)}</option>`).join('')}</select>
${S.conv ? `<button class="x del" data-a="delConv" aria-label="Hapus percakapan">${svg('trash')}</button>` : ''}</div>
<div class="msgs" id="msgs" aria-live="polite">${intro}${msgs}${S.busy ? '<div class="m assistant"><div class="typing"><i></i><i></i><i></i></div></div>' : ''}</div>
<div class="chips">${[['Jelaskan konsep ', 'Jelaskan konsep ... dengan contoh sederhana'], ['Soal latihan', 'Buatkan 5 soal latihan beserta kunci jawaban tentang '], ['Rangkum dokumen', 'Rangkum dokumen terlampir menjadi poin-poin penting.'], ['Rencana belajar', 'Susun rencana belajar minggu ini berdasarkan jadwal, ujian, dan tugasku.']].map(([l, q]) => `<button data-a="chip" data-q="${esc(q)}">${esc(l.trim())}</button>`).join('')}</div>
<div class="cin"><textarea id="ci" rows="1" placeholder="Tulis pertanyaanmu… (Enter kirim, Shift+Enter baris baru)" aria-label="Pesan"></textarea>${btn('send', svg('send') + ' Kirim', '', S.busy ? 'disabled' : '')}</div></div>`;
    };

    /* ======================= PLANNER ======================= */
    const tabs = [['kalender', 'Kalender'], ['kuliah', 'Jadwal kuliah'], ['ujian', 'Ujian'], ['pengingat', 'Pengingat'], ['matkul', 'Mata kuliah']];
    P.planner = () => {
        const body = { kalender: planCal, kuliah: planClasses, ujian: planExams, pengingat: planRem, matkul: planCourses }[S.pt]();
        return `<div class="blk" style="padding-bottom:14px"><div class="seg" role="tablist">${tabs.map(([k, l]) => `<button role="tab" class="${S.pt === k ? 'on' : ''}" data-a="ptab" data-v="${k}">${l}</button>`).join('')}</div></div>${body}`;
    };
    function agendaFor(date) {
        const d = D(), dt = K.parse(date), dow = K.dow(dt), out = [];
        d.schedules.filter(s => s.kind === 'kuliah' && s.day_of_week === dow).sort(byTime).forEach(s => out.push(`<div class="rw"><b class="num" style="width:96px">${ft(s.start_time)}${s.end_time ? '–' + ft(s.end_time) : ''}</b><div class="f">${cdot(s.course_id)}<b>${esc(s.title || cname(s.course_id))}</b><small>Kuliah${s.room ? ' · ' + esc(s.room) : ''}</small></div></div>`));
        d.schedules.filter(s => s.kind === 'ujian' && s.exam_date === date).sort(byTime).forEach(s => out.push(`<div class="rw"><b class="num" style="width:96px">${ft(s.start_time)}</b><div class="f">${cdot(s.course_id)}<b>${esc(s.title || cname(s.course_id))}</b><small>Ujian${s.room ? ' · ' + esc(s.room) : ''}</small></div><span class="tag bad">Ujian</span></div>`));
        d.tasks.filter(x => x.due_date === date).forEach(x => out.push(`<div class="rw ${x.status === 'selesai' ? 'done' : ''}"><b class="num" style="width:96px">Tenggat</b><div class="f">${cdot(x.course_id)}<b class="t">${esc(x.title)}</b><small>Tugas · ${x.progress}%</small></div></div>`));
        d.reminders.filter(r => K.iso(new Date(r.remind_at)) === date).forEach(r => out.push(`<div class="rw ${r.done ? 'done' : ''}"><b class="num" style="width:96px">${new Date(r.remind_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}</b><div class="f"><b class="t">${esc(r.title)}</b><small>Pengingat</small></div></div>`));
        return out.join('') || empty('Tidak ada agenda pada tanggal ini.');
    }
    function suggestions() {
        const d = D(), tips = [], t = K.today();
        d.schedules.filter(s => s.kind === 'ujian' && s.exam_date >= t && dleft(s.exam_date) <= 14).sort((a, b) => a.exam_date.localeCompare(b.exam_date)).forEach(s => {
            const n = dleft(s.exam_date), nm = esc(s.title || cname(s.course_id));
            tips.push(n === 0 ? `<b>${nm}</b> berlangsung hari ini. Fokus mengulang ringkasan dan istirahat cukup.` : `<b>${nm}</b> ${n} hari lagi. Sisihkan sekitar <b>${Math.max(0.5, Math.round(6 / Math.min(n, 7) * 10) / 10)} jam per hari</b> untuk mengulang materi.`);
        });
        d.tasks.filter(x => x.status !== 'selesai' && x.due_date).sort(byDue).forEach(x => {
            const n = dleft(x.due_date), rest = 100 - x.progress;
            if (n < 0) tips.push(`<b>${esc(x.title)}</b> sudah lewat tenggat ${-n} hari. Tentukan langkah terkecil yang bisa dikerjakan hari ini.`);
            else if (n <= 7) tips.push(`<b>${esc(x.title)}</b>: sisa ${rest}% dalam ${n === 0 ? 'hari ini' : n + ' hari'}${n > 0 ? `, target ±${Math.ceil(rest / n)}% per hari` : ''}.`);
        });
        const conf = [], byDay = {};
        d.schedules.filter(s => s.kind === 'kuliah').forEach(s => (byDay[s.day_of_week] = byDay[s.day_of_week] || []).push(s));
        Object.entries(byDay).forEach(([day, l]) => { l.sort(byTime); for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) if (mins(l[j].start_time) < endMin(l[i])) conf.push(`Jadwal bentrok pada ${K.DAYS[day]}: <b>${esc(l[i].title || cname(l[i].course_id))}</b> dan <b>${esc(l[j].title || cname(l[j].course_id))}</b>.`); });
        return (tips.length ? tips.map(x => `<div class="tip">${x}</div>`).join('') : empty('Belum ada ujian atau deadline dalam waktu dekat.')) + conf.map(x => `<div class="tip warn">${x}</div>`).join('');
    }
    function planCal() {
        const [y, mo] = S.cm.split('-').map(Number), first = new Date(y, mo - 1, 1), off = K.dow(first), n = new Date(y, mo, 0).getDate(), t = K.today(), d = D();
        let cells = ['S', 'S', 'R', 'K', 'J', 'S', 'M'].map(x => `<div class="h">${x}</div>`).join('') + '<div></div>'.repeat(off);
        for (let i = 1; i <= n; i++) {
            const date = `${S.cm}-${String(i).padStart(2, '0')}`, dow = K.dow(new Date(y, mo - 1, i)), dots = [];
            if (d.schedules.some(s => s.kind === 'kuliah' && s.day_of_week === dow)) dots.push('#8b5cf6');
            if (d.schedules.some(s => s.kind === 'ujian' && s.exam_date === date)) dots.push('#fb7185');
            if (d.tasks.some(x => x.due_date === date && x.status !== 'selesai')) dots.push('#fbbf24');
            if (d.reminders.some(r => !r.done && K.iso(new Date(r.remind_at)) === date)) dots.push('#22d3ee');
            cells += `<button class="${date === t ? 'td' : ''} ${date === S.cd ? 'sel' : ''}" data-a="pickday" data-v="${date}" aria-label="${fd(date)}">${i}<span class="dts">${dots.slice(0, 3).map(c => `<i style="background:${c}"></i>`).join('')}</span></button>`;
        }
        return `<div class="cols top1"><section class="blk"><div class="bh"><h3>${K.mname(S.cm)}</h3><span class="row"><button class="ib" style="width:34px;height:34px" data-a="calnav" data-v="-1" aria-label="Bulan sebelumnya">‹</button><button class="btn g s" data-a="caltoday">Hari ini</button><button class="ib" style="width:34px;height:34px" data-a="calnav" data-v="1" aria-label="Bulan berikutnya">›</button></span></div><div class="cal">${cells}</div><p class="mut sm" style="margin-top:10px">Ungu: kuliah · Merah: ujian · Kuning: tenggat tugas · Cyan: pengingat</p></section>
<section class="blk"><div class="bh"><h3>${fd(S.cd)}</h3></div>${agendaFor(S.cd)}</section></div>
<div class="blk" style="border-top:1px solid var(--line)"><div class="bh"><h3>Saran belajar</h3><span class="mut sm">Dihitung dari ujian dan tugasmu</span></div>${suggestions()}</div>`;
    }
    function planClasses() {
        const l = D().schedules.filter(s => s.kind === 'kuliah');
        const g = K.DAYS.map((n, i) => [n, l.filter(s => s.day_of_week === i).sort(byTime)]).filter(x => x[1].length);
        return `<div class="blk"><div class="bh"><h3>Jadwal kuliah mingguan</h3>${btn('add-class', svg('plus') + ' Tambah jadwal', 's')}</div>${g.length ? g.map(([n, a]) => `<div class="dayh">${n}</div>${a.map(s => `<div class="rw"><b class="num" style="width:96px">${ft(s.start_time)}${s.end_time ? '–' + ft(s.end_time) : ''}</b><div class="f">${cdot(s.course_id)}<b>${esc(s.title || cname(s.course_id))}</b>${s.room ? `<small>${esc(s.room)}</small>` : ''}</div>${acts('schedules', s.id)}</div>`).join('')}`).join('') : empty(D().courses.length ? 'Belum ada jadwal kuliah.' : 'Belum ada jadwal kuliah. Tambahkan mata kuliah terlebih dahulu di tab Mata kuliah agar jadwal terhubung.')}</div>`;
    }
    function planExams() {
        const t = K.today(), l = D().schedules.filter(s => s.kind === 'ujian').sort((a, b) => a.exam_date.localeCompare(b.exam_date));
        const up = l.filter(s => s.exam_date >= t), past = l.filter(s => s.exam_date < t).reverse();
        const row = s => { const n = dleft(s.exam_date); return `<div class="rw ${n < 0 ? 'done' : ''}"><div class="f">${cdot(s.course_id)}<b class="t">${esc(s.title || cname(s.course_id))}</b><small>${fd(s.exam_date)} · ${ft(s.start_time)}${s.end_time ? '–' + ft(s.end_time) : ''}${s.room ? ' · ' + esc(s.room) : ''}</small></div>${n >= 0 ? `<span class="tag ${n <= 3 ? 'warn' : ''}">${n === 0 ? 'Hari ini' : n + ' hari'}</span>` : ''}${acts('schedules', s.id)}</div>`; };
        return `<div class="blk"><div class="bh"><h3>Jadwal ujian</h3>${btn('add-exam', svg('plus') + ' Tambah ujian', 's')}</div>${up.length ? up.map(row).join('') : empty('Belum ada ujian mendatang.')}${past.length ? `<div class="dayh">Sudah lewat</div>${past.slice(0, 8).map(row).join('')}` : ''}</div>`;
    }
    function planRem() {
        const l = D().reminders, nowT = new Date();
        const pend = l.filter(r => !r.done).sort((a, b) => a.remind_at.localeCompare(b.remind_at)), done = l.filter(r => r.done).sort((a, b) => b.remind_at.localeCompare(a.remind_at)).slice(0, 10);
        const row = r => `<div class="rw ${r.done ? 'done' : ''}"><input type="checkbox" data-a="remdone" data-id="${r.id}" ${r.done ? 'checked' : ''} aria-label="Tandai selesai"><div class="f"><b class="t">${esc(r.title)}</b><small>${fdt(r.remind_at)}${r.task_id ? ' · dari tugas' : r.schedule_id ? ' · dari ujian' : ''}</small></div>${!r.done && new Date(r.remind_at) < nowT ? '<span class="tag bad">Lewat waktu</span>' : ''}<button class="x del" data-a="del" data-t="reminders" data-id="${r.id}" aria-label="Hapus">${svg('trash')}</button></div>`;
        const perm = 'Notification' in window ? Notification.permission : 'unsupported';
        return `<div class="blk"><div class="bh"><h3>Pengingat</h3><span class="row">${perm === 'default' ? btn('notif', svg('bell') + ' Aktifkan notifikasi', 'g s') : ''}${btn('add-rem', svg('plus') + ' Tambah', 's')}</span></div>${perm === 'denied' ? '<div class="tip warn">Notifikasi browser diblokir. Pengingat tetap muncul di dalam aplikasi saat jatuh tempo.</div>' : ''}${pend.length ? pend.map(row).join('') : empty('Tidak ada pengingat yang menunggu.')}${done.length ? `<div class="dayh">Selesai</div>${done.map(row).join('')}` : ''}</div>`;
    }
    function planCourses() {
        const d = D();
        return `<div class="blk"><div class="bh"><h3>Mata kuliah</h3>${btn('add-course', svg('plus') + ' Tambah mata kuliah', 's')}</div>${d.courses.length ? d.courses.map(c => `<div class="rw"><span class="dot" style="background:${esc(c.color)}"></span><div class="f"><b>${esc(c.name)}</b><small>${[c.code, c.lecturer, c.room].filter(Boolean).map(esc).join(' · ') || 'Belum ada detail'} · ${d.tasks.filter(x => x.course_id === c.id && x.status !== 'selesai').length} tugas aktif · ${d.notes.filter(x => x.course_id === c.id).length} catatan</small></div>${acts('courses', c.id)}</div>`).join('') : empty('Belum ada mata kuliah. Mata kuliah dipakai untuk mengelompokkan jadwal, tugas, catatan, dan dokumen.')}</div>`;
    }

    /* ======================= TUGAS ======================= */
    P.tasks = () => {
        const all = D().tasks, act = all.filter(x => x.status !== 'selesai'), over = act.filter(x => x.due_date && dleft(x.due_date) < 0).length, done = all.length - act.length;
        const avg = act.length ? Math.round(act.reduce((a, x) => a + x.progress, 0) / act.length) : 0;
        let l = all.filter(x => S.tf === 'semua' ? true : x.status === S.tf);
        const pr = { tinggi: 0, sedang: 1, rendah: 2 };
        l = [...l].sort(S.ts === 'prio' ? (a, b) => pr[a.priority] - pr[b.priority] || byDue(a, b) : S.ts === 'new' ? (a, b) => b.created_at.localeCompare(a.created_at) : (a, b) => (a.status === 'selesai') - (b.status === 'selesai') || byDue(a, b));
        return `<div class="strip"><div class="st"><span>Tugas aktif</span><b class="num">${act.length}</b></div><div class="st"><span>Terlambat</span><b class="num ${over ? 'neg' : ''}">${over}</b></div><div class="st"><span>Selesai</span><b class="num">${done}</b></div><div class="st"><span>Rata-rata progres aktif</span><b class="num">${avg}%</b></div></div>
<div class="blk"><div class="bh"><div class="row" style="flex-wrap:wrap"><div class="seg" role="tablist">${[['semua', 'Semua'], ['belum', 'Belum'], ['dikerjakan', 'Dikerjakan'], ['selesai', 'Selesai']].map(([k, n]) => `<button role="tab" class="${S.tf === k ? 'on' : ''}" data-a="tfilter" data-v="${k}">${n}</button>`).join('')}</div><select id="ts" data-ch="tsort" style="width:auto" aria-label="Urutkan">${[['due', 'Urut tenggat'], ['prio', 'Urut prioritas'], ['new', 'Terbaru']].map(([k, n]) => `<option value="${k}" ${S.ts === k ? 'selected' : ''}>${n}</option>`).join('')}</select></div>${btn('add-task', svg('plus') + ' Tambah tugas', 's')}</div>
${l.length ? l.map(x => `<div class="rw ${x.status === 'selesai' ? 'done' : ''}"><input type="checkbox" data-a="taskdone" data-id="${x.id}" ${x.status === 'selesai' ? 'checked' : ''} aria-label="Selesai"><div class="f"><b class="t">${esc(x.title)}</b><small>${cdot(x.course_id)}${esc(cname(x.course_id) || 'Tanpa mata kuliah')} · ${x.due_date ? fd(x.due_date) : 'Tanpa tenggat'}</small>${x.status !== 'selesai' ? `<div class="row" style="margin-top:4px"><input type="range" min="0" max="100" step="5" value="${x.progress}" data-ch="prog" data-id="${x.id}" aria-label="Progres ${esc(x.title)}" style="max-width:180px"><span class="mut sm num">${x.progress}%</span></div>` : ''}</div>${dueTag(x)}<span class="tag ${x.priority}">${x.priority}</span><select data-ch="tstatus" data-id="${x.id}" style="width:auto" aria-label="Status">${STAT.map(([k, n]) => `<option value="${k}" ${x.status === k ? 'selected' : ''}>${n}</option>`).join('')}</select>${acts('tasks', x.id)}</div>`).join('') : empty(all.length ? 'Tidak ada tugas pada filter ini.' : 'Belum ada tugas.', all.length ? '' : `<br>${btn('add-task', 'Tambah tugas pertama', 's')}`)}</div>`;
    };

    /* ======================= KEUANGAN ======================= */
    P.finance = () => {
        const d = D(), s = sumsFor(S.fm), bud = budgetFor(S.fm), over = bud && s.o > bud, pc = bud ? Math.min(100, s.o / bud * 100) : 0;
        const months = [...new Set([K.mkey(now()), S.fm, ...d.transactions.map(t => t.occurred_on.slice(0, 7)), ...d.budgets.map(b => b.month.slice(0, 7))])].sort().reverse();
        const list = [...s.list].sort((a, b) => b.occurred_on.localeCompare(a.occurred_on) || b.created_at.localeCompare(a.created_at)), cats = {};
        list.filter(t => t.type === 'pengeluaran').forEach(t => cats[t.category] = (cats[t.category] || 0) + Number(t.amount));
        return `<div class="blk" style="padding-bottom:16px"><div class="bh" style="margin:0"><div class="row"><label for="fm" style="margin:0">Periode</label><select id="fm" data-ch="fmonth" style="width:auto">${months.map(m => `<option value="${m}" ${m === S.fm ? 'selected' : ''}>${K.mname(m)}</option>`).join('')}</select></div><span class="row">${btn('csv', svg('download') + ' Ekspor CSV', 'g s')}${btn('add-tx', svg('plus') + ' Catat transaksi', 's')}</span></div></div>
<div class="strip"><div class="st"><span>Pemasukan</span><b class="pos num">${rp(s.i)}</b></div><div class="st"><span>Pengeluaran</span><b class="neg num">${rp(s.o)}</b></div><div class="st"><span>Selisih</span><b class="num">${rp(s.b)}</b></div><div class="st"><span>Anggaran</span><b class="num">${bud ? rp(bud) : 'Belum diatur'}</b></div></div>
<div class="blk"><div class="bh"><h3>Anggaran ${K.mname(S.fm)}</h3>${bud ? `<span class="${over ? 'neg' : 'mut'} sm">${over ? 'Melebihi ' + rp(s.o - bud) : 'Sisa ' + rp(bud - s.o)}</span>` : ''}</div>${bud ? `<div class="bar ${over ? 'over' : ''}"><i style="width:${pc}%"></i></div><p class="mut sm">${pc.toFixed(0)}% terpakai</p>` : '<p class="mut sm">Tentukan batas pengeluaran bulan ini untuk memantau keuanganmu.</p>'}
<div class="fr"><input id="fb" type="number" min="0" step="1000" placeholder="Anggaran bulan ini (Rp)" value="${bud || ''}" aria-label="Anggaran"><button class="btn fix" data-a="setBudget">${bud ? 'Perbarui' : 'Simpan anggaran'}</button></div></div>
<div class="cols top1"><section class="blk"><div class="bh"><h3>Riwayat ${K.mname(S.fm)}</h3><span class="mut sm">${list.length} transaksi</span></div>${list.length ? list.map(t => `<div class="rw"><div class="f"><b>${esc(t.description || t.category)}</b><small>${esc(t.category)} · ${fd(t.occurred_on)}</small></div><span class="${t.type === 'pemasukan' ? 'pos' : 'neg'} num">${t.type === 'pemasukan' ? '+' : '−'}${rp(t.amount)}</span>${acts('transactions', t.id)}</div>`).join('') : empty('Belum ada transaksi pada periode ini.', `<br>${btn('add-tx', 'Catat transaksi pertama', 's')}`)}</section>
<section class="blk"><div class="bh"><h3>Pengeluaran per kategori</h3></div>${Object.keys(cats).length ? Object.entries(cats).sort((a, b) => b[1] - a[1]).map(([k, v]) => `<div style="margin-bottom:14px"><div class="row sp sm"><span>${esc(k)}</span><b class="num">${rp(v)} · ${(v / s.o * 100).toFixed(0)}%</b></div><div class="bar"><i style="width:${v / s.o * 100}%"></i></div></div>`).join('') : empty('Rincian muncul setelah ada pengeluaran.')}</section></div>`;
    };

    /* ======================= DOKUMEN ======================= */
    const KIND_L = { makalah: 'Makalah', laporan: 'Laporan', proposal: 'Proposal', esai: 'Esai', presentasi: 'Presentasi', pdf: 'PDF', lainnya: 'Lainnya' };
    const size = b => b > 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB';
    P.documents = () => {
        const doc = S.docId && D().documents.find(x => x.id === S.docId);
        if (doc) return doc.storage_path ? docFile(doc) : docEdit(doc);
        const q = S.dq.toLowerCase(), l = D().documents.filter(x => (!S.dk || x.kind === S.dk) && (!q || x.title.toLowerCase().includes(q) || (x.file_name || '').toLowerCase().includes(q))).sort((a, b) => b.updated_at.localeCompare(a.updated_at));
        return `<div class="blk" style="border-top:1px solid var(--line)"><div class="bh"><h3>Buat dokumen baru</h3></div><div class="chips" style="margin-top:0">${['makalah', 'laporan', 'proposal', 'esai', 'presentasi', 'lainnya'].map(k => `<button data-a="newdoc" data-v="${k}">${KIND_L[k]}</button>`).join('')}</div>
<div class="drop" id="drop"><div>${svg('upload')} Seret file ke sini atau</div><div class="fr" style="justify-content:center"><input type="file" id="upl" accept=".pdf,.txt,.md,.doc,.docx,.pptx,.png,.jpg,.jpeg" aria-label="Pilih file" style="max-width:340px"></div><div class="sm mut" style="margin-top:6px">PDF, DOC/DOCX, PPTX, TXT, MD, gambar · maks. 10 MB. Isi PDF/teks dibaca otomatis agar bisa dirangkum dan ditanyakan ke Asisten.</div></div></div>
<div class="blk"><div class="bh"><h3>Dokumenmu</h3><span class="row"><input id="dq" data-ch="dsearch" placeholder="Cari dokumen…" value="${esc(S.dq)}" style="width:190px" aria-label="Cari"><select data-ch="dkind" style="width:auto" aria-label="Jenis">${[['', 'Semua jenis'], ...Object.entries(KIND_L)].map(([k, n]) => `<option value="${k}" ${S.dk === k ? 'selected' : ''}>${n}</option>`).join('')}</select></span></div>
${l.length ? l.map(x => `<div class="rw tap lq" data-a="opendoc" data-id="${x.id}" tabindex="0" role="button"><span class="fi">${svg(x.storage_path ? 'pdf' : 'documents')}</span><div class="f"><b>${esc(x.title)}</b><small>${KIND_L[x.kind]}${x.course_id ? ' · ' + esc(cname(x.course_id)) : ''}${x.file_size ? ' · ' + size(x.file_size) : ''} · ${fd(x.updated_at.slice(0, 10))}${x.summary ? ' · ada ringkasan' : ''}</small></div><button class="x del" data-a="del" data-t="documents" data-id="${x.id}" aria-label="Hapus">${svg('trash')}</button></div>`).join('') : empty(D().documents.length ? 'Tidak ada dokumen yang cocok.' : 'Belum ada dokumen. Buat dokumen baru atau unggah file di atas.')}</div>`;
    };
    function docEdit(x) {
        const b = S.docBody || { content: '' };
        return `<div class="blk" style="border-top:1px solid var(--line)"><div class="bh"><button class="lnk" data-a="closedoc">← Semua dokumen</button><span class="row"><span class="mut sm" id="dstat">${b.content.trim() ? b.content.trim().split(/\s+/).length : 0} kata</span></span></div>
<div class="grid2"><div class="wide"><label for="d-title" style="margin-top:0">Judul</label><input id="d-title" value="${esc(x.title)}" maxlength="200"></div><div><label for="d-kind">Jenis</label><select id="d-kind">${Object.entries(KIND_L).filter(([k]) => k !== 'pdf').map(([k, n]) => `<option value="${k}" ${x.kind === k ? 'selected' : ''}>${n}</option>`).join('')}</select></div><div><label for="d-course">Mata kuliah</label><select id="d-course">${cOpts().map(([k, n]) => `<option value="${esc(k)}" ${k === (x.course_id || '') ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></div></div>
<label for="d-content">Isi dokumen (Markdown)</label><textarea id="d-content" class="editor" maxlength="200000">${esc(b.content)}</textarea>
<div class="fr">${btn('docsave', svg('plus').replace(/.*/, '') + 'Simpan')}${btn('ai-polish', 'Rapikan dengan AI', 'g')}${btn('ai-outline', 'Buat kerangka dari judul', 'g')}${btn('ai-sum', 'Ringkas', 'g')}${btn('docexport', svg('download') + ' Unduh .md', 'g')}</div></div>`;
    }
    function docFile(x) {
        const b = S.docBody || {};
        return `<div class="blk" style="border-top:1px solid var(--line)"><div class="bh"><button class="lnk" data-a="closedoc">← Semua dokumen</button></div>
<div class="row" style="margin-bottom:10px"><span class="fi">${svg('pdf')}</span><div><h3>${esc(x.title)}</h3><span class="mut sm">${esc(x.file_name || '')} · ${x.file_size ? size(x.file_size) : ''} · ${fd(x.created_at.slice(0, 10))}</span></div></div>
<div class="fr">${btn('filedl', svg('download') + ' Unduh file')}${btn('ai-sum', 'Ringkas dengan AI', 'g')}${btn('askdoc', 'Tanya Asisten tentang dokumen ini', 'g')}${btn('rename', svg('edit') + ' Ubah judul / mata kuliah', 'g')}</div>
<p class="mut sm" style="margin-top:8px">${b.extracted_text ? `Isi terbaca: ${b.extracted_text.length.toLocaleString('id-ID')} karakter.` : 'Isi file ini tidak dapat dibaca otomatis (hanya PDF dan teks yang didukung), sehingga tidak bisa dirangkum.'}</p></div>
${b.summary ? `<div class="blk"><div class="bh"><h3>Ringkasan</h3><span class="row"><button class="lnk" data-a="sumnote">Simpan ke catatan</button><button class="lnk" data-a="copysum">Salin</button></span></div><div class="out">${K.esc(b.summary)}</div></div>` : ''}`;
    }

    /* ======================= CATATAN ======================= */
    P.notes = () => {
        const q = S.nq.toLowerCase(), l = D().notes.filter(n => (!S.nc || (S.nc === '-' ? !n.course_id : n.course_id === S.nc)) && (!S.nk || n.kind === S.nk) && (!q || n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q))).sort((a, b) => (b.pinned - a.pinned) || b.updated_at.localeCompare(a.updated_at));
        return `<div class="blk" style="border-top:1px solid var(--line)"><div class="bh"><span class="row" style="flex-wrap:wrap"><input id="nq" data-ch="nsearch" placeholder="Cari catatan…" value="${esc(S.nq)}" style="width:200px" aria-label="Cari"><select data-ch="ncourse" style="width:auto" aria-label="Mata kuliah">${[['', 'Semua mata kuliah'], ...D().courses.map(c => [c.id, c.name]), ['-', 'Tanpa mata kuliah']].map(([k, n]) => `<option value="${esc(k)}" ${S.nc === k ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select><select data-ch="nkind" style="width:auto" aria-label="Jenis">${[['', 'Semua jenis'], ['catatan', 'Catatan'], ['rangkuman', 'Rangkuman']].map(([k, n]) => `<option value="${k}" ${S.nk === k ? 'selected' : ''}>${n}</option>`).join('')}</select></span>${btn('add-note', svg('plus') + ' Catatan baru', 's')}</div>
${l.length ? l.map(n => `<div class="rw tap lq" data-a="edit" data-t="notes" data-id="${n.id}" tabindex="0" role="button"><div class="f"><b>${n.pinned ? svg('pin') + ' ' : ''}${esc(n.title)}</b><small>${cdot(n.course_id)}${esc(cname(n.course_id) || 'Tanpa mata kuliah')} · ${n.kind === 'rangkuman' ? 'Rangkuman' : 'Catatan'} · ${fd(n.updated_at.slice(0, 10))}</small><small>${esc(n.content.replace(/\s+/g, ' ').slice(0, 140))}${n.content.length > 140 ? '…' : ''}</small></div><button class="x del" data-a="del" data-t="notes" data-id="${n.id}" aria-label="Hapus">${svg('trash')}</button></div>`).join('') : empty(D().notes.length ? 'Tidak ada catatan yang cocok.' : 'Belum ada catatan. Simpan catatan kuliah, atau simpan jawaban Asisten dan ringkasan dokumen ke sini.')}</div>`;
    };

    /* ======================= PROFIL ======================= */
    P.profile = () => {
        const p = K.profile || {}, perm = 'Notification' in window ? Notification.permission : 'unsupported';
        return `<div class="cols top1"><section class="blk"><div class="row" style="margin-bottom:6px"><span class="av" style="width:52px;height:52px;font-size:18px">${esc(K.initials(p.full_name || K.user.email))}</span><div><h3>${esc(p.full_name || 'Pengguna')}</h3><span class="mut sm">${esc(K.user.email)}</span></div></div>
<form id="pform" novalidate>${K.formHTML(K.F.profile, p)}</form><div class="fr">${btn('saveProfile', 'Simpan perubahan')}</div></section>
<section class="blk"><h3 style="margin-bottom:6px">Tampilan & notifikasi</h3>
<div class="rw"><div class="f"><b>Notifikasi pengingat</b><small>${perm === 'granted' ? 'Aktif' : perm === 'denied' ? 'Diblokir di browser' : perm === 'unsupported' ? 'Tidak didukung browser ini' : 'Belum diaktifkan'}</small></div>${perm === 'default' ? btn('notif', 'Aktifkan', 'g s') : ''}</div>
<h3 style="margin:26px 0 4px">Keamanan</h3><div class="fr"><input id="np" type="password" minlength="6" autocomplete="new-password" placeholder="Kata sandi baru (min. 6 karakter)" aria-label="Kata sandi baru">${btn('setPass', 'Ubah', 'g')}</div>
<h3 style="margin:26px 0 4px">Diagnosa database</h3><p class="mut sm">Jalankan bila muncul pesan “Akses ditolak” atau data tidak tersimpan. Hasilnya bisa disalin dan dikirim untuk bantuan.</p><div class="fr">${btn('diag', 'Jalankan diagnosa', 'g')}${btn('copysql', 'Salin SQL setup lengkap', 'g')}${btn('resetcfg', 'Atur ulang koneksi', 'g')}</div>
<div class="fr" style="margin-top:24px">${btn('logout', svg('out') + ' Keluar dari akun', 'g')}</div></section></div>`;
    };
    K.initials = n => String(n).split(/[\s@]+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase() || 'U';
})();


/* ======================= 4. ROUTER, AKSI, UNGGAH, PENGINGAT ======================= */
/* Router, autentikasi, aksi (CRUD), AI, unggah dokumen, pengingat, efek sentuh. */
(function () {
    'use strict';
    const { $, $$, esc, svg } = K, S = K.S, D = () => K.data, P = K.P;
    const NAV = [['dashboard', 'Dashboard'], ['assistant', 'Asisten Belajar'], ['planner', 'Planner'], ['tasks', 'Tugas'], ['finance', 'Keuangan'], ['documents', 'Dokumen'], ['notes', 'Catatan']];
    const TITLES = { dashboard: ['', ''], assistant: ['Asisten Belajar', 'Pahami materi, tanya jawab, dan rangkum dokumen'], planner: ['Study Planner', 'Jadwal kuliah, ujian, deadline, dan pengingat'], tasks: ['Task Manager', 'Prioritas, progres, dan status pengerjaan'], finance: ['Keuangan Mahasiswa', 'Pemasukan, pengeluaran, dan anggaran bulanan'], documents: ['Dokumen Akademik', 'Susun, rapikan, dan kelola dokumen'], notes: ['Catatan Akademik', 'Catatan dan rangkuman per mata kuliah'], profile: ['Profil', 'Akun dan preferensi'] };
    const TABLES = ['courses', 'schedules', 'tasks', 'reminders', 'notes', 'transactions', 'budgets', 'documents', 'ai_conversations'];
    let page = 'dashboard', anim = true, lastPage = null, timer = 0, dirty = false;
    const docCache = {};
    const resetData = () => { TABLES.forEach(t => K.data[t] = []); };
    resetData();
    const show = v => ['setup', 'landing', 'auth', 'app'].forEach(x => $('#v-' + x).classList.toggle('hide', x !== v));

    /* ---------- Autentikasi (UI) ---------- */
    function setMode(m) {
        S.mode = m; const r = m === 'register';
        $('#t-login').classList.toggle('on', !r); $('#t-register').classList.toggle('on', r);
        $('#f-name').classList.toggle('hide', !r); $('#a-title').textContent = r ? 'Buat akun baru' : 'Selamat datang kembali';
        $('#a-sub').textContent = r ? 'Daftar untuk mulai mengatur kuliahmu.' : 'Masuk untuk melanjutkan.';
        $('#a-go').textContent = r ? 'Buat akun' : 'Masuk'; $('#a-pass').autocomplete = r ? 'new-password' : 'current-password';
        $('#a-forgot').classList.toggle('hide', r); $('#a-err').textContent = '';
    }
    const aerr = m => { $('#a-err').textContent = m; };

    async function enter(user) {
        K.user = user; K.loading = true; S.docId = null; S.docBody = null;
        if (location.hash === '#masuk' || location.hash === '#daftar' || location.hash === '' || location.hash === '#auth') history.replaceState(null, '', '#dashboard');
        route();
        K.loadError = ''; try { await Promise.all([K.db.load(), K.db.loadProfile()]); } catch (e) { K.loadError = K.mapErr(e).message; K.fail(e); }
        K.loading = false; route(); startReminders();
    }
    function cleanup() {
        clearInterval(timer); K.user = null; K.profile = null; resetData(); K.loading = false;
        Object.assign(S, { conv: '', msgs: [], attach: '', docId: null, docBody: null, busy: false, draft: '' }); lastPage = null;
        history.replaceState(null, '', location.pathname); route();
    }

    /* ---------- Router & render ---------- */
    function route() {
        const h = location.hash.replace(/^#\/?/, '');
        if (!K.user) {
            if (h === 'masuk' || h === 'daftar') { show('auth'); setMode(h === 'daftar' ? 'register' : 'login'); } else show('landing');
            return;
        }
        page = P[h] ? h : 'dashboard'; render();
    }
    function buildSide() {
        const sd = $('#side');
        if (!sd.dataset.b) { sd.dataset.b = 1; sd.innerHTML = `<span class="pill" id="pill"></span><div class="brand"><i>${svg('cap')}</i>KAMPUSAI</div>` + NAV.map(([k, l]) => `<a href="#${k}" data-k="${k}">${svg(k)}<span>${l}</span></a>`).join(''); }
        $$('a', sd).forEach(a => { const on = a.dataset.k === page; a.classList.toggle('on', on); on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); });
    }
    function render() {
        show('app'); buildSide();
        const p = K.profile || {}, name = p.full_name || (K.user.email || '').split('@')[0], first = name.split(/\s+/)[0];
        $('#ptitle').textContent = page === 'dashboard' ? `Selamat ${K.greet()}, ${first}` : TITLES[page][0];
        $('#psub').textContent = page === 'dashboard' ? new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : TITLES[page][1];
        { const ph = $('.ph'); if (ph) ph.classList.toggle('long', $('#ptitle').textContent.length > 14); }
        document.title = (page === 'dashboard' ? 'Dashboard' : TITLES[page][0]) + ' – KAMPUSAI';
        const open = $('#dd') && !$('#dd').classList.contains('hide');
        $('#acct').innerHTML = `<button class="acc" data-a="menu" aria-haspopup="true" aria-expanded="${open}"><span class="av">${esc(K.initials(name))}</span><span class="an">${esc(first)}</span>${svg('chev')}</button><div class="dd ${open ? '' : 'hide'}" id="dd" role="menu"><div class="dh"><b>${esc(name)}</b><span>${esc(K.user.email || '')}</span></div><a href="#profile" role="menuitem">${svg('profile')}Profil saya</a><button class="mi red" data-a="logout" role="menuitem">${svg('out')}Keluar</button></div>`;
        const el = $('#page');
        if (K.loading) { el.innerHTML = '<div class="blk" style="border-top:1px solid var(--line)"><div class="skel" style="width:40%"></div><div class="skel"></div><div class="skel" style="width:80%"></div><div class="skel" style="width:60%"></div></div>'; placePill(!lastPage); return; }
        el.innerHTML = P[page]();
        if (lastPage !== page) { anim = true; lastPage = page; scrollTo(0, 0); const ph = $('.ph'); if (ph) { ph.classList.remove('stg'); void ph.offsetWidth; ph.classList.add('stg'); } }
        if (anim) {
            const items = [...el.children].flatMap(c => c.classList.contains('cols') ? [...c.children] : [c]);
            items.slice(0, 24).forEach((c, i) => { c.classList.add('stg'); c.style.setProperty('--i', i); });
            anim = false;
        }
        afterRender(); placePill(!S.pillInit); S.pillInit = true;
    }
    function afterRender() {
        const m = $('#msgs'); if (m) m.scrollTop = m.scrollHeight;
        const ci = $('#ci'); if (ci && S.draft) { ci.value = S.draft; grow(ci); } S.draft = '';
        const dz = $('#drop');
        if (dz) { ['dragenter', 'dragover'].forEach(ev => dz.addEventListener(ev, e => { e.preventDefault(); dz.classList.add('over'); }));['dragleave', 'drop'].forEach(ev => dz.addEventListener(ev, e => { e.preventDefault(); dz.classList.remove('over'); })); dz.addEventListener('drop', e => { const f = e.dataTransfer.files[0]; if (f) guard(() => uploadFile(f))(); }); }
        $$('#page [name="type"]').forEach(() => { });
    }
    function rerender(keep) {
        const ae = document.activeElement, id = ae && ae.id, pos = ae && ae.selectionStart;
        const ci = $('#ci'); if (ci) S.draft = ci.value;
        render();
        if (keep && id) { const n = document.getElementById(id); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (_) { } } }
    }
    function placePill(instant) {
        const a = $('#side a.on'), p = $('#pill'); if (!a || !p || !a.offsetWidth) return;
        if (instant) p.style.transition = 'none';
        p.style.width = a.offsetWidth + 'px'; p.style.height = a.offsetHeight + 'px';
        p.style.setProperty('--px', a.offsetLeft + 'px'); p.style.setProperty('--py', a.offsetTop + 'px');
        if (instant) { void p.offsetWidth; p.style.transition = ''; }
    }
    addEventListener('resize', () => placePill(true));
    addEventListener('hashchange', () => { if (K.user && dirty && !location.hash.startsWith('#documents')) dirty = false; route(); });
    const grow = t => { t.style.height = 'auto'; t.style.height = Math.min(140, t.scrollHeight) + 'px'; };

    /* ---------- Pembungkus aksi ---------- */
    const guard = fn => async (...a) => { try { return await fn(...a); } catch (e) { K.fail(e); } };
    const nowIso = () => new Date().toISOString();
    const isoAt = (date, hh, mm, plusDays) => { const [y, m, d] = date.split('-').map(Number); return new Date(y, m - 1, d + plusDays, hh, mm).toISOString(); };
    const copy = t => navigator.clipboard ? navigator.clipboard.writeText(t).then(() => K.toast('Disalin'), () => K.toast('Gagal menyalin', 'err')) : K.toast('Browser tidak mendukung salin', 'err');
    const download = (name, text, type = 'text/plain') => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: type + ';charset=utf-8' })); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); };
    const row = (t, id) => D()[t].find(x => x.id === id);
    const catSwap = () => { const t = $('#f_type'), c = $('#f_category'); if (!t || !c) return; t.addEventListener('change', () => { c.innerHTML = K.CATS[t.value].map(x => `<option>${esc(x)}</option>`).join(''); }); };

    /* ---------- Logika tugas ---------- */
    function normTask(v) {
        if (v.status === 'selesai') v.progress = 100;
        else if (v.progress === 100) v.status = 'selesai';
        else if (v.status === 'belum' && v.progress > 0) v.status = 'dikerjakan';
        return v;
    }
    async function addReminder(title, at, extra) { if (new Date(at) <= new Date()) return false; await K.db.add('reminders', { title, remind_at: at, done: false, ...extra }); return true; }

    /* ---------- Aksi ---------- */
    const A = {
        menu() { const d = $('#dd'); d.classList.toggle('hide'); $('.acc').setAttribute('aria-expanded', !d.classList.contains('hide')); },
        theme() { K.setTheme(K.isDark() ? 'light' : 'dark'); if (K.user && page === 'profile') rerender(); },
        mclose() { K.modalClose(); },
        mode(el) { setMode(el.dataset.mode); history.replaceState(null, '', '#' + (el.dataset.mode === 'register' ? 'daftar' : 'masuk')); },
        async submit() {
            const name = $('#a-name').value.trim(), email = $('#a-email').value.trim().toLowerCase(), pw = $('#a-pass').value, reg = S.mode === 'register';
            if (!/^\S+@\S+\.\S+$/.test(email)) return aerr('Masukkan alamat email yang valid.');
            if (reg && name.length < 2) return aerr('Masukkan nama lengkap.');
            if (!pw) return aerr('Masukkan kata sandi.');
            if (reg && pw.length < 6) return aerr('Kata sandi minimal 6 karakter.');
            aerr(''); const b = $('#a-go'); b.disabled = true; K.busy(1);
            try {
                if (reg) { const r = await K.auth.signUp(name, email, pw); if (!r.session) { setMode('login'); $('#a-err').style.color = 'var(--ok)'; aerr('Akun dibuat. Cek email untuk konfirmasi, lalu masuk.'); setTimeout(() => $('#a-err').style.color = '', 6000); return; } await enter(r.session.user); }
                else { const r = await K.auth.signIn(email, pw); $('#a-pass').value = ''; await enter(r.user); }
            } catch (e) { aerr(e.message); } finally { b.disabled = false; K.busy(-1); }
        },
        async forgot() {
            const email = $('#a-email').value.trim().toLowerCase(); if (!/^\S+@\S+\.\S+$/.test(email)) return aerr('Isi email di atas, lalu klik “Lupa kata sandi?”.');
            try { await K.auth.forgot(email); $('#a-err').style.color = 'var(--ok)'; aerr('Tautan pemulihan dikirim ke email (jika terdaftar).'); setTimeout(() => $('#a-err').style.color = '', 6000); } catch (e) { aerr(e.message); }
        },
        async logout() { try { await K.auth.signOut(); } catch (e) { console.error(e); } cleanup(); },
        async diag() {
            const key = (K.cfg && K.cfg.anonKey) || '', L = [];
            L.push('Kunci API   : ' + (key.startsWith('eyJ') ? 'anon (eyJ...) - sesuai' : key.startsWith('sb_publishable') ? 'publishable (sb_publishable...)' : 'tidak dikenali'));
            L.push('Proyek      : ' + String((K.cfg && K.cfg.url) || '').replace(/^https?:\/\//, ''));
            L.push('Akun login  : ' + (K.user && K.user.email));
            const ss = await K.auth.session(); L.push('Sesi        : ' + (ss ? 'aktif' : 'TIDAK ADA - silakan keluar lalu masuk lagi'));
            L.push('');
            const bad = [];
            for (const t of ['profiles', 'courses', 'schedules', 'tasks', 'reminders', 'notes', 'transactions', 'budgets', 'documents', 'ai_conversations', 'ai_messages']) {
                const r = await K.sb.from(t).select('*').limit(1);
                L.push(('Baca ' + t).padEnd(24) + (r.error ? 'GAGAL  ' + (r.error.code || '') + ' ' + r.error.message : 'OK')); if (r.error) bad.push(t);
            }
            const w = await K.sb.from('courses').insert({ user_id: K.user.id, name: '_tes_diagnosa' }).select('id').single();
            if (w.error) { L.push('Tulis courses'.padEnd(24) + 'GAGAL  ' + (w.error.code || '') + ' ' + w.error.message); bad.push('tulis'); }
            else { L.push('Tulis courses'.padEnd(24) + 'OK'); await K.sb.from('courses').delete().eq('id', w.data.id); }
            L.push('');
            L.push(bad.length ? 'KESIMPULAN: ada ' + bad.length + ' pemeriksaan gagal. Klik "Salin SQL perbaikan" di bawah, tempel di Supabase (SQL Editor), klik Run, lalu ulangi diagnosa.' : 'KESIMPULAN: semua pemeriksaan database OK.');
            aiPreview('Hasil diagnosa database', L.join('\n'), [{ label: 'Salin SQL perbaikan', cls: 'g', onClick: () => { copy(K.SETUP_SQL); } }]);
        },
        async savecfg() {
            const err = m => { $('#s-err').textContent = m; };
            const url = $('#s-url').value.trim().replace(/\/+$/, '').replace(/\/(rest|auth|storage)\/v1.*$/, ''), key = $('#s-key').value.trim().replace(/^["']|["']$/g, '');
            if (!/^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(url)) return err('Project URL harus berbentuk https://kodeproyek.supabase.co');
            if (/^sb_secret_/.test(key)) return err('Itu kunci SECRET (rahasia). Jangan dipakai di browser. Pakai kunci anon (eyJ...) atau publishable.');
            if (key.startsWith('eyJ')) {
                try { const role = JSON.parse(atob(key.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).role; if (role === 'service_role') return err('Itu kunci service_role (rahasia). Pakai kunci anon, bukan service_role.'); } catch (_) { return err('Format kunci tidak valid. Salin ulang kunci anon secara utuh.'); }
            } else if (!/^sb_publishable_/.test(key)) return err('Kunci tidak dikenali. Gunakan kunci anon (berawalan eyJ) atau publishable (sb_publishable_).');
            err(''); K.busy(1);
            try { const r = await fetch(url + '/auth/v1/settings', { headers: { apikey: key } }); if (!r.ok) return err('Supabase menolak kunci atau URL ini (kode ' + r.status + '). Periksa lagi salinannya.'); }
            catch (_) { return err('Tidak bisa terhubung ke Supabase. Periksa URL dan koneksi internet.'); } finally { K.busy(-1); }
            try { localStorage.setItem('kampusai-config', JSON.stringify({ url, anonKey: key })); } catch (_) { return err('Browser menolak menyimpan pengaturan (mode privat?).'); }
            location.reload();
        },
        resetcfg() { try { localStorage.removeItem('kampusai-config'); } catch (_) { } K.toast('Koneksi direset. Memuat ulang…'); setTimeout(() => location.reload(), 600); },
        copysql() { copy(K.SETUP_SQL); K.toast('SQL disalin. Tempel di Supabase > SQL Editor, lalu klik Run.'); },
        async notif() { try { await Notification.requestPermission(); } catch (_) { } rerender(); },
        'goto-rem'() { S.pt = 'pengingat'; },

        /* planner */
        ptab(el) { S.pt = el.dataset.v; rerender(); },
        pickday(el) { S.cd = el.dataset.v; rerender(); },
        calnav(el) { const [y, m] = S.cm.split('-').map(Number), d = new Date(y, m - 1 + Number(el.dataset.v), 1); S.cm = K.mkey(d); rerender(); },
        caltoday() { S.cm = K.mkey(new Date()); S.cd = K.today(); rerender(); },
        'add-course'() { K.form({ title: 'Mata kuliah baru', fields: K.F.course, onSave: async v => { await K.db.add('courses', v); rerender(); K.toast('Mata kuliah ditambahkan'); } }); },
        'add-class'() { K.form({ title: 'Jadwal kuliah', fields: K.F.klass(), onSave: async v => { v.day_of_week = +v.day_of_week; await saveSchedule(null, { ...v, kind: 'kuliah' }); } }); },
        'add-exam'() { K.form({ title: 'Jadwal ujian', fields: K.F.exam(true), onSave: async v => { const rem = v.remind; delete v.remind; const s = await saveSchedule(null, { ...v, kind: 'ujian' }); if (s && rem) { const ok = await addReminder('Ujian: ' + (s.title || (K.data.courses.find(c => c.id === s.course_id) || {}).name || 'ujian'), isoAt(s.exam_date, 8, 0, -1), { schedule_id: s.id }); if (!ok) K.toast('Ujian tersimpan. Pengingat H-1 dilewati karena waktunya sudah lewat.'); rerender(); } } }); },
        'add-rem'() { K.form({ title: 'Pengingat baru', fields: K.F.reminder, vals: { remind_at: K.toLocalInput(new Date(Date.now() + 36e5)) }, onSave: async v => { await K.db.add('reminders', { title: v.title, remind_at: new Date(v.remind_at).toISOString(), done: false }); rerender(); K.toast('Pengingat ditambahkan'); } }); },
        async remdone(el) { await K.db.upd('reminders', el.dataset.id, { done: el.checked }); rerender(); },

        /* tugas */
        'add-task'() { K.form({ title: 'Tugas baru', fields: K.withCourses(K.F.task(false)), onSave: async v => { const rem = v.remind; delete v.remind; const t = await K.db.add('tasks', { ...v, status: 'belum', progress: 0 }); if (rem) { if (!t.due_date) K.toast('Pengingat tidak dibuat: tenggat belum diisi.'); else if (!(await addReminder('Tenggat: ' + t.title, isoAt(t.due_date, 8, 0, -1), { task_id: t.id }))) K.toast('Pengingat H-1 dilewati karena waktunya sudah lewat.'); } rerender(); K.toast('Tugas ditambahkan'); } }); },
        tfilter(el) { S.tf = el.dataset.v; rerender(); },
        async taskdone(el) { const t = row('tasks', el.dataset.id); await K.db.upd('tasks', t.id, el.checked ? { status: 'selesai', progress: 100 } : { status: 'dikerjakan', progress: 50 }); rerender(); },

        /* edit & hapus generik */
        edit(el) {
            const t = el.dataset.t, r = row(t, el.dataset.id); if (!r) return;
            if (t === 'courses') return K.form({ title: 'Ubah mata kuliah', fields: K.F.course, vals: r, onSave: async v => { await K.db.upd(t, r.id, v); rerender(); K.toast('Tersimpan'); } });
            if (t === 'schedules') { const ex = r.kind === 'ujian'; return K.form({ title: ex ? 'Ubah ujian' : 'Ubah jadwal kuliah', fields: ex ? K.F.exam(false) : K.F.klass(), vals: { ...r, start_time: K.ft(r.start_time), end_time: K.ft(r.end_time) }, onSave: async v => { if (!ex) v.day_of_week = +v.day_of_week; await saveSchedule(r, { ...v, kind: r.kind }); } }); }
            if (t === 'tasks') return K.form({ title: 'Ubah tugas', fields: K.withCourses(K.F.task(true)), vals: r, onSave: async v => { await K.db.upd(t, r.id, normTask(v)); rerender(); K.toast('Tersimpan'); } });
            if (t === 'notes') return noteForm(r);
            if (t === 'transactions') return K.form({ title: 'Ubah transaksi', fields: K.F.tx(r.type), vals: r, onSave: async v => { await K.db.upd(t, r.id, v); rerender(); K.toast('Tersimpan'); } }), catSwap();
        },
        async del(el) {
            const t = el.dataset.t, r = row(t, el.dataset.id); if (!r) return;
            const msg = { courses: 'Hapus mata kuliah ini? Jadwalnya ikut terhapus; tugas, catatan, dan dokumen tetap ada tanpa mata kuliah.', documents: 'Hapus dokumen ini beserta file-nya?', tasks: 'Hapus tugas ini beserta pengingatnya?' }[t] || 'Hapus data ini?';
            if (!(await K.confirm(msg))) return;
            if (t === 'documents' && r.storage_path) { const { error } = await K.sb.storage.from('documents').remove([r.storage_path]); if (error) console.warn(error); }
            await K.db.del(t, r.id); if (t === 'documents' && S.docId === r.id) { S.docId = null; S.docBody = null; } rerender(); K.toast('Dihapus');
        },

        /* keuangan */
        async setBudget() { const v = Math.round(Number($('#fb').value)); if (!Number.isFinite(v) || v < 0) return K.toast('Masukkan nominal anggaran yang valid', 'err'); await K.db.budget(S.fm + '-01', v); rerender(); K.toast('Anggaran disimpan'); },
        'add-tx'() { K.form({ title: 'Catat transaksi', fields: K.F.tx('pengeluaran'), vals: { occurred_on: S.fm === K.mkey(new Date()) ? K.today() : S.fm + '-01' }, onSave: async v => { v.amount = Math.round(v.amount); await K.db.add('transactions', v); S.fm = v.occurred_on.slice(0, 7); rerender(); K.toast('Transaksi disimpan'); } }); catSwap(); },
        csv() {
            const s = K.sumsFor(S.fm); if (!s.list.length) return K.toast('Tidak ada transaksi untuk diekspor', 'err');
            const q = v => '"' + String(v ?? '').replace(/"/g, '""') + '"';
            download(`kampusai-keuangan-${S.fm}.csv`, '\ufeff' + ['Tanggal,Jenis,Kategori,Keterangan,Nominal', ...s.list.sort((a, b) => a.occurred_on.localeCompare(b.occurred_on)).map(t => [t.occurred_on, t.type, q(t.category), q(t.description), t.amount].join(','))].join('\n'), 'text/csv');
        },

        /* catatan */
        'add-note'() { noteForm(null); },

        /* dokumen */
        newdoc(el) { K.form({ title: 'Dokumen baru', fields: K.withCourses(K.F.doc), vals: { kind: el.dataset.v }, onSave: async v => { const d = await K.db.add('documents', { ...v, content: K.docTemplate(v.kind, v.title) }); S.docId = d.id; S.docBody = { content: K.docTemplate(v.kind, v.title) }; dirty = false; rerender(); K.toast('Dokumen dibuat'); } }); },
        async opendoc(el) { S.docId = el.dataset.id; S.docBody = null; K.busy(1); try { S.docBody = await K.db.docBody(S.docId); } catch (e) { S.docId = null; K.fail(e); } finally { K.busy(-1); } dirty = false; anim = true; rerender(); },
        async closedoc() { if (dirty && !(await K.confirm('Perubahan belum disimpan. Tutup tanpa menyimpan?', { ok: 'Tutup', danger: false }))) return; S.docId = null; S.docBody = null; dirty = false; anim = true; rerender(); },
        async docsave() {
            const title = $('#d-title').value.trim(); if (!title) return K.toast('Judul wajib diisi', 'err');
            const content = $('#d-content').value;
            await K.db.upd('documents', S.docId, { title, kind: $('#d-kind').value, course_id: $('#d-course').value || null, content });
            S.docBody = { ...S.docBody, content }; dirty = false; rerender(); K.toast('Dokumen disimpan');
        },
        docexport() { const t = $('#d-title').value.trim() || 'dokumen'; download(t.replace(/[^\w\- ]+/g, '') + '.md', $('#d-content').value, 'text/markdown'); },
        async filedl() { const d = row('documents', S.docId); const { data, error } = await K.sb.storage.from('documents').createSignedUrl(d.storage_path, 120, { download: d.file_name || true }); if (error) throw K.mapErr(error); const a = document.createElement('a'); a.href = data.signedUrl; a.download = d.file_name || ''; a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove(); },
        rename() { const d = row('documents', S.docId); K.form({ title: 'Ubah dokumen', fields: K.withCourses(K.F.doc).filter(f => f.k !== 'kind'), vals: d, onSave: async v => { await K.db.upd('documents', d.id, v); rerender(); K.toast('Tersimpan'); } }); },
        copysum() { copy(S.docBody.summary); },
        async sumnote() { const d = row('documents', S.docId); await K.db.add('notes', { title: ('Ringkasan: ' + d.title).slice(0, 200), content: S.docBody.summary, kind: 'rangkuman', course_id: d.course_id }); K.toast('Ringkasan disimpan ke Catatan'); },
        askdoc() { S.attach = S.docId; S.conv = ''; S.msgs = []; location.hash = '#assistant'; },
        async 'ai-sum'() {
            const d = row('documents', S.docId), file = !!d.storage_path;
            const text = file ? (S.docBody.extracted_text || '') : $('#d-content').value;
            if (text.trim().length < 50) return K.toast(file ? 'Isi file tidak terbaca, tidak bisa dirangkum.' : 'Isi dokumen terlalu pendek untuk dirangkum.', 'err');
            K.toast('Merangkum…'); const sum = await K.ai({ mode: 'summarize', messages: [{ role: 'user', content: text.slice(0, 60000) }] });
            await K.db.upd('documents', d.id, { summary: sum }); S.docBody = { ...S.docBody, summary: sum };
            if (file) { rerender(); K.toast('Ringkasan selesai'); } else aiPreview('Ringkasan dokumen', sum, [{ label: 'Simpan ke catatan', onClick: async () => { await K.db.add('notes', { title: ('Ringkasan: ' + d.title).slice(0, 200), content: sum, kind: 'rangkuman', course_id: d.course_id }); K.toast('Disimpan ke Catatan'); K.modalClose(); } }]);
        },
        async 'ai-polish'() {
            const ta = $('#d-content'), s = ta.selectionStart, e = ta.selectionEnd, part = e > s ? ta.value.slice(s, e) : ta.value;
            if (part.trim().length < 10) return K.toast('Isi teks terlebih dahulu (atau blok bagian yang ingin dirapikan).', 'err');
            K.toast('Merapikan…'); const out = await K.ai({ mode: 'polish', messages: [{ role: 'user', content: part.slice(0, 30000) }] });
            aiPreview('Hasil perapian', out, [{ label: e > s ? 'Ganti bagian terpilih' : 'Ganti seluruh isi', onClick: () => { ta.value = e > s ? ta.value.slice(0, s) + out + ta.value.slice(e) : out; ta.dispatchEvent(new Event('input')); K.modalClose(); K.toast('Diterapkan. Klik Simpan untuk menyimpan.'); } }]);
        },
        async 'ai-outline'() {
            const t = $('#d-title').value.trim(); if (!t) return K.toast('Isi judul dokumen terlebih dahulu', 'err');
            K.toast('Menyusun kerangka…'); const out = await K.ai({ mode: 'outline', messages: [{ role: 'user', content: `Judul/topik: ${t}\nJenis dokumen: ${$('#d-kind').value}` }] });
            const ta = $('#d-content');
            aiPreview('Kerangka usulan', out, [{ label: 'Tambahkan di bawah', cls: 'g', onClick: () => { ta.value = (ta.value.trim() ? ta.value.replace(/\s+$/, '') + '\n\n' : '') + out; ta.dispatchEvent(new Event('input')); K.modalClose(); } }, { label: 'Ganti seluruh isi', onClick: () => { ta.value = out; ta.dispatchEvent(new Event('input')); K.modalClose(); } }]);
        },

        /* asisten */
        chip(el) { const ci = $('#ci'); ci.value = el.dataset.q; grow(ci); ci.focus(); ci.setSelectionRange(ci.value.length, ci.value.length); },
        send() { const ci = $('#ci'), t = ci.value.trim(); if (!t) return; ci.value = ''; grow(ci); sendMsg(t); },
        copyMsg(el) { copy(S.msgs[+el.dataset.i].content); },
        async msgNote(el) { const m = S.msgs[+el.dataset.i], first = m.content.replace(/[#*`>\-]/g, '').trim().split('\n')[0].slice(0, 80) || 'Jawaban asisten'; await K.db.add('notes', { title: 'Asisten: ' + first, content: m.content, kind: 'catatan' }); K.toast('Disimpan ke Catatan'); },
        async delConv() { if (!(await K.confirm('Hapus percakapan ini beserta seluruh pesannya?'))) return; await K.db.del('ai_conversations', S.conv); S.conv = ''; S.msgs = []; rerender(); K.toast('Percakapan dihapus'); },

        /* profil */
        async saveProfile() { const v = K.readForm($('#pform'), K.F.profile); await K.db.updateProfile(v); rerender(); K.toast('Profil disimpan'); },
        async setPass() { const v = $('#np').value; if (v.length < 6) return K.toast('Kata sandi minimal 6 karakter', 'err'); await K.auth.setPassword(v); $('#np').value = ''; K.toast('Kata sandi diperbarui'); }
    };

    async function saveSchedule(prev, v) {
        if (!v.course_id && !(v.title || '').trim()) throw Object.assign(new Error('Pilih mata kuliah atau isi nama kegiatan.'), { friendly: true });
        if (v.end_time && v.end_time <= v.start_time) throw Object.assign(new Error('Jam selesai harus setelah jam mulai.'), { friendly: true });
        if (v.kind === 'kuliah') {
            const toM = t => { const [h, m] = t.split(':'); return +h * 60 + +m; }, s = toM(v.start_time), e = v.end_time ? toM(v.end_time) : s + 100;
            const clash = D().schedules.find(x => x.kind === 'kuliah' && x.id !== (prev && prev.id) && x.day_of_week === v.day_of_week && toM(K.ft(x.start_time)) < e && s < (x.end_time ? toM(K.ft(x.end_time)) : toM(K.ft(x.start_time)) + 100));
            if (clash && !(await K.confirm('Jadwal ini bentrok dengan "' + (clash.title || (D().courses.find(c => c.id === clash.course_id) || {}).name || 'kegiatan lain') + '". Tetap simpan?', { ok: 'Tetap simpan', danger: false }))) throw Object.assign(new Error('Dibatalkan.'), { friendly: true });
        }
        const res = prev ? await K.db.upd('schedules', prev.id, v) : await K.db.add('schedules', v);
        rerender(); K.toast('Jadwal tersimpan'); return res;
    }
    function noteForm(n) {
        const fields = K.withCourses(K.F.note), extra = [];
        if (n) {
            extra.push({ label: 'Hapus', cls: 'g', onClick: async () => { if (await K.confirm('Hapus catatan ini?')) { await K.db.del('notes', n.id); K.modalClose(); rerender(); K.toast('Dihapus'); } } });
            extra.push({ label: 'Rangkum dengan AI', cls: 'g', onClick: async () => { const c = $('#f_content').value; if (c.trim().length < 50) throw Object.assign(new Error('Isi catatan terlalu pendek untuk dirangkum.'), { friendly: true }); K.toast('Merangkum…'); const sum = await K.ai({ mode: 'summarize', messages: [{ role: 'user', content: c.slice(0, 60000) }] }); await K.db.add('notes', { title: ('Rangkuman: ' + n.title).slice(0, 200), content: sum, kind: 'rangkuman', course_id: n.course_id }); K.modalClose(); rerender(); K.toast('Rangkuman disimpan sebagai catatan baru'); } });
        }
        K.form({ title: n ? 'Ubah catatan' : 'Catatan baru', wide: true, fields, vals: n || { course_id: S.nc && S.nc !== '-' ? S.nc : '' }, extraFoot: extra, onSave: async v => { if (n) await K.db.upd('notes', n.id, v); else await K.db.add('notes', v); rerender(); K.toast('Catatan tersimpan'); } });
    }
    function aiPreview(title, text, btns) { K.modal({ title, wide: true, body: `<div class="out">${esc(text)}</div>`, foot: [{ label: 'Salin', cls: 'g', onClick: () => copy(text) }, ...btns.map(b => ({ cls: '', ...b })), { label: 'Tutup', cls: 'g', onClick: () => K.modalClose() }] }); }

    /* ---------- Asisten belajar ---------- */
    const sortConvs = () => K.data.ai_conversations.sort((a, b) => b.updated_at.localeCompare(a.updated_at));
    async function docText(id) {
        if (!docCache[id]) docCache[id] = await K.db.docBody(id);
        return docCache[id].extracted_text || docCache[id].content || '';
    }
    async function buildContext() {
        const d = D(), t = K.today(), p = K.profile || {}, L = [];
        L.push(`Nama: ${p.full_name || '-'}; Prodi: ${p.major || '-'}; Semester: ${p.semester || '-'}; Tanggal hari ini: ${t}.`);
        if (d.courses.length) L.push('Mata kuliah: ' + d.courses.map(c => c.name).join(', ') + '.');
        const cls = d.schedules.filter(s => s.kind === 'kuliah').sort((a, b) => a.day_of_week - b.day_of_week || a.start_time.localeCompare(b.start_time));
        if (cls.length) L.push('Jadwal kuliah mingguan: ' + cls.map(s => `${K.DAYS[s.day_of_week]} ${K.ft(s.start_time)} ${s.title || (d.courses.find(c => c.id === s.course_id) || {}).name}`).join('; ') + '.');
        const ex = d.schedules.filter(s => s.kind === 'ujian' && s.exam_date >= t).sort((a, b) => a.exam_date.localeCompare(b.exam_date)).slice(0, 6);
        if (ex.length) L.push('Ujian mendatang: ' + ex.map(s => `${s.exam_date} ${s.title || (d.courses.find(c => c.id === s.course_id) || {}).name}`).join('; ') + '.');
        const tk = d.tasks.filter(x => x.status !== 'selesai').sort((a, b) => (a.due_date || '9999').localeCompare(b.due_date || '9999')).slice(0, 12);
        L.push(tk.length ? 'Tugas aktif: ' + tk.map(x => `${x.title} (tenggat ${x.due_date || 'tidak ada'}, prioritas ${x.priority}, progres ${x.progress}%)`).join('; ') + '.' : 'Tidak ada tugas aktif.');
        const s = K.sumsFor(K.mkey(new Date())), b = K.budgetFor(K.mkey(new Date()));
        L.push(`Keuangan bulan ini: pemasukan ${K.rp(s.i)}, pengeluaran ${K.rp(s.o)}, anggaran ${b ? K.rp(b) : 'belum diatur'}.`);
        let out = L.join('\n');
        if (S.attach) { const doc = row('documents', S.attach), txt = (await docText(S.attach)).trim(); if (!txt) throw Object.assign(new Error('Dokumen terlampir tidak memiliki teks yang bisa dibaca.'), { friendly: true }); out += `\n\n[DOKUMEN TERLAMPIR: ${doc ? doc.title : ''}]\n${txt.slice(0, 30000)}`; }
        return out;
    }
    const insertMsg = (role, content) => K.run(K.sb.from('ai_messages').insert({ user_id: K.user.id, conversation_id: S.conv, role, content }).select('id,role,content,created_at').single());
    async function sendMsg(text) {
        if (S.busy) return; S.busy = true;
        try {
            if (!S.conv) { const c = await K.db.add('ai_conversations', { title: text.slice(0, 60), document_id: S.attach || null }); S.conv = c.id; sortConvs(); }
            S.msgs.push(await insertMsg('user', text)); rerender();
            const context = await buildContext();
            const reply = await K.ai({ mode: 'chat', messages: S.msgs.slice(-20).map(m => ({ role: m.role, content: m.content })), context });
            S.msgs.push(await insertMsg('assistant', reply));
            await K.db.upd('ai_conversations', S.conv, { updated_at: nowIso() }); sortConvs();
        } catch (e) { K.fail(e); } finally { S.busy = false; rerender(); }
    }

    /* ---------- Unggah dokumen ke Supabase Storage ---------- */
    const MIME = { pdf: 'application/pdf', txt: 'text/plain', md: 'text/markdown', doc: 'application/msword', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg' };
    async function uploadFile(file) {
        const ext = (file.name.split('.').pop() || '').toLowerCase();
        if (!MIME[ext]) throw Object.assign(new Error('Jenis file tidak didukung.'), { friendly: true });
        if (file.size > 10 * 1048576) throw Object.assign(new Error('Ukuran file maksimal 10 MB.'), { friendly: true });
        if (file.size === 0) throw Object.assign(new Error('File kosong.'), { friendly: true });
        const path = `${K.user.id}/${K.uuid()}-${file.name.replace(/[^\w.\- ]+/g, '_').slice(-80)}`, mime = MIME[ext];
        K.toast('Mengunggah file…'); K.busy(1);
        try {
            const up = await K.sb.storage.from('documents').upload(path, file, { contentType: mime, upsert: false });
            if (up.error) throw K.mapErr(up.error);
            let text = null;
            try { K.toast('Membaca isi dokumen…'); text = await K.fileText(file); } catch (e) { console.warn(e); K.toast('File tersimpan, tetapi isinya tidak bisa dibaca otomatis.'); }
            let doc;
            try { doc = await K.db.add('documents', { title: (file.name.replace(/\.[^.]+$/, '') || 'Dokumen').slice(0, 200), kind: ext === 'pdf' ? 'pdf' : 'lainnya', storage_path: path, file_name: file.name.slice(0, 200), file_size: file.size, mime_type: mime, extracted_text: text ? text : null }); }
            catch (e) { await K.sb.storage.from('documents').remove([path]); throw e; }
            S.docId = doc.id; S.docBody = { extracted_text: text, summary: null }; anim = true; rerender(); K.toast('Dokumen diunggah');
        } finally { K.busy(-1); }
    }

    /* ---------- Pengingat ---------- */
    function startReminders() {
        clearInterval(timer); const key = 'kampusai-notified';
        const seen = new Set(JSON.parse(sessionStorage.getItem(key) || '[]'));
        const check = () => {
            if (!K.user) return; const now = Date.now();
            D().reminders.filter(r => !r.done && !seen.has(r.id) && new Date(r.remind_at) <= now && now - new Date(r.remind_at) < 864e5).forEach(r => { seen.add(r.id); K.toast('Pengingat: ' + r.title); K.notify('Pengingat KAMPUSAI', r.title); });
            try { sessionStorage.setItem(key, JSON.stringify([...seen])); } catch (_) { }
        };
        check(); timer = setInterval(check, 30000);
    }

    /* ---------- Event delegation ---------- */
    document.addEventListener('click', e => {
        const dd = $('#dd'); if (dd && !dd.classList.contains('hide') && !e.target.closest('#acct')) dd.classList.add('hide');
        const el = e.target.closest('[data-a]'); if (!el) return;
        const f = A[el.dataset.a]; if (!f) return;
        if (el.tagName === 'A' && el.getAttribute('href') === '#') e.preventDefault();
        if (el.closest('#dd')) dd.classList.add('hide');
        if (el.disabled) return;
        const r = guard(f)(el, e);
        if (el.tagName === 'BUTTON' && r && r.then) { el.disabled = true; r.finally(() => { el.disabled = false; }); }
    });
    document.addEventListener('keydown', e => {
        const t = e.target;
        if ((e.key === 'Enter' || e.key === ' ') && t.getAttribute && t.getAttribute('role') === 'button' && t.dataset.a) { e.preventDefault(); t.click(); return; }
        if (e.key === 'Enter' && !e.shiftKey) {
            if (t.id === 'ci') { e.preventDefault(); A.send(); }
            else if (['a-name', 'a-email', 'a-pass'].includes(t.id)) A.submit();
            else if (t.id === 'fb') guard(A.setBudget)();
            else if (t.id === 'np') guard(A.setPass)();
        }
    });
    const debounce = (fn, ms) => { let h; return (...a) => { clearTimeout(h); h = setTimeout(() => fn(...a), ms); }; };
    const applySearch = debounce((k, v) => { S[k] = v; rerender(true); }, 200);
    document.addEventListener('input', e => {
        const t = e.target;
        if (t.id === 'ci') grow(t);
        if (t.id === 'd-content') { dirty = true; const w = t.value.trim() ? t.value.trim().split(/\s+/).length : 0; const s = $('#dstat'); if (s) s.textContent = w + ' kata'; }
        if (t.id === 'd-title' || t.id === 'd-kind' || t.id === 'd-course') dirty = true;
        if (t.dataset.ch === 'dsearch') applySearch('dq', t.value);
        if (t.dataset.ch === 'nsearch') applySearch('nq', t.value);
    });
    addEventListener('beforeunload', e => { if (dirty) { e.preventDefault(); e.returnValue = ''; } });
    document.addEventListener('change', async e => {
        const t = e.target, ch = t.dataset.ch;
        if (t.id === 'upl') { const f = t.files[0]; t.value = ''; if (f) guard(() => uploadFile(f))(); return; }
        if (!ch) return;
        await guard(async () => {
            if (ch === 'tsort') { S.ts = t.value; rerender(); }
            else if (ch === 'fmonth') { S.fm = t.value; rerender(); }
            else if (ch === 'dkind') { S.dk = t.value; rerender(); }
            else if (ch === 'ncourse') { S.nc = t.value; rerender(); }
            else if (ch === 'nkind') { S.nk = t.value; rerender(); }
            else if (ch === 'tstatus') { const x = row('tasks', t.dataset.id), p = t.value === 'selesai' ? 100 : t.value === 'belum' ? 0 : (x.progress === 0 || x.progress === 100 ? 50 : x.progress); await K.db.upd('tasks', x.id, { status: t.value, progress: p }); rerender(); }
            else if (ch === 'prog') { const x = row('tasks', t.dataset.id), p = +t.value, patch = { progress: p }; if (p === 100) patch.status = 'selesai'; else if (p > 0 && x.status === 'belum') patch.status = 'dikerjakan'; await K.db.upd('tasks', x.id, patch); rerender(); }
            else if (ch === 'attach') { S.attach = t.value; if (S.conv) await K.db.upd('ai_conversations', S.conv, { document_id: S.attach || null }); }
            else if (ch === 'conv') { S.conv = t.value; S.msgs = []; if (S.conv) { const c = row('ai_conversations', S.conv); S.attach = (c && c.document_id) || ''; S.msgs = await K.db.messages(S.conv); } else S.attach = ''; rerender(); }
        })();
    });

    /* ---------- Efek sentuh: riak, pill menonjol, kilau & sorot mengikuti jari ---------- */
    document.addEventListener('pointerdown', e => {
        const t = e.target.closest('.btn,.chips button,.seg button,.ib,.acc,.dd a,.dd .mi,.side a');
        if (t) { const r = t.getBoundingClientRect(), z = Math.max(r.width, r.height) * 2.2, x = document.createElement('span'); x.className = 'rip'; x.style.cssText = `width:${z}px;height:${z}px;left:${e.clientX - r.left - z / 2}px;top:${e.clientY - r.top - z / 2}px`; t.appendChild(x); setTimeout(() => x.remove(), 700); }
        if (e.target.closest('.side a')) { const p = $('#pill'); p && p.classList.add('press'); }
    });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => document.addEventListener(ev, () => { const p = $('#pill'); p && p.classList.remove('press'); }, true));
    document.addEventListener('pointermove', e => {
        const s = e.target.closest('.sheet,.side'); if (s) { const r = s.getBoundingClientRect(); s.style.setProperty('--mx', (e.clientX - r.left) + 'px'); s.style.setProperty('--my', (e.clientY - r.top) + 'px'); }
        const l = e.target.closest('.lq'); if (l) { const r = l.getBoundingClientRect(); l.style.setProperty('--rx', (e.clientX - r.left) + 'px'); l.style.setProperty('--ry', (e.clientY - r.top) + 'px'); }
    }, { passive: true });

    /* ---------- Mulai ---------- */
    (async function boot() {
        try { await K.init(); } catch (e) { show('setup'); $('#setup-msg').textContent = e.message; try { $('#s-url').value = (window.KAMPUSAI_CONFIG && window.KAMPUSAI_CONFIG.url) || ''; } catch (_) { } return; }
        K.sb.auth.onAuthStateChange(ev => { if (ev === 'SIGNED_OUT' && K.user) cleanup(); });
        const s = await K.auth.session();
        if (s) await enter(s.user); else route();
    })();
})();