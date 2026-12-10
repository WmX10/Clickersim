(() => {
    "use strict";

    const SAVE_KEY = "clicker-sim-save-v1";
    const MAX_LEADERBOARD = 10;
    const BONUS_MIN_CLICKS = 15;
    const BONUS_MAX_CLICKS = 35;
    const REBIRTH_BASE_COST = 10000;
    const REBIRTH_COST_SCALE = 5;
    const WORLD_CONFIGS = {
        origin: {
            name: "Origin",
            icon: "✨",
            skins: [
                { id: "ice", name: "Ice" },
                { id: "fire", name: "Fire" },
                { id: "shadow", name: "Shadow" },
                { id: "void", name: "Void" },
                { id: "real-madrid", name: "Real Madrid" },
                { id: "barcelona", name: "Barcelona" }
            ],
            upgrade: null
        },
        earth: {
            name: "Earth",
            icon: "🌍",
            skins: [
                { id: "forest", name: "Forest" },
                { id: "ocean", name: "Ocean" },
                { id: "magma", name: "Magma" }
            ],
            upgrade: {
                name: "Ancient Roots",
                detail: "+1 base click per tap",
                baseCost: 1200,
                costScale: 1.8
            }
        },
        fantasy: {
            name: "Fantasy",
            icon: "🐉",
            skins: [
                { id: "dragon", name: "Dragon" },
                { id: "crystal", name: "Crystal" },
                { id: "arcane", name: "Arcane" }
            ],
            upgrade: {
                name: "Dragon's Hoard",
                detail: "+5 bonus power",
                baseCost: 1500,
                costScale: 2
            }
        },
        tech: {
            name: "Tech",
            icon: "⚙️",
            skins: [
                { id: "neon", name: "Neon" },
                { id: "cyber", name: "Cyber" },
                { id: "circuit", name: "Circuit" }
            ],
            upgrade: {
                name: "Quantum Processor",
                detail: "+1 auto click per second",
                baseCost: 1000,
                costScale: 1.9
            }
        }
    };

    const style = document.createElement("style");
    style.textContent = `
        :root {
            color-scheme: dark;
            font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
            background: #080b14;
            color: #f5f7ff;
            font-synthesis: none;
        }
        * { box-sizing: border-box; }
        body {
            min-width: 320px;
            min-height: 100vh;
            margin: 0;
            background:
                radial-gradient(ellipse at 50% -20%, rgba(108, 91, 255, .24), transparent 55%),
                #080b14;
        }
        button, input { font: inherit; }
        button { color: inherit; }
        .game-shell { width: min(1120px, 100%); margin: 0 auto; padding: 28px 20px 48px; }
        .topbar { display: flex; justify-content: space-between; align-items: center; gap: 16px; margin-bottom: 25px; }
        .brand { display: flex; align-items: center; gap: 12px; font-size: 19px; font-weight: 800; letter-spacing: -.04em; }
        .brand-mark { display: grid; width: 40px; height: 40px; place-items: center; border-radius: 13px; background: linear-gradient(135deg, #8b5cf6, #4f46e5); box-shadow: 0 7px 25px #6246dc55; }
        .player-pill { padding: 9px 13px; border: 1px solid #252b3e; border-radius: 999px; background: #111626; color: #c4c9da; font-size: 13px; }
        .player-pill strong { color: #fff; }
        .game-grid { display: grid; grid-template-columns: minmax(0, 1.5fr) minmax(285px, .8fr); gap: 18px; align-items: start; }
        .panel { border: 1px solid #22283a; border-radius: 20px; background: linear-gradient(145deg, #131827, #0f1320); box-shadow: 0 18px 55px #0003; }
        .main-panel { min-height: 530px; padding: 28px; text-align: center; }
        .eyebrow { color: #9c8cff; font-size: 12px; font-weight: 800; letter-spacing: .16em; text-transform: uppercase; }
        h1 { margin: 9px 0 4px; font-size: clamp(32px, 5vw, 48px); letter-spacing: -.055em; }
        .subheading { margin: 0; color: #9299ac; font-size: 14px; }
        .score { margin: 29px 0 1px; font-size: clamp(42px, 8vw, 67px); font-weight: 850; letter-spacing: -.06em; line-height: 1; font-variant-numeric: tabular-nums; }
        .score-caption { color: #9aa2b8; font-size: 13px; }
        .click-area { position: relative; display: grid; min-height: 215px; place-items: center; }
        .click-button {
            --skin-glow: #8b5cf6;
            --skin-ring: #d7caff;
            position: relative; isolation: isolate;
            width: 176px; height: 176px; border: 0; border-radius: 50%; cursor: pointer;
            background: radial-gradient(circle at 32% 22%, #fff 0%, #e8ddff 8%, transparent 33%), conic-gradient(from 225deg, #a78bfa, #6741da, #43259b, #d5c7ff, #7652e7);
            box-shadow: inset 0 7px 18px #ffffff70, inset 0 -15px 25px #241053aa, 0 12px 0 #342078, 0 25px 48px #7048e677, 0 0 36px var(--skin-glow);
            font-size: 65px; text-shadow: 0 2px 12px #fff9; transition: transform .12s ease, filter .2s ease, box-shadow .2s ease; user-select: none;
        }
        .click-button::before, .click-button::after {
            position: absolute; z-index: 0; content: ""; border-radius: 50%; pointer-events: none;
        }
        .click-button::before {
            inset: -12px; border: 2px solid transparent; border-top-color: var(--skin-ring); border-right-color: var(--skin-ring);
            filter: drop-shadow(0 0 7px var(--skin-glow)); animation: skin-orbit 7s linear infinite;
        }
        .click-button::after {
            inset: 12px; border: 1px solid #ffffff66; box-shadow: inset 0 0 18px #ffffff30, 0 0 17px var(--skin-glow);
        }
        .click-button[data-skin="ice"] {
            --skin-glow: #39dff6; --skin-ring: #c9fcff;
            color: #08374e; background: radial-gradient(circle at 32% 22%, #fff 0%, #e3feff 8%, transparent 34%), conic-gradient(from 225deg, #72efff, #40aee6, #2264ab, #d4ffff, #48dff5);
            box-shadow: inset 0 7px 18px #ffffffaa, inset 0 -15px 25px #15557aaa, 0 12px 0 #155579, 0 25px 48px #36bce988, 0 0 42px var(--skin-glow);
        }
        .click-button[data-skin="fire"] {
            --skin-glow: #ff5b25; --skin-ring: #ffd46a;
            color: #54191a; background: radial-gradient(circle at 32% 22%, #fff8cc 0%, #ffe67e 8%, transparent 34%), conic-gradient(from 225deg, #ffdb52, #ff8a32, #d62e32, #ffb13b, #ff572e);
            box-shadow: inset 0 7px 18px #fff3ae88, inset 0 -15px 25px #8e1c2aaa, 0 12px 0 #82232d, 0 25px 48px #ff602e99, 0 0 42px var(--skin-glow);
        }
        .click-button[data-skin="shadow"] {
            --skin-glow: #9aa2c1; --skin-ring: #e2e4f3;
            color: #171923; background: radial-gradient(circle at 32% 22%, #fff 0%, #b8bac5 8%, transparent 34%), conic-gradient(from 225deg, #aeb3c5, #555968, #1b1e2a, #747b91, #303442);
            box-shadow: inset 0 7px 18px #ffffff66, inset 0 -15px 25px #080910cc, 0 12px 0 #11131c, 0 25px 48px #72788b88, 0 0 40px var(--skin-glow);
        }
        .click-button[data-skin="void"] {
            --skin-glow: #ba45ff; --skin-ring: #f0aaff;
            color: #f7deff; background: radial-gradient(circle at 32% 22%, #fff 0%, #ffd5ff 7%, transparent 34%), conic-gradient(from 225deg, #df75ff, #7a32be, #221044, #392078, #ff4cbd);
            box-shadow: inset 0 7px 18px #ffffff77, inset 0 -15px 25px #16092ecc, 0 12px 0 #160b2c, 0 25px 48px #a441ed99, 0 0 44px var(--skin-glow);
        }
        .click-button[data-skin="real-madrid"] {
            --skin-glow: #e5c25b; --skin-ring: #ffe99b;
            color: #18346c; background: radial-gradient(circle at 32% 22%, #fff 0%, #fff 12%, transparent 35%), repeating-conic-gradient(from 0deg, #f8fbff 0deg 34deg, #d9e6ff 34deg 38deg, #fff 38deg 72deg, #d2ae4d 72deg 76deg);
            box-shadow: inset 0 7px 18px #ffffffdd, inset 0 -15px 25px #2d4d8888, 0 12px 0 #254276, 0 25px 48px #dfc35b88, 0 0 42px var(--skin-glow);
        }
        .click-button[data-skin="barcelona"] {
            --skin-glow: #ed3155; --skin-ring: #ffd15c;
            color: #ffda59; background: radial-gradient(circle at 32% 22%, #fff3ae 0%, #ffe267 7%, transparent 34%), repeating-conic-gradient(from 0deg, #b61e49 0deg 33deg, #722044 33deg 37deg, #164985 37deg 71deg, #102d5c 71deg 75deg);
            box-shadow: inset 0 7px 18px #ffffff66, inset 0 -15px 25px #101746bb, 0 12px 0 #132c57, 0 25px 48px #a5284d99, 0 0 42px var(--skin-glow);
        }
        .click-button[data-skin="real-madrid"] #click-icon { filter: drop-shadow(0 3px 4px #d2ae4d); }
        .click-button[data-skin="forest"] { --skin-glow:#41e886; --skin-ring:#c1ffd2; color:#e4ffb2; background:radial-gradient(circle at 32% 22%,#f2ffd4 0%,#b4fa7b 8%,transparent 34%),conic-gradient(#2b9a58,#0e4b40,#183b32,#6ed35b,#2b9a58); box-shadow:inset 0 7px 18px #ffffff88,inset 0 -15px 25px #09291eaa,0 12px 0 #123a2a,0 25px 48px #35d66c99,0 0 42px var(--skin-glow); }
        .click-button[data-skin="ocean"] { --skin-glow:#21d6e8; --skin-ring:#b7fbff; color:#e6ffff; background:radial-gradient(circle at 32% 22%,#efffff 0%,#9bf7ee 8%,transparent 34%),conic-gradient(#55e1dc,#168fae,#174c87,#31b9d1,#55e1dc); box-shadow:inset 0 7px 18px #ffffff99,inset 0 -15px 25px #07335aaa,0 12px 0 #10406a,0 25px 48px #19cce899,0 0 42px var(--skin-glow); }
        .click-button[data-skin="magma"] { --skin-glow:#ff4d1f; --skin-ring:#ffcf74; color:#fff0bd; background:radial-gradient(circle at 32% 22%,#fff5b4 0%,#ffb34e 8%,transparent 34%),conic-gradient(#ffbd43,#ed5428,#57202c,#a93127,#ffbd43); box-shadow:inset 0 7px 18px #fff3a788,inset 0 -15px 25px #351019bb,0 12px 0 #52202a,0 25px 48px #ed492899,0 0 42px var(--skin-glow); }
        .click-button[data-skin="dragon"] { --skin-glow:#58e96c; --skin-ring:#ffe28c; color:#fff2ad; background:radial-gradient(circle at 32% 22%,#fff9cf 0%,#a7f276 8%,transparent 34%),conic-gradient(#ffd75e,#49bd58,#175449,#bd423d,#ffd75e); box-shadow:inset 0 7px 18px #ffffff88,inset 0 -15px 25px #10231aaa,0 12px 0 #183a37,0 25px 48px #59da6299,0 0 42px var(--skin-glow); }
        .click-button[data-skin="crystal"] { --skin-glow:#83c9ff; --skin-ring:#f2e7ff; color:#fff; background:radial-gradient(circle at 32% 22%,#fff 0%,#d6f7ff 8%,transparent 34%),conic-gradient(#a9edff,#7c75ef,#54359b,#f4c9ff,#a9edff); box-shadow:inset 0 7px 18px #ffffffaa,inset 0 -15px 25px #21114eaa,0 12px 0 #342573,0 25px 48px #829bff99,0 0 42px var(--skin-glow); }
        .click-button[data-skin="arcane"] { --skin-glow:#d64cff; --skin-ring:#ffbafa; color:#fff0ff; background:radial-gradient(circle at 32% 22%,#fff 0%,#ffd6ff 8%,transparent 34%),conic-gradient(#ff80e2,#9b50e8,#3c247d,#eb68cf,#ff80e2); box-shadow:inset 0 7px 18px #ffffff88,inset 0 -15px 25px #1f104daa,0 12px 0 #311d69,0 25px 48px #cb47e899,0 0 42px var(--skin-glow); }
        .click-button[data-skin="neon"] { --skin-glow:#00f0ff; --skin-ring:#b1ffff; color:#031b2c; background:radial-gradient(circle at 32% 22%,#fff 0%,#c9ffff 8%,transparent 34%),conic-gradient(#00f0ff,#147fe5,#25226a,#70ffff,#00f0ff); box-shadow:inset 0 7px 18px #ffffffaa,inset 0 -15px 25px #061838bb,0 12px 0 #13204c,0 25px 48px #00d9ff99,0 0 42px var(--skin-glow); }
        .click-button[data-skin="cyber"] { --skin-glow:#ff39cb; --skin-ring:#6dfcff; color:#fff; background:radial-gradient(circle at 32% 22%,#fff 0%,#ffc4f4 8%,transparent 34%),conic-gradient(#fc39b7,#662ee4,#101d49,#05dbe7,#fc39b7); box-shadow:inset 0 7px 18px #ffffff88,inset 0 -15px 25px #07122cbb,0 12px 0 #101c45,0 25px 48px #e930dc99,0 0 42px var(--skin-glow); }
        .click-button[data-skin="circuit"] { --skin-glow:#53ff80; --skin-ring:#b8ffc7; color:#eaffef; background:radial-gradient(circle at 32% 22%,#f1fff0 0%,#b8ffbd 8%,transparent 34%),conic-gradient(#61ff89,#21995a,#0d3d45,#95ed52,#61ff89); box-shadow:inset 0 7px 18px #ffffff88,inset 0 -15px 25px #06281faa,0 12px 0 #124231,0 25px 48px #31e66c99,0 0 42px var(--skin-glow); }
        body[data-world="earth"] { background:radial-gradient(ellipse at 50% -20%,#2ab96c44,transparent 58%),#080b14; }
        body[data-world="fantasy"] { background:radial-gradient(ellipse at 50% -20%,#b24be844,transparent 58%),#080b14; }
        body[data-world="tech"] { background:radial-gradient(ellipse at 50% -20%,#18c8ed44,transparent 58%),#080b14; }
        .click-button:hover { filter: brightness(1.14) saturate(1.15); transform: translateY(-3px) scale(1.025); }
        .click-button:active { transform: translateY(8px) scale(.96); filter: brightness(1.15); }
        .click-button:disabled { cursor: not-allowed; filter: grayscale(.65); opacity: .48; }
        .click-button:focus-visible, .skin-choice:focus-visible { outline: 3px solid #fff; outline-offset: 5px; }
        @keyframes skin-orbit { to { transform: rotate(360deg); } }
        @keyframes skin-breathe { 50% { box-shadow: 0 0 0 4px #a18bff22, 0 0 24px #a18bff55; } }
        .click-help { color: #8d95aa; font-size: 13px; }
        .bonus-toast { min-height: 24px; color: #f6d46a; font-size: 14px; font-weight: 750; }
        .stats-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-top: 21px; }
        .stat { padding: 13px 10px; border: 1px solid #252b3e; border-radius: 13px; background: #0c101b; }
        .stat-value { display: block; font-size: 19px; font-weight: 800; font-variant-numeric: tabular-nums; }
        .stat-label { display: block; margin-top: 4px; color: #8f97ad; font-size: 11px; }
        .side-column { display: grid; gap: 18px; }
        .side-panel { padding: 21px; }
        .panel-heading { display: flex; justify-content: space-between; align-items: center; margin: 0 0 7px; font-size: 17px; letter-spacing: -.025em; }
        .panel-description { margin: 0 0 16px; color: #8d95aa; font-size: 12px; line-height: 1.5; }
        .upgrade-card { display: flex; justify-content: space-between; align-items: center; gap: 12px; padding: 14px; border: 1px solid #2a3044; border-radius: 14px; background: #101523; }
        .upgrade-name { font-size: 14px; font-weight: 750; }
        .upgrade-detail { margin-top: 4px; color: #8d95aa; font-size: 11px; }
        .action-button { flex: 0 0 auto; border: 0; border-radius: 10px; padding: 10px 12px; background: #6d4ce5; cursor: pointer; font-size: 12px; font-weight: 800; transition: .15s ease; }
        .action-button:hover:not(:disabled) { background: #8062f2; transform: translateY(-1px); }
        .action-button:disabled { cursor: not-allowed; opacity: .42; }
        .skin-options { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
        .world-options { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 7px; }
        .world-choice { display:flex; min-width:0; flex-direction:column; align-items:center; gap:4px; padding:8px 2px; border:1px solid #2a3044; border-radius:11px; background:#101523; color:#aeb5c8; cursor:pointer; font-size:10px; }
        .world-choice:hover { border-color:#686186; color:#fff; }
        .world-choice.is-selected { border-color:#a18bff; background:#282142; color:#fff; box-shadow:0 0 14px #a18bff44; }
        .world-icon { font-size:17px; line-height:1; }
        .world-status { margin-top:10px; color:#a995ff; font-size:11px; font-weight:800; letter-spacing:.12em; text-transform:uppercase; }
        .world-upgrade-card[hidden] { display:none; }
        .skin-choice { display: flex; min-width: 0; flex-direction: column; align-items: center; gap: 6px; padding: 9px 3px; border: 1px solid #2a3044; border-radius: 11px; background: #101523; color: #aeb5c8; cursor: pointer; font-size: 10px; }
        .skin-choice:hover { border-color: #686186; color: #fff; }
        .skin-choice.is-selected { border-color: #a18bff; background: #282142; color: #fff; animation: skin-breathe 2.4s ease-in-out infinite; }
        .skin-swatch { display: block; width: 25px; height: 25px; border: 1px solid #ffffff66; border-radius: 50%; background: linear-gradient(135deg, #c4b5fd, #5b38cd); box-shadow: 0 0 10px #8b5cf666; }
        .skin-swatch[data-skin="ice"] { background: conic-gradient(#d4ffff, #40aee6, #2264ab, #72efff, #d4ffff); }
        .skin-swatch[data-skin="fire"] { background: conic-gradient(#ffe67e, #ff8a32, #d62e32, #ffb13b, #ffe67e); }
        .skin-swatch[data-skin="shadow"] { background: conic-gradient(#b8bac5, #555968, #1b1e2a, #747b91, #b8bac5); }
        .skin-swatch[data-skin="void"] { background: conic-gradient(#df75ff, #7a32be, #221044, #392078, #ff4cbd); }
        .skin-swatch[data-skin="real-madrid"] { background: repeating-conic-gradient(#fff 0deg 34deg, #d9e6ff 34deg 38deg, #fff 38deg 72deg, #d2ae4d 72deg 76deg); }
        .skin-swatch[data-skin="barcelona"] { background: repeating-conic-gradient(#b61e49 0deg 33deg, #722044 33deg 37deg, #164985 37deg 71deg, #102d5c 71deg 75deg); }
        .skin-swatch[data-skin="forest"] { background:conic-gradient(#b4fa7b,#0e4b40,#183b32,#6ed35b,#b4fa7b); }
        .skin-swatch[data-skin="ocean"] { background:conic-gradient(#9bf7ee,#168fae,#174c87,#31b9d1,#9bf7ee); }
        .skin-swatch[data-skin="magma"] { background:conic-gradient(#ffb34e,#ed5428,#57202c,#a93127,#ffb34e); }
        .skin-swatch[data-skin="dragon"] { background:conic-gradient(#ffd75e,#49bd58,#175449,#bd423d,#ffd75e); }
        .skin-swatch[data-skin="crystal"] { background:conic-gradient(#a9edff,#7c75ef,#54359b,#f4c9ff,#a9edff); }
        .skin-swatch[data-skin="arcane"] { background:conic-gradient(#ff80e2,#9b50e8,#3c247d,#eb68cf,#ff80e2); }
        .skin-swatch[data-skin="neon"] { background:conic-gradient(#00f0ff,#147fe5,#25226a,#70ffff,#00f0ff); }
        .skin-swatch[data-skin="cyber"] { background:conic-gradient(#fc39b7,#662ee4,#101d49,#05dbe7,#fc39b7); }
        .skin-swatch[data-skin="circuit"] { background:conic-gradient(#61ff89,#21995a,#0d3d45,#95ed52,#61ff89); }
        .rebirth-button { width: 100%; margin-top: 10px; background: #b94fe2; }
        .rebirth-button:hover:not(:disabled) { background: #ce67ed; }
        .leaderboard-list { display: grid; gap: 8px; padding: 0; margin: 12px 0 0; list-style: none; }
        .leaderboard-row { display: grid; grid-template-columns: 27px 1fr auto; align-items: center; gap: 8px; color: #bdc3d4; font-size: 12px; }
        .rank { color: #9b8cff; font-weight: 850; }
        .leaderboard-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .leaderboard-score { color: #f4f5fb; font-weight: 750; font-variant-numeric: tabular-nums; }
        .empty-board { padding: 13px 0 2px; color: #858da2; font-size: 12px; text-align: center; }
        .local-note { margin: 12px 0 0; color: #717a91; font-size: 10px; line-height: 1.45; }
        .overlay { position: fixed; z-index: 5; inset: 0; display: grid; place-items: center; padding: 20px; background: #060811d9; backdrop-filter: blur(9px); }
        .overlay[hidden] { display: none; }
        .welcome-card { width: min(430px, 100%); padding: 30px; border: 1px solid #34304e; border-radius: 22px; background: #121626; box-shadow: 0 25px 90px #0009; }
        .welcome-icon { font-size: 36px; }
        .welcome-card h2 { margin: 11px 0 7px; font-size: 28px; letter-spacing: -.04em; }
        .welcome-card p { margin: 0 0 20px; color: #9aa2b8; font-size: 13px; line-height: 1.55; }
        .name-label { display: block; margin-bottom: 7px; color: #d7d9e3; font-size: 12px; font-weight: 700; }
        .name-input { width: 100%; padding: 13px 14px; border: 1px solid #353b50; border-radius: 11px; outline: none; background: #0b0f1a; color: #fff; }
        .name-input:focus { border-color: #9b81ff; box-shadow: 0 0 0 3px #8b5cf622; }
        .start-button { width: 100%; margin-top: 12px; padding: 13px; border: 0; border-radius: 11px; background: linear-gradient(100deg, #805cf1, #6044d4); cursor: pointer; font-weight: 850; }
        .start-button:hover { filter: brightness(1.12); }
        .name-error { min-height: 17px; margin-top: 7px; color: #ff8c9b; font-size: 11px; }
        .footer-note { margin: 20px 0 0; color: #697187; font-size: 11px; text-align: center; }
        @media (max-width: 760px) {
            .game-shell { padding: 18px 13px 32px; }
            .game-grid { grid-template-columns: 1fr; }
            .main-panel { min-height: auto; padding: 24px 17px; }
            .click-area { min-height: 190px; }
            .click-button { width: 150px; height: 150px; font-size: 56px; }
            .side-column { grid-template-columns: 1fr; }
        }
        @media (prefers-reduced-motion: reduce) { *, *::before, *::after { scroll-behavior: auto !important; animation-duration: .01ms !important; animation-iteration-count: 1 !important; transition-duration: .01ms !important; } }
    `;
    document.head.append(style);

    document.body.innerHTML = `
        <main class="game-shell">
            <header class="topbar">
                <div class="brand"><span class="brand-mark">✦</span><span>CLICKER <span style="color:#a48cff">CLASH</span></span></div>
                <div class="player-pill">Player: <strong id="player-name">Guest</strong></div>
            </header>
            <div class="game-grid">
                <section class="panel main-panel" aria-label="Clicker game">
                    <div class="eyebrow">Build your clicking empire</div>
                    <h1>Make every click count.</h1>
                    <p class="subheading">Click, upgrade, and climb the leaderboard.</p>
                    <div class="score" id="score" aria-live="polite">0</div>
                    <div class="score-caption">clicks</div>
                    <div class="click-area">
                        <button class="click-button" id="click-button" type="button" aria-label="Earn clicks"><span id="click-icon" aria-hidden="true">✦</span></button>
                    </div>
                    <div class="bonus-toast" id="bonus-toast" aria-live="polite"></div>
                    <div class="click-help">Click the button to earn clicks. Surprise bonuses appear at random!</div>
                    <div class="stats-row">
                        <div class="stat"><span class="stat-value" id="power-stat">1</span><span class="stat-label">clicks per tap</span></div>
                        <div class="stat"><span class="stat-value" id="rebirth-stat">0</span><span class="stat-label">rebirths</span></div>
                        <div class="stat"><span class="stat-value" id="lifetime-stat">0</span><span class="stat-label">all-time clicks</span></div>
                    </div>
                </section>
                <aside class="side-column">
                    <section class="panel side-panel">
                        <h2 class="panel-heading">⚡ Upgrades</h2>
                        <p class="panel-description">Each upgrade adds +1 base click per tap. Your rebirth bonus multiplies it!</p>
                        <div class="upgrade-card">
                            <div><div class="upgrade-name">Stronger Click</div><div class="upgrade-detail" id="upgrade-detail">Level 0 · +1 click per tap</div></div>
                            <button class="action-button" id="upgrade-button" type="button">Buy · 100</button>
                        </div>
                        <div class="upgrade-card" style="margin-top:10px">
                            <div><div class="upgrade-name">Auto Clicker</div><div class="upgrade-detail" id="auto-detail">Level 0 · +1 click per second</div></div>
                            <button class="action-button" id="auto-button" type="button">Buy · 250</button>
                        </div>
                        <div class="upgrade-card" style="margin-top:10px">
                            <div><div class="upgrade-name">Power Multiplier</div><div class="upgrade-detail" id="multiplier-detail">Level 0 · x1 total power</div></div>
                            <button class="action-button" id="multiplier-button" type="button">Buy · 2,000</button>
                        </div>
                        <div class="upgrade-card" style="margin-top:10px">
                            <div><div class="upgrade-name">Lucky Charm</div><div class="upgrade-detail" id="bonus-detail">Level 0 · x8–x15 bonus</div></div>
                            <button class="action-button" id="bonus-button" type="button">Buy · 500</button>
                        </div>
                        <div class="upgrade-card world-upgrade-card" id="world-upgrade-card" style="margin-top:10px" hidden>
                            <div><div class="upgrade-name" id="world-upgrade-name"></div><div class="upgrade-detail" id="world-upgrade-detail"></div></div>
                            <button class="action-button" id="world-upgrade-button" type="button">Buy</button>
                        </div>
                        <h2 class="panel-heading" style="margin-top:20px">🌐 Worlds</h2>
                        <p class="panel-description">Choose a world. Its special upgrade bonus works everywhere.</p>
                        <div class="world-options" id="world-options" role="group" aria-label="Game worlds"></div>
                        <h2 class="panel-heading" style="margin-top:20px">🎨 Button Skins</h2>
                        <p class="panel-description">Pick a look for your click button.</p>
                        <div class="skin-options" id="skin-options" role="group" aria-label="Button skins"></div>
                        <h2 class="panel-heading" style="margin-top:20px">♻️ Rebirth</h2>
                        <p class="panel-description" id="rebirth-description">Reset your clicks and upgrades to gain a permanent +1x click multiplier.</p>
                        <button class="action-button rebirth-button" id="rebirth-button" type="button">Rebirth · 10,000</button>
                    </section>
                    <section class="panel side-panel">
                        <h2 class="panel-heading">🏆 Top Players</h2>
                        <p class="panel-description">Highest lifetime clicks saved on this browser.</p>
                        <ol class="leaderboard-list" id="leaderboard"></ol>
                        <p class="local-note">Local leaderboard: scores are saved on this device only. An online leaderboard needs a server.</p>
                    </section>
                </aside>
            </div>
            <p class="footer-note">Your progress is saved automatically in this browser.</p>
        </main>
        <div class="overlay" id="welcome-overlay">
            <form class="welcome-card" id="name-form" novalidate>
                <div class="welcome-icon">🌟</div>
                <h2>Ready to click?</h2>
                <p>Choose your player name before starting. Your progress and leaderboard score will be saved on this device.</p>
                <label class="name-label" for="name-input">PLAYER NAME</label>
                <input class="name-input" id="name-input" name="playerName" maxlength="18" autocomplete="nickname" placeholder="Enter your name" required>
                <div class="name-error" id="name-error" role="alert"></div>
                <button class="start-button" type="submit">Start playing →</button>
            </form>
        </div>
    `;

    const elements = {
        score: document.getElementById("score"),
        playerName: document.getElementById("player-name"),
        power: document.getElementById("power-stat"),
        rebirths: document.getElementById("rebirth-stat"),
        lifetime: document.getElementById("lifetime-stat"),
        upgradeDetail: document.getElementById("upgrade-detail"),
        upgradeButton: document.getElementById("upgrade-button"),
        autoDetail: document.getElementById("auto-detail"),
        autoButton: document.getElementById("auto-button"),
        multiplierDetail: document.getElementById("multiplier-detail"),
        multiplierButton: document.getElementById("multiplier-button"),
        bonusDetail: document.getElementById("bonus-detail"),
        bonusButton: document.getElementById("bonus-button"),
        worldUpgradeCard: document.getElementById("world-upgrade-card"),
        worldUpgradeName: document.getElementById("world-upgrade-name"),
        worldUpgradeDetail: document.getElementById("world-upgrade-detail"),
        worldUpgradeButton: document.getElementById("world-upgrade-button"),
        worldOptions: document.getElementById("world-options"),
        skinOptions: document.getElementById("skin-options"),
        rebirthButton: document.getElementById("rebirth-button"),
        rebirthDescription: document.getElementById("rebirth-description"),
        clickButton: document.getElementById("click-button"),
        clickIcon: document.getElementById("click-icon"),
        bonusToast: document.getElementById("bonus-toast"),
        leaderboard: document.getElementById("leaderboard"),
        overlay: document.getElementById("welcome-overlay"),
        form: document.getElementById("name-form"),
        nameInput: document.getElementById("name-input"),
        nameError: document.getElementById("name-error")
    };

    function freshState() {
        return {
            playerName: "",
            clicks: 0,
            lifetimeClicks: 0,
            upgradeLevel: 0,
            autoClickerLevel: 0,
            multiplierLevel: 0,
            bonusUpgradeLevel: 0,
            world: "origin",
            worldUpgradeLevels: { earth: 0, fantasy: 0, tech: 0 },
            skin: "ice",
            rebirths: 0,
            clicksUntilBonus: randomBonusInterval(),
            leaderboard: []
        };
    }

    function randomBonusInterval() {
        return BONUS_MIN_CLICKS + Math.floor(Math.random() * (BONUS_MAX_CLICKS - BONUS_MIN_CLICKS + 1));
    }

    function loadState() {
        const saved = localStorage.getItem(SAVE_KEY);
        if (!saved) return freshState();
        try {
            const parsed = JSON.parse(saved);
            const world = WORLD_CONFIGS[parsed.world] ? parsed.world : "origin";
            const savedWorldUpgrades = parsed.worldUpgradeLevels && typeof parsed.worldUpgradeLevels === "object"
                ? parsed.worldUpgradeLevels
                : {};
            const validLevel = (value) => Number.isSafeInteger(value) && value >= 0 ? value : 0;
            return {
                ...freshState(),
                ...parsed,
                playerName: typeof parsed.playerName === "string" ? parsed.playerName.slice(0, 18) : "",
                clicks: Number.isSafeInteger(parsed.clicks) && parsed.clicks >= 0 ? parsed.clicks : 0,
                lifetimeClicks: Number.isSafeInteger(parsed.lifetimeClicks) && parsed.lifetimeClicks >= 0 ? parsed.lifetimeClicks : 0,
                upgradeLevel: Number.isSafeInteger(parsed.upgradeLevel) && parsed.upgradeLevel >= 0 ? parsed.upgradeLevel : 0,
                autoClickerLevel: Number.isSafeInteger(parsed.autoClickerLevel) && parsed.autoClickerLevel >= 0 ? parsed.autoClickerLevel : 0,
                multiplierLevel: Number.isSafeInteger(parsed.multiplierLevel) && parsed.multiplierLevel >= 0 ? parsed.multiplierLevel : 0,
                bonusUpgradeLevel: Number.isSafeInteger(parsed.bonusUpgradeLevel) && parsed.bonusUpgradeLevel >= 0 ? parsed.bonusUpgradeLevel : 0,
                world,
                worldUpgradeLevels: {
                    earth: validLevel(savedWorldUpgrades.earth),
                    fantasy: validLevel(savedWorldUpgrades.fantasy),
                    tech: validLevel(savedWorldUpgrades.tech)
                },
                skin: WORLD_CONFIGS[world].skins.some((skin) => skin.id === parsed.skin)
                    ? parsed.skin
                    : WORLD_CONFIGS[world].skins[0].id,
                rebirths: Number.isSafeInteger(parsed.rebirths) && parsed.rebirths >= 0 ? parsed.rebirths : 0,
                clicksUntilBonus: Number.isSafeInteger(parsed.clicksUntilBonus) && parsed.clicksUntilBonus > 0
                    ? parsed.clicksUntilBonus
                    : randomBonusInterval(),
                leaderboard: Array.isArray(parsed.leaderboard) ? parsed.leaderboard : []
            };
        } catch (error) {
            console.error("Could not read the saved clicker game.", error);
            return freshState();
        }
    }

    let state = loadState();
    let isPlaying = false;

    function renderSkinOptions() {
        elements.skinOptions.querySelectorAll(".skin-choice").forEach((button) => {
            const isSelected = button.dataset.skin === state.skin;
            button.classList.toggle("is-selected", isSelected);
            button.setAttribute("aria-pressed", String(isSelected));
        });
    }

    function buildSkinOptions() {
        elements.skinOptions.replaceChildren();
        WORLD_CONFIGS[state.world].skins.forEach((skin) => {
            const button = document.createElement("button");
            button.className = "skin-choice";
            button.type = "button";
            button.dataset.skin = skin.id;
            button.setAttribute("aria-label", `${skin.name} button skin`);
            const swatch = document.createElement("span");
            swatch.className = "skin-swatch";
            swatch.dataset.skin = skin.id;
            swatch.setAttribute("aria-hidden", "true");
            const label = document.createElement("span");
            label.textContent = skin.name;
            button.append(swatch, label);
            button.addEventListener("click", () => {
                state.skin = skin.id;
                save();
                render();
            });
            elements.skinOptions.append(button);
        });
    }

    function buildWorldOptions() {
        Object.keys(WORLD_CONFIGS).forEach((worldId) => {
            const world = WORLD_CONFIGS[worldId];
            const button = document.createElement("button");
            button.className = "world-choice";
            button.type = "button";
            button.dataset.world = worldId;
            button.setAttribute("aria-label", `${world.name} world`);
            const icon = document.createElement("span");
            icon.className = "world-icon";
            icon.textContent = world.icon;
            icon.setAttribute("aria-hidden", "true");
            const label = document.createElement("span");
            label.textContent = world.name;
            button.append(icon, label);
            button.addEventListener("click", () => {
                state.world = worldId;
                if (!world.skins.some((skin) => skin.id === state.skin)) {
                    state.skin = world.skins[0].id;
                }
                buildSkinOptions();
                save();
                render();
            });
            elements.worldOptions.append(button);
        });
    }

    function renderWorldOptions() {
        elements.worldOptions.querySelectorAll(".world-choice").forEach((button) => {
            const isSelected = button.dataset.world === state.world;
            button.classList.toggle("is-selected", isSelected);
            button.setAttribute("aria-pressed", String(isSelected));
        });
    }

    function worldUpgradeCost() {
        const upgrade = WORLD_CONFIGS[state.world].upgrade;
        if (!upgrade) return 0;
        const level = state.worldUpgradeLevels[state.world];
        return Math.floor(upgrade.baseCost * Math.pow(upgrade.costScale, level));
    }

    buildSkinOptions();
    buildWorldOptions();

    function upgradeCost() {
        return Math.floor(100 * Math.pow(1.6, state.upgradeLevel));
    }

    function autoClickerCost() {
        return Math.floor(250 * Math.pow(1.65, state.autoClickerLevel));
    }

    function multiplierCost() {
        return Math.floor(2000 * Math.pow(2, state.multiplierLevel));
    }

    function bonusUpgradeCost() {
        return Math.floor(500 * Math.pow(1.8, state.bonusUpgradeLevel));
    }

    function rebirthCost() {
        return REBIRTH_BASE_COST * Math.pow(REBIRTH_COST_SCALE, state.rebirths);
    }

    function clickPower() {
        return (state.upgradeLevel + state.worldUpgradeLevels.earth + 1) *
            (state.multiplierLevel + 1) * (state.rebirths + 1);
    }

    function formatNumber(value) {
        return new Intl.NumberFormat().format(value);
    }

    function save() {
        try {
            localStorage.setItem(SAVE_KEY, JSON.stringify(state));
        } catch (error) {
            console.error("Could not save the clicker game.", error);
        }
    }

    function updateLeaderboard() {
        if (state.playerName) {
            const existing = state.leaderboard.find((entry) => entry.name === state.playerName);
            if (existing) {
                existing.score = Math.max(existing.score, state.lifetimeClicks);
                existing.rebirths = Math.max(existing.rebirths, state.rebirths);
            } else {
                state.leaderboard.push({
                    name: state.playerName,
                    score: state.lifetimeClicks,
                    rebirths: state.rebirths
                });
            }
        }
        state.leaderboard = state.leaderboard
            .filter((entry) => entry && typeof entry.name === "string" && Number.isFinite(entry.score))
            .sort((a, b) => b.score - a.score)
            .slice(0, MAX_LEADERBOARD);
        renderLeaderboard();
    }

    function renameLeaderboardEntry(previousName, nextName) {
        if (!previousName || previousName === nextName) return;
        const previousEntry = state.leaderboard.find((entry) => entry.name === previousName);
        if (!previousEntry) return;

        const nextEntry = state.leaderboard.find((entry) => entry.name === nextName);
        if (nextEntry) {
            nextEntry.score = Math.max(nextEntry.score, previousEntry.score);
            nextEntry.rebirths = Math.max(nextEntry.rebirths, previousEntry.rebirths);
            state.leaderboard = state.leaderboard.filter((entry) => entry !== previousEntry);
        } else {
            previousEntry.name = nextName;
        }
    }

    function renderLeaderboard() {
        elements.leaderboard.replaceChildren();
        if (state.leaderboard.length === 0) {
            const empty = document.createElement("li");
            empty.className = "empty-board";
            empty.textContent = "No players yet — be the first!";
            elements.leaderboard.append(empty);
            return;
        }
        state.leaderboard.forEach((entry, index) => {
            const row = document.createElement("li");
            row.className = "leaderboard-row";
            const rank = document.createElement("span");
            rank.className = "rank";
            rank.textContent = `#${index + 1}`;
            const name = document.createElement("span");
            name.className = "leaderboard-name";
            name.textContent = entry.name;
            const score = document.createElement("span");
            score.className = "leaderboard-score";
            score.textContent = formatNumber(entry.score);
            row.append(rank, name, score);
            elements.leaderboard.append(row);
        });
    }

    function render() {
        const world = WORLD_CONFIGS[state.world];
        const worldUpgrade = world.upgrade;
        const worldUpgradeLevel = worldUpgrade ? state.worldUpgradeLevels[state.world] : 0;
        const nextWorldUpgradeCost = worldUpgrade ? worldUpgradeCost() : 0;
        const power = clickPower();
        const nextUpgradeCost = upgradeCost();
        const nextAutoClickerCost = autoClickerCost();
        const nextMultiplierCost = multiplierCost();
        const nextBonusUpgradeCost = bonusUpgradeCost();
        const nextRebirthCost = rebirthCost();
        elements.score.textContent = formatNumber(state.clicks);
        elements.playerName.textContent = state.playerName || "Guest";
        document.body.dataset.world = state.world;
        elements.clickButton.dataset.skin = state.skin;
        elements.clickIcon.textContent = state.skin === "real-madrid" ? "👑" : "✦";
        elements.power.textContent = formatNumber(power);
        elements.rebirths.textContent = formatNumber(state.rebirths);
        elements.lifetime.textContent = formatNumber(state.lifetimeClicks);
        elements.upgradeDetail.textContent = `Level ${formatNumber(state.upgradeLevel)} · +1 base click per tap`;
        elements.upgradeButton.textContent = `Buy · ${formatNumber(nextUpgradeCost)}`;
        elements.upgradeButton.disabled = !isPlaying || state.clicks < nextUpgradeCost;
        const automaticClicks = (state.autoClickerLevel + state.worldUpgradeLevels.tech) *
            (state.multiplierLevel + 1) * (state.rebirths + 1);
        elements.autoDetail.textContent = `Level ${formatNumber(state.autoClickerLevel)} · +${formatNumber(automaticClicks)} clicks per second`;
        elements.autoButton.textContent = `Buy · ${formatNumber(nextAutoClickerCost)}`;
        elements.autoButton.disabled = !isPlaying || state.clicks < nextAutoClickerCost;
        elements.multiplierDetail.textContent = `Level ${formatNumber(state.multiplierLevel)} · x${formatNumber(state.multiplierLevel + 1)} total power`;
        elements.multiplierButton.textContent = `Buy · ${formatNumber(nextMultiplierCost)}`;
        elements.multiplierButton.disabled = !isPlaying || state.clicks < nextMultiplierCost;
        const bonusBoost = state.bonusUpgradeLevel * 4 + state.worldUpgradeLevels.fantasy * 5;
        elements.bonusDetail.textContent = `Level ${formatNumber(state.bonusUpgradeLevel)} · x${formatNumber(8 + bonusBoost)}–x${formatNumber(15 + bonusBoost)} bonus`;
        elements.bonusButton.textContent = `Buy · ${formatNumber(nextBonusUpgradeCost)}`;
        elements.bonusButton.disabled = !isPlaying || state.clicks < nextBonusUpgradeCost;
        elements.worldUpgradeCard.hidden = !worldUpgrade;
        if (worldUpgrade) {
            elements.worldUpgradeName.textContent = worldUpgrade.name;
            elements.worldUpgradeDetail.textContent = `Level ${formatNumber(worldUpgradeLevel)} · ${worldUpgrade.detail}`;
            elements.worldUpgradeButton.textContent = `Buy · ${formatNumber(nextWorldUpgradeCost)}`;
            elements.worldUpgradeButton.disabled = !isPlaying || state.clicks < nextWorldUpgradeCost;
        }
        elements.rebirthButton.textContent = `Rebirth · ${formatNumber(nextRebirthCost)}`;
        elements.rebirthButton.disabled = !isPlaying || state.clicks < nextRebirthCost;
        elements.rebirthDescription.textContent =
            `Reset clicks and upgrades for a permanent +1x multiplier. All upgrades reset too. Next rebirth: ${formatNumber(state.rebirths + 2)}x total click power.`;
        elements.clickButton.disabled = !isPlaying;
        renderWorldOptions();
        renderSkinOptions();
        renderLeaderboard();
    }

    function addClicks(amount) {
        state.clicks += amount;
        state.lifetimeClicks += amount;
        updateLeaderboard();
        save();
        render();
    }

    elements.clickButton.addEventListener("click", () => {
        if (!isPlaying) return;
        addClicks(clickPower());
        state.clicksUntilBonus -= 1;
        if (state.clicksUntilBonus <= 0) {
            const bonus = clickPower() * (8 + state.bonusUpgradeLevel * 4 +
                state.worldUpgradeLevels.fantasy * 5 + Math.floor(Math.random() * 8));
            state.clicks += bonus;
            state.lifetimeClicks += bonus;
            state.clicksUntilBonus = randomBonusInterval();
            elements.bonusToast.textContent = `✨ Surprise bonus! +${formatNumber(bonus)} clicks`;
            updateLeaderboard();
            window.setTimeout(() => {
                elements.bonusToast.textContent = "";
            }, 2400);
        }
        save();
        render();
    });

    elements.upgradeButton.addEventListener("click", () => {
        if (!isPlaying || state.clicks < upgradeCost()) return;
        state.clicks -= upgradeCost();
        state.upgradeLevel += 1;
        save();
        render();
    });

    elements.autoButton.addEventListener("click", () => {
        if (!isPlaying || state.clicks < autoClickerCost()) return;
        state.clicks -= autoClickerCost();
        state.autoClickerLevel += 1;
        save();
        render();
    });

    elements.multiplierButton.addEventListener("click", () => {
        if (!isPlaying || state.clicks < multiplierCost()) return;
        state.clicks -= multiplierCost();
        state.multiplierLevel += 1;
        save();
        render();
    });

    elements.bonusButton.addEventListener("click", () => {
        if (!isPlaying || state.clicks < bonusUpgradeCost()) return;
        state.clicks -= bonusUpgradeCost();
        state.bonusUpgradeLevel += 1;
        save();
        render();
    });

    elements.worldUpgradeButton.addEventListener("click", () => {
        const upgrade = WORLD_CONFIGS[state.world].upgrade;
        const cost = worldUpgradeCost();
        if (!isPlaying || !upgrade || state.clicks < cost) return;
        state.clicks -= cost;
        state.worldUpgradeLevels[state.world] += 1;
        save();
        render();
    });

    elements.rebirthButton.addEventListener("click", () => {
        if (!isPlaying || state.clicks < rebirthCost()) return;
        state.clicks = 0;
        state.upgradeLevel = 0;
        state.autoClickerLevel = 0;
        state.multiplierLevel = 0;
        state.bonusUpgradeLevel = 0;
        state.worldUpgradeLevels = { earth: 0, fantasy: 0, tech: 0 };
        state.rebirths += 1;
        save();
        render();
    });

    elements.form.addEventListener("submit", (event) => {
        event.preventDefault();
        const name = elements.nameInput.value.trim();
        if (!name) {
            elements.nameError.textContent = "Please enter a player name to start.";
            elements.nameInput.focus();
            return;
        }
        const nextName = name.slice(0, 18);
        renameLeaderboardEntry(state.playerName, nextName);
        state.playerName = nextName;
        isPlaying = true;
        elements.overlay.hidden = true;
        updateLeaderboard();
        save();
        render();
    });

    elements.nameInput.addEventListener("input", () => {
        elements.nameError.textContent = "";
    });

    window.setInterval(() => {
        const automaticClicks = (state.autoClickerLevel + state.worldUpgradeLevels.tech) *
            (state.multiplierLevel + 1) * (state.rebirths + 1);
        if (!isPlaying || automaticClicks === 0) return;
        addClicks(automaticClicks);
    }, 1000);

    elements.nameInput.value = state.playerName;
    updateLeaderboard();
    render();
    elements.nameInput.focus();
})();