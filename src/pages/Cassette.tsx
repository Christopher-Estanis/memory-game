import React, {
  useState,
  useEffect,
  useCallback,
  useRef,
  CSSProperties,
  FC,
} from 'react';

// ============================================================
//  ①  FOTOS DA LARISSA — coloque as 8 URLs aqui
// ============================================================
const PHOTO_URLS: string[] = [
  '/fotos/larissa1.jpeg',
  '/fotos/larissa2.png',
  '/fotos/larissa3.png',
  '/fotos/larissa4.png',
  '/fotos/larissa5.png',
  '/fotos/larissa6.jpeg',
  '/fotos/larissa7.jpeg',
  '/fotos/larissa8.jpg',
];

// ============================================================
//  ②  MÚSICA DE FUNDO — caminho do seu arquivo .mp3
//      Coloque o arquivo em /public/musica/larissa.mp3
// ============================================================
const MUSIC_SRC = '/musica/mix.mp3';

// ============================================================
//  ③  CARTINHA DE ANIVERSÁRIO — edite as linhas aqui 💖
// ============================================================
const LETTER_LINES: string[] = [
  'Minha Lari,',
  '',
  'Feliz aniversário, Bruxinha! 🎂✨',
  '',
  'Hoje se passa mais um ano de sua vida... Está mais experiente, mais sábia, mais leve... E mais linda, claro. kk',
  'venho aqui, com muita gratidão agradecer por você ser do jeitinho que é, dedicada ao máximo, olhando cada detalhe, se importando com cada um ao seu redor, sempre acabo lembrando de momentos como você explicando ponto a ponto para thais, com tantas dúvidas e você com paciencia e carinho, tudo para que ela possa evoluir... ou quando você se dedica em preparar algo para o huguinho como a viagem para o parque de dinossauros, ele ficando todo feliz para ir... Você é uma pessoa tão incrível, tão cheia de luz, tão você...',
  'E é por isso que eu tenho esse carinho por ti, por ser essa pessoa tão maravilhosa, tão cheia de luz, tão dedicada, tão carinhosa, tão atenciosa, tão você... E é por isso que eu quis fazer esse joguinho para você, mostrar um pouco do carinho que tenho pra ti e o quanto eu sou grato por você existir. Espero que você goste, e que cada carta que você virar te lembre um pouquinho do quanto tu é especial.',
  'Essa musica que toca no fundo é uma mistura de músicas que me lembram você, talvez não sejam a melhor vibe para esse jogo Kkk. Espero que goste também.',
  '',
  'Obrigado por existir, por ser essa bruxa',
  'maravilhosa que encanta a vida de cada um ao seu redor.',
  '',
  'Com todo o amor e respeito do universo,',
  'Christopher 💖',
];

// ─────────────────────────────────────────────────────────────
const TOTAL_PAIRS: number = PHOTO_URLS.length;
const MYSTIC_ICONS: string[] = ['🌙', '⚡', '🔮', '🌹', '✨', '🕯️', '⭐', '🦋'];

// ─── Paleta ──────────────────────────────────────────────────
const C = {
  bg:         '#08030f',
  pink:       '#f72585',
  pinkL:      '#ff6eb4',
  pinkD:      '#a0195a',
  pinkGlow:   'rgba(247,37,133,0.45)',
  pinkFaint:  'rgba(247,37,133,0.12)',
  purple:     '#7209b7',
  purpleL:    '#b26cf7',
  purpleGlow: 'rgba(114,9,183,0.35)',
  indigo:     '#3a0ca3',
  gold:       '#f5c842',
  white:      '#fff0fb',
  muted:      'rgba(255,180,220,0.55)',
  mutedFaint: 'rgba(255,180,220,0.18)',
};

// ─── Types ───────────────────────────────────────────────────
type Scene = 'intro' | 'transitioning' | 'game';

interface CardData {
  id: number;
  pairId: number;
  backIcon: string;   // ícone aleatório do verso — não revela o par
  flipped: boolean;
  matched: boolean;
  noMatch: boolean;
}

interface StarData {
  id: number; x: number; y: number; size: number;
  opacity: number; duration: number; delay: number; color: string;
}

interface FloatIconData {
  id: number; x: number; size: number; duration: number; delay: number; icon: string;
}

interface ScrewPosition {
  top?: number; bottom?: number; left?: number; right?: number;
}

// ─── Utils ───────────────────────────────────────────────────
function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function formatTime(s: number): string {
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

function randomIcon(): string {
  return MYSTIC_ICONS[Math.floor(Math.random() * MYSTIC_ICONS.length)];
}

function createDeck(): CardData[] {
  const pairs = Array.from({ length: TOTAL_PAIRS }, (_, i) => i);
  return shuffle([...pairs, ...pairs]).map((pairId, idx) => ({
    id: idx,
    pairId,
    backIcon: randomIcon(), // totalmente aleatório — não dá pista do par
    flipped: false,
    matched: false,
    noMatch: false,
  }));
}

// ─── CSS global ──────────────────────────────────────────────
const GLOBAL_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600;700&family=Raleway:ital,wght@0,300;0,400;0,500;1,400&display=swap');

  @keyframes twinkle {
    0%,100% { opacity:.15; transform:scale(1); }
    50%     { opacity:1;   transform:scale(1.5); }
  }
  @keyframes floatIcon {
    0%   { transform:translateY(110vh) rotate(0deg) scale(.7);   opacity:0; }
    5%   { opacity:.65; }
    95%  { opacity:.45; }
    100% { transform:translateY(-12vh) rotate(360deg) scale(1.1); opacity:0; }
  }
  @keyframes orbPulse {
    0%,100% { transform:translate(-50%,-50%) scale(1);   opacity:.6; }
    50%     { transform:translate(-50%,-52%) scale(1.1); opacity:1;  }
  }
  @keyframes spinReel { to { transform:rotate(360deg); } }
  @keyframes cassShine {
    0%,100% { transform:translateX(-130%); }
    50%     { transform:translateX(230%);  }
  }
  @keyframes shakeCard {
    0%,100% { transform:rotateY(180deg) translateX(0);   }
    25%     { transform:rotateY(180deg) translateX(-8px); }
    75%     { transform:rotateY(180deg) translateX(8px);  }
  }
  @keyframes matchPop {
    0%   { transform:rotateY(180deg) scale(1);    }
    40%  { transform:rotateY(180deg) scale(1.13); }
    100% { transform:rotateY(180deg) scale(1);    }
  }
  @keyframes heartbeat {
    0%,100% { transform:scale(1);    }
    50%     { transform:scale(1.22); }
  }
  @keyframes confettiFall {
    0%   { transform:translateY(-20px) rotate(0deg);   opacity:1; }
    100% { transform:translateY(110vh) rotate(720deg); opacity:0; }
  }
  @keyframes runeRotate    { to { transform:rotate(360deg);  } }
  @keyframes runeRotateRev { to { transform:rotate(-360deg); } }
  @keyframes glowPink {
    0%,100% { box-shadow:0 0 18px ${C.pinkGlow}, 0 0 45px ${C.purpleGlow}; }
    50%     { box-shadow:0 0 36px ${C.pink}77,   0 0 80px ${C.purple}55;   }
  }
  @keyframes titleShimmer {
    0%,100% { text-shadow:0 0 12px ${C.pink}aa, 0 0 35px ${C.purple}77;  }
    50%     { text-shadow:0 0 24px ${C.pinkL},   0 0 60px ${C.purpleL}99; }
  }
  @keyframes cardSlideDown {
    0%   { transform:translateY(-130%) rotate(-5deg); opacity:0; }
    65%  { transform:translateY(6%)    rotate(1deg);  opacity:1; }
    80%  { transform:translateY(-2%)   rotate(-.4deg);}
    100% { transform:translateY(0%)    rotate(0deg);  opacity:1; }
  }
  @keyframes sealPop {
    0%   { transform:scale(0) rotate(-20deg); opacity:0; }
    70%  { transform:scale(1.2) rotate(5deg); opacity:1; }
    100% { transform:scale(1)   rotate(0deg); opacity:1; }
  }
  @keyframes btnSlideUp {
    0%   { transform:translateY(40px); opacity:0; }
    100% { transform:translateY(0);    opacity:1; }
  }
  @keyframes flicker {
    0%,100% { opacity:1;  }
    40%     { opacity:.6; }
    70%     { opacity:.9; }
  }
  @keyframes musicGlow {
    0%,100% { box-shadow:0 0 10px ${C.pinkGlow}; }
    50%     { box-shadow:0 0 22px ${C.pink}88, 0 0 40px ${C.purple}55; }
  }
`;

// ─── Starfield ───────────────────────────────────────────────
const Starfield: FC = () => {
  const stars = useRef<StarData[]>(
    Array.from({ length: 160 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 2.8 + 0.4,
      opacity: Math.random() * 0.7 + 0.15,
      duration: Math.random() * 4 + 2,
      delay: Math.random() * 6,
      color: i % 6 === 0 ? C.pinkL : i % 4 === 0 ? C.purpleL : i % 7 === 0 ? C.gold : C.white,
    }))
  ).current;

  return (
    <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0 }}>
      {stars.map(s => (
        <div key={s.id} style={{
          position: 'absolute',
          left: `${s.x}%`, top: `${s.y}%`,
          width: s.size, height: s.size,
          borderRadius: '50%',
          background: s.color,
          opacity: s.opacity,
          animation: `twinkle ${s.duration}s ${s.delay}s ease-in-out infinite`,
          boxShadow: `0 0 ${s.size * 2}px ${s.color}`,
        }} />
      ))}
    </div>
  );
};

// ─── Ambient orbs ─────────────────────────────────────────────
const AmbientOrbs: FC = () => (
  <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0 }}>
    <div style={{ position: 'absolute', width: 600, height: 600, borderRadius: '50%', background: `radial-gradient(circle,${C.pink}1a 0%,transparent 70%)`, top: '15%', left: '5%', transform: 'translate(-50%,-50%)', animation: 'orbPulse 9s ease-in-out infinite' }} />
    <div style={{ position: 'absolute', width: 500, height: 500, borderRadius: '50%', background: `radial-gradient(circle,${C.purple}22 0%,transparent 70%)`, bottom: '10%', right: '0%', transform: 'translate(-50%,-50%)', animation: 'orbPulse 11s 2s ease-in-out infinite' }} />
    <div style={{ position: 'absolute', width: 300, height: 300, borderRadius: '50%', background: `radial-gradient(circle,${C.indigo}33 0%,transparent 70%)`, top: '55%', left: '55%', transform: 'translate(-50%,-50%)', animation: 'orbPulse 7s 1s ease-in-out infinite' }} />
    <div style={{ position: 'absolute', width: 200, height: 200, borderRadius: '50%', background: `radial-gradient(circle,${C.gold}11 0%,transparent 70%)`, top: '30%', right: '20%', transform: 'translate(-50%,-50%)', animation: 'orbPulse 5s 3s ease-in-out infinite' }} />
  </div>
);

// ─── Floating icons ───────────────────────────────────────────
const FloatingIcons: FC = () => {
  const icons = useRef<FloatIconData[]>(
    Array.from({ length: 16 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      size: Math.random() * 16 + 10,
      duration: Math.random() * 16 + 12,
      delay: Math.random() * 14,
      icon: ['🌙','⚡','🔮','🌹','✨','🕯️','⭐','🦋','🌸','💫','🪄','🌑','🌺','🔯','💎','🌟'][i],
    }))
  ).current;

  return (
    <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 1 }}>
      {icons.map(f => (
        <div key={f.id} style={{
          position: 'absolute', left: `${f.x}%`, bottom: '-40px',
          fontSize: f.size, opacity: 0,
          animation: `floatIcon ${f.duration}s ${f.delay}s linear infinite`,
          filter: `drop-shadow(0 0 8px ${C.pink}99)`,
        }}>{f.icon}</div>
      ))}
    </div>
  );
};

// ─── Confetti ────────────────────────────────────────────────
interface ConfettiProps { active: boolean; }
const Confetti: FC<ConfettiProps> = ({ active }) => {
  const [pieces, setPieces] = useState<Array<{ id: number; left: number; color: string; duration: number; delay: number; round: boolean }>>([]);

  useEffect(() => {
    if (!active) { setPieces([]); return; }
    const colors = [C.pink, C.pinkL, C.gold, C.purpleL, '#fff', '#ffc8e8', '#e040fb', C.pinkD];
    setPieces(Array.from({ length: 100 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      color: colors[Math.floor(Math.random() * colors.length)],
      duration: Math.random() * 2 + 1.5,
      delay: Math.random() * 1.5,
      round: Math.random() > 0.5,
    })));
    const t = setTimeout(() => setPieces([]), 5000);
    return () => clearTimeout(t);
  }, [active]);

  return (
    <>
      {pieces.map(p => (
        <div key={p.id} style={{
          position: 'fixed', left: `${p.left}%`, top: '-10px',
          width: 8, height: 8, borderRadius: p.round ? '50%' : 2,
          background: p.color,
          animation: `confettiFall ${p.duration}s ${p.delay}s linear forwards`,
          pointerEvents: 'none', zIndex: 999,
          boxShadow: `0 0 8px ${p.color}`,
        }} />
      ))}
    </>
  );
};

// ─── Music Button ─────────────────────────────────────────────
// MusicButton inline in CassetteIntro and MiniPlayer


// ─── Cassete intro ────────────────────────────────────────────
interface CassetteIntroProps { onPlay: () => void; slideUp: boolean; playing: boolean; onToggle: () => void; }
const screwPositions: ScrewPosition[] = [
  { top: 9, left: 9 }, { top: 9, right: 9 },
  { bottom: 9, left: 9 }, { bottom: 9, right: 9 },
];

const CassetteIntro: FC<CassetteIntroProps> = ({ onPlay, slideUp, playing, onToggle }) => {
  const [hov, setHov] = useState(false);
  const [hovMus, setHovMus] = useState(false);
  return (
    <div style={{
      position: 'fixed', inset: 0,
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      zIndex: 10, gap: 32,
      transition: 'transform 0.9s cubic-bezier(0.4,0,0.2,1), opacity 0.5s ease',
      transform: slideUp ? 'translateY(-115vh)' : 'translateY(0)',
      opacity: slideUp ? 0 : 1,
      pointerEvents: slideUp ? 'none' : 'all',
    }}>
      {/* Título */}
      <div style={{ textAlign: 'center', userSelect: 'none' }}>
        <div style={{ fontFamily: 'Cinzel,serif', fontSize: 11, letterSpacing: 6, color: C.pinkL, textTransform: 'uppercase', marginBottom: 6, animation: 'titleShimmer 3s ease-in-out infinite' }}>
          ✦ As Memórias de ✦
        </div>
        <div style={{ fontFamily: 'Cinzel,serif', fontSize: 30, fontWeight: 700, letterSpacing: 4, color: C.white, animation: 'titleShimmer 3s .5s ease-in-out infinite' }}>
          Larissa
        </div>
        <div style={{ fontFamily: 'Raleway,sans-serif', fontSize: 11, color: C.muted, letterSpacing: 3, marginTop: 4 }}>
          🌙 um feitiço de amor 🌙
        </div>
      </div>

      {/* Cassete */}
      <div style={{ width: 294, height: 180, background: 'linear-gradient(145deg,#1a0530,#0a011a)', borderRadius: 14, position: 'relative', border: `2px solid ${C.pink}66`, animation: 'glowPink 3.5s ease-in-out infinite' }}>
        {screwPositions.map((pos, i) => (
          <div key={i} style={{ position: 'absolute', ...pos, width: 13, height: 13, background: '#0d0020', borderRadius: '50%', border: `1px solid ${C.pinkL}44`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 9, color: `${C.pink}88` }}>✦</div>
        ))}
        <div style={{ position: 'absolute', top: 22, left: 26, right: 26, bottom: 32, background: 'linear-gradient(135deg,#3b0a4f,#1a0335)', borderRadius: 7, overflow: 'hidden', border: `1px solid ${C.pink}33` }}>
          <div style={{ height: 5, background: `linear-gradient(90deg,${C.pinkD},${C.pink},${C.purpleL},${C.pink},${C.pinkD})`, position: 'relative', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(90deg,transparent,rgba(255,255,255,0.45),transparent)', animation: 'cassShine 2.8s infinite' }} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-around', alignItems: 'center', padding: '7px 12px', background: 'rgba(0,0,0,0.6)', margin: 4, borderRadius: 4, height: 62 }}>
            {[0, 1].map(r => (
              <div key={r} style={{ width: 40, height: 40, background: '#05000e', borderRadius: '50%', border: `2px solid ${C.pink}44`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div style={{ width: 30, height: 30, background: `radial-gradient(circle,${C.purple}99 15%,#0e0125 100%)`, borderRadius: '50%', border: `1px solid ${C.pinkL}44`, display: 'flex', alignItems: 'center', justifyContent: 'center', animation: 'spinReel 2.2s linear infinite' }}>
                  <div style={{ width: 8, height: 8, background: C.pinkL, borderRadius: '50%', opacity: .8 }} />
                </div>
              </div>
            ))}
          </div>
          <div
            onClick={onToggle}
            onMouseEnter={() => setHovMus(true)}
            onMouseLeave={() => setHovMus(false)}
            style={{ background: hovMus ? `linear-gradient(135deg,${C.pink}55,${C.purple}44)` : `linear-gradient(135deg,${C.pinkD}cc,${C.purple}99)`, margin: '2px 4px', borderRadius: 3, padding: '4px 8px', textAlign: 'center', position: 'relative', overflow: 'hidden', border: `1px solid ${C.pinkL}33`, cursor: 'pointer', transition: 'background .2s', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
            <span style={{ fontSize: 13 }}>{playing ? '⏸' : '▶'}</span>
            <span style={{ fontSize: 9, fontWeight: 700, color: C.white, letterSpacing: 2.5, fontFamily: 'Cinzel,serif' }}>MIXTAPE LARISSA</span>
            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(90deg,transparent,rgba(255,255,255,0.18),transparent)', animation: 'cassShine 4s 1s infinite', pointerEvents: 'none' }} />
          </div>
        </div>
        <div style={{ position: 'absolute', bottom: 9, left: 32, right: 32, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ width: 16, height: 16, background: '#04000c', borderRadius: '50%', border: `1px solid ${C.pink}44`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ width: 8, height: 2, background: `${C.pink}66` }} />
          </div>
          {[0, 1].map(i => (
            <div key={i} style={{ width: 22, height: 11, background: '#030009', borderRadius: '10px 10px 0 0', border: `1px solid ${C.pink}33`, borderBottom: 'none' }}>
              <div style={{ margin: '2px 3px 0', height: '70%', background: '#020006', borderRadius: '8px 8px 0 0' }} />
            </div>
          ))}
        </div>
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '45%', background: 'linear-gradient(to bottom,rgba(255,100,180,0.05),transparent)', borderRadius: '14px 14px 0 0', pointerEvents: 'none' }} />
      </div>

      {/* Botão */}
      <button
        onClick={onPlay}
        onMouseEnter={() => setHov(true)}
        onMouseLeave={() => setHov(false)}
        style={{
          background: hov ? `linear-gradient(135deg,${C.pink},${C.purple})` : `linear-gradient(135deg,${C.pinkD},${C.pink})`,
          border: `1.5px solid ${C.pinkL}55`, borderRadius: 40,
          padding: '14px 38px', color: C.white, fontFamily: 'Cinzel,serif',
          fontSize: 12, fontWeight: 700, letterSpacing: 3, cursor: 'pointer',
          boxShadow: hov ? `0 6px 36px ${C.pink}aa,0 0 60px ${C.purple}66` : `0 4px 22px ${C.pinkGlow},0 0 40px ${C.purpleGlow}`,
          transform: hov ? 'scale(1.07) translateY(-2px)' : 'scale(1)',
          transition: 'all .22s ease', textTransform: 'uppercase',
        }}
      >🪄 Abrir o Livro de Memórias</button>

      <div style={{ display: 'flex', gap: 14, opacity: .3 }}>
        {['✦', '⚡', '🌙', '⚡', '✦'].map((r, i) => (
          <span key={i} style={{ color: C.pinkL, fontSize: 13 }}>{r}</span>
        ))}
      </div>
    </div>
  );
};

// ─── Mini Player ─────────────────────────────────────────────
interface MiniPlayerProps { matched: number; onRestart: () => void; playing: boolean; onToggle: () => void; }
const MiniPlayer: FC<MiniPlayerProps> = ({ matched, onRestart, playing, onToggle }) => {
  const [hov, setHov] = useState(false);
  const [hovMus, setHovMus] = useState(false);
  const progress = (matched / TOTAL_PAIRS) * 100;
  const status =
    matched === TOTAL_PAIRS ? '✨ Todos os feitiços revelados!'
    : matched > 0 ? `🌹 ${matched} par${matched > 1 ? 'es' : ''} encontrado${matched > 1 ? 's' : ''}!`
    : '🔮 Encontre todos os pares mágicos';

  return (
    <div style={{ width: '100%', maxWidth: 600, background: 'linear-gradient(135deg,rgba(12,2,30,0.95),rgba(25,3,50,0.92))', backdropFilter: 'blur(12px)', borderBottom: `1.5px solid ${C.pink}55`, padding: '10px 18px', display: 'flex', alignItems: 'center', gap: 14, position: 'sticky', top: 0, zIndex: 20, boxShadow: `0 4px 28px rgba(0,0,0,.7),0 1px 0 ${C.pinkGlow}`, flexShrink: 0 }}>
      {/* Mini cassete — clicável para play/pause */}
      <div
        onClick={onToggle}
        onMouseEnter={() => setHovMus(true)}
        onMouseLeave={() => setHovMus(false)}
        title={playing ? 'Pausar música' : 'Tocar música'}
        style={{ width: 68, height: 42, flexShrink: 0, background: 'linear-gradient(135deg,#1a0530,#080118)', borderRadius: 5, border: `1.5px solid ${hovMus ? C.pink : C.pink + '55'}`, position: 'relative', overflow: 'hidden', boxShadow: hovMus ? `0 0 22px ${C.pinkGlow}` : `0 0 14px ${C.pinkGlow}`, cursor: 'pointer', transition: 'border-color .2s, box-shadow .2s' }}>
        <div style={{ position: 'absolute', inset: '3px 5px', background: `linear-gradient(135deg,${C.pinkD}cc,${C.purple}88)`, borderRadius: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-around' }}>
          {[0, 1].map(i => (
            <div key={i} style={{ width: 14, height: 14, background: '#03000a', borderRadius: '50%', border: `1px solid ${C.pink}55`, display: 'flex', alignItems: 'center', justifyContent: 'center', animation: playing ? 'spinReel 1.6s linear infinite' : 'none' }}>
              <div style={{ width: 5, height: 5, background: C.pinkL, borderRadius: '50%', opacity: .75 }} />
            </div>
          ))}
        </div>
        {/* Ícone play/pause overlay */}
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: hovMus ? 1 : 0, transition: 'opacity .2s', background: 'rgba(0,0,0,0.45)', fontSize: 18 }}>
          {playing ? '⏸' : '▶'}
        </div>
      </div>

      {/* Info */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: C.pinkL, letterSpacing: 2.5, fontFamily: 'Cinzel,serif', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>🌙 MIXTAPE LARISSA</div>
        <div style={{ fontSize: 11, color: C.muted, marginTop: 2, fontFamily: 'Raleway,sans-serif' }}>{status}</div>
        <div style={{ width: '100%', height: 3, background: `${C.pink}15`, borderRadius: 2, marginTop: 5, overflow: 'hidden' }}>
          <div style={{ height: '100%', background: `linear-gradient(90deg,${C.pink},${C.purpleL})`, borderRadius: 2, width: `${progress}%`, transition: 'width .6s ease', boxShadow: `0 0 10px ${C.pink}` }} />
        </div>
      </div>

      {/* Reiniciar */}
      <button onClick={onRestart} onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)} title="Reiniciar" style={{ width: 34, height: 34, borderRadius: '50%', border: hov ? `1.5px solid ${C.pink}` : `1.5px solid ${C.mutedFaint}`, background: hov ? `${C.pink}22` : 'rgba(255,255,255,0.04)', color: hov ? C.pink : C.muted, cursor: 'pointer', fontSize: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all .15s', boxShadow: hov ? `0 0 14px ${C.pinkGlow}` : 'none', fontFamily: 'monospace' }}>↺</button>
    </div>
  );
};

// ─── Score Panel ─────────────────────────────────────────────
interface ScorePanelProps { attempts: number; matched: number; time: number; }
const ScorePanel: FC<ScorePanelProps> = ({ attempts, matched, time }) => (
  <div style={{ width: '100%', maxWidth: 600, padding: '10px 16px', display: 'flex', justifyContent: 'space-around', alignItems: 'center', flexShrink: 0 }}>
    {[
      { label: 'Feitiços', value: String(attempts).padStart(2, '0'), icon: '⚡' },
      { label: 'Pares',    value: `${matched}/${TOTAL_PAIRS}`,        icon: '🌹' },
      { label: 'Tempo',    value: formatTime(time),                    icon: '🕯️' },
    ].map(item => (
      <div key={item.label} style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 15, marginBottom: 2 }}>{item.icon}</div>
        <div style={{ fontSize: 9, color: C.muted, letterSpacing: 2.5, textTransform: 'uppercase', fontFamily: 'Cinzel,serif' }}>{item.label}</div>
        <div style={{ fontSize: 20, fontWeight: 700, color: C.pinkL, fontFamily: 'Cinzel,monospace', textShadow: `0 0 14px ${C.pink}aa` }}>{item.value}</div>
      </div>
    ))}
  </div>
);

// ─── Memory Card ─────────────────────────────────────────────
interface MemCardProps { card: CardData; onClick: (id: number) => void; }
const MemCard: FC<MemCardProps> = ({ card, onClick }) => {
  const { id, pairId, backIcon, flipped, matched, noMatch } = card;
  const url  = PHOTO_URLS[pairId];
  const isRevealed = flipped || matched;

  const innerStyle: CSSProperties = {
    width: '100%', height: '100%', position: 'relative',
    transformStyle: 'preserve-3d',
    transition: 'transform .55s cubic-bezier(0.4,0,0.2,1)',
    borderRadius: 12,
    transform: isRevealed ? 'rotateY(180deg)' : 'rotateY(0deg)',
    animation: noMatch ? 'shakeCard .45s ease' : matched ? 'matchPop .4s ease' : 'none',
  };

  const faceBase: CSSProperties = {
    position: 'absolute', inset: 0, borderRadius: 12,
    backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden',
    display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden',
  };

  return (
    <div onClick={() => onClick(id)} style={{ aspectRatio: '3/4', perspective: 700, cursor: matched ? 'default' : 'pointer' }}>
      <div style={innerStyle}>
        {/* VERSO */}
        <div style={{ ...faceBase, background: 'linear-gradient(145deg,#1c0538,#0a011e)', border: `1.5px solid ${C.pink}55`, boxShadow: `0 0 14px ${C.pinkGlow},inset 0 0 20px ${C.purple}22` }}>
          <div style={{ position: 'absolute', inset: 0, backgroundImage: `repeating-linear-gradient(45deg,${C.pink}08 0,${C.pink}08 1px,transparent 1px,transparent 11px),repeating-linear-gradient(-45deg,${C.purple}08 0,${C.purple}08 1px,transparent 1px,transparent 11px)` }} />
          <div style={{ width: '72%', height: '72%', borderRadius: '50%', border: `1px solid ${C.pink}33`, position: 'absolute', animation: 'runeRotate 10s linear infinite' }} />
          <div style={{ width: '52%', height: '52%', borderRadius: '50%', border: `1px dashed ${C.purpleL}44`, position: 'absolute', animation: 'runeRotateRev 7s linear infinite' }} />
          <span style={{ fontSize: 'clamp(18px,4vw,26px)', filter: `drop-shadow(0 0 10px ${C.pink}) drop-shadow(0 0 20px ${C.purple})`, zIndex: 1 }}>{backIcon}</span>
        </div>

        {/* FRENTE */}
        <div style={{ ...faceBase, transform: 'rotateY(180deg)', background: 'linear-gradient(145deg,#130228,#060012)', border: matched ? `2px solid ${C.pink}` : `1.5px solid ${C.pink}33`, boxShadow: matched ? `0 0 24px ${C.pink}aa,0 0 50px ${C.purple}66` : `0 0 10px ${C.pinkGlow}`, transition: 'border-color .3s,box-shadow .3s' }}>
          {url ? (
            <img src={url} alt="Larissa" loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', borderRadius: 10 }} />
          ) : (
            <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: `linear-gradient(145deg,#220540,#0c0125)`, gap: 5, padding: 8 }}>
              <span style={{ fontSize: 22, filter: `drop-shadow(0 0 10px ${C.pink})` }}>🌹</span>
              <div style={{ fontSize: 18, fontWeight: 700, color: C.pinkL, fontFamily: 'Cinzel,serif', textShadow: `0 0 14px ${C.pink}` }}>{pairId + 1}</div>
              <div style={{ fontSize: 8, letterSpacing: 2.5, textTransform: 'uppercase', fontFamily: 'Cinzel,serif', color: C.muted }}>Larissa</div>
            </div>
          )}
          {matched && <div style={{ position: 'absolute', inset: 0, borderRadius: 10, background: `linear-gradient(135deg,${C.pink}20,transparent 55%,${C.purple}20)`, pointerEvents: 'none' }} />}
        </div>
      </div>
    </div>
  );
};

// ─── Birthday Letter Card ─────────────────────────────────────
interface LetterCardProps {
  visible: boolean;
  attempts: number;
  time: number;
  onRestart: () => void;
}

const LetterCard: FC<LetterCardProps> = ({ visible, attempts, time, onRestart }) => {
  const [linesShown, setLinesShown] = useState<boolean[]>([]);
  const [hovBtn, setHovBtn] = useState(false);

  useEffect(() => {
    if (!visible) { setLinesShown([]); return; }
    // Revela cada linha com delay cascata
    LETTER_LINES.forEach((_, i) => {
      setTimeout(() => {
        setLinesShown(prev => {
          const next = [...prev];
          next[i] = true;
          return next;
        });
      }, 1000 + i * 130);
    });
  }, [visible]);

  if (!visible) return null;

  return (
    <div style={{
      position: 'fixed', inset: 0,
      background: 'rgba(4,0,14,0.9)',
      backdropFilter: 'blur(10px)',
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'flex-start',
      zIndex: 300, overflowY: 'auto',
      padding: '28px 16px 50px',
    }}>

      {/* ── Carta principal descendo ── */}
      <div style={{
        width: '100%', maxWidth: 420,
        background: 'linear-gradient(158deg,#1e0535 0%,#0f0228 100%)',
        borderRadius: 18,
        border: `1.5px solid ${C.pink}66`,
        boxShadow: `0 0 60px ${C.pinkGlow}, 0 0 120px ${C.purpleGlow}, inset 0 0 50px rgba(114,9,183,0.08)`,
        padding: '36px 30px 28px',
        position: 'relative', overflow: 'visible',
        animation: 'cardSlideDown 1.1s cubic-bezier(0.22,1,0.36,1) forwards',
      }}>

        {/* Textura de fundo da carta */}
        <div style={{
          position: 'absolute', inset: 0, borderRadius: 18, pointerEvents: 'none', overflow: 'hidden',
          backgroundImage: `
            repeating-linear-gradient(45deg,${C.pink}05 0,${C.pink}05 1px,transparent 1px,transparent 14px),
            repeating-linear-gradient(-45deg,${C.purple}05 0,${C.purple}05 1px,transparent 1px,transparent 14px)
          `,
        }} />

        {/* Velas decorativas */}
        <div style={{ position: 'absolute', top: 14, right: 18, fontSize: 22, animation: 'flicker 1.6s ease-in-out infinite' }}>🕯️</div>
        <div style={{ position: 'absolute', top: 14, left: 18, fontSize: 22, animation: 'flicker 1.6s .5s ease-in-out infinite' }}>🕯️</div>

        {/* Lacre / Selo animado */}
        <div style={{
          width: 64, height: 64, borderRadius: '50%',
          margin: '0 auto 22px',
          background: `radial-gradient(circle,${C.pink}dd,${C.pinkD})`,
          border: `2px solid ${C.pinkL}77`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 28,
          boxShadow: `0 0 24px ${C.pinkGlow}, 0 0 50px ${C.purple}44`,
          animation: 'sealPop .75s .4s cubic-bezier(0.22,1,0.36,1) both',
          position: 'relative', zIndex: 1,
        }}>💖</div>

        {/* Linhas da carta com reveal em cascata */}
        <div style={{ position: 'relative', zIndex: 1 }}>
          {LETTER_LINES.map((line, i) => {
            const isEmpty = line === '';
            const isGreeting = i === 0;
            const isSignature = line.startsWith('Com') || line.startsWith('Seu');
            return (
              <div key={i} style={{
                fontFamily: isGreeting ? 'Cinzel,serif' : 'Raleway,sans-serif',
                fontSize: isGreeting ? 15 : 13.5,
                fontWeight: isGreeting ? 700 : 400,
                fontStyle: isSignature ? 'italic' : 'normal',
                color: isGreeting ? C.pinkL : isEmpty ? 'transparent' : C.white,
                lineHeight: isEmpty ? '0.65' : 1.8,
                marginBottom: isEmpty ? 2 : 0,
                opacity: linesShown[i] ? 1 : 0,
                transform: linesShown[i] ? 'translateY(0)' : 'translateY(8px)',
                transition: 'opacity .45s ease, transform .45s ease',
                textShadow: isGreeting ? `0 0 14px ${C.pink}88` : 'none',
                userSelect: 'none',
              }}>
                {line || '\u00A0'}
              </div>
            );
          })}
        </div>

        {/* Stats discretos */}
        <div style={{
          marginTop: 22, paddingTop: 14,
          borderTop: `1px solid ${C.pink}22`,
          display: 'flex', justifyContent: 'center', gap: 28,
          position: 'relative', zIndex: 1,
        }}>
          {[
            { icon: '⏱', val: formatTime(time), label: 'tempo' },
            { icon: '⚡', val: String(attempts), label: 'feitiços' },
          ].map(s => (
            <div key={s.label} style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 13 }}>{s.icon}</div>
              <div style={{ fontSize: 16, fontWeight: 700, color: C.pinkL, fontFamily: 'Cinzel,serif' }}>{s.val}</div>
              <div style={{ fontSize: 9, color: C.muted, letterSpacing: 2, textTransform: 'uppercase', fontFamily: 'Cinzel,serif' }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Botão jogar novamente ── */}
      <button
        onClick={onRestart}
        onMouseEnter={() => setHovBtn(true)}
        onMouseLeave={() => setHovBtn(false)}
        style={{
          marginTop: 28,
          background: hovBtn
            ? `linear-gradient(135deg,${C.pink},${C.purple})`
            : `linear-gradient(135deg,${C.pinkD},${C.pink})`,
          border: `1.5px solid ${C.pinkL}55`,
          borderRadius: 40, padding: '14px 38px',
          color: C.white, fontFamily: 'Cinzel,serif',
          fontSize: 12, fontWeight: 700, cursor: 'pointer',
          letterSpacing: 3, textTransform: 'uppercase',
          boxShadow: hovBtn
            ? `0 6px 36px ${C.pink}aa,0 0 60px ${C.purple}66`
            : `0 4px 22px ${C.pinkGlow}`,
          transform: hovBtn ? 'scale(1.06) translateY(-2px)' : 'scale(1)',
          transition: 'all .22s ease',
          animation: 'btnSlideUp .8s 1.2s cubic-bezier(0.22,1,0.36,1) both',
        }}
      >
        🔮 Lançar Novamente
      </button>

      {/* Runas decorativas */}
      <div style={{ marginTop: 20, display: 'flex', gap: 12, opacity: .3, animation: 'btnSlideUp .8s 1.5s both' }}>
        {['🌙', '✦', '⚡', '✦', '🌙'].map((r, i) => (
          <span key={i} style={{ color: C.pinkL, fontSize: 13 }}>{r}</span>
        ))}
      </div>
    </div>
  );
};

// ─── Main App ─────────────────────────────────────────────────
const MemoryGame: FC = () => {
  const [scene, setScene]               = useState<Scene>('intro');
  const [deck, setDeck]                 = useState<CardData[]>([]);
  const [flippedIds, setFlippedIds]     = useState<number[]>([]);
  const [matched, setMatched]           = useState<number>(0);
  const [attempts, setAttempts]         = useState<number>(0);
  const [canFlip, setCanFlip]           = useState<boolean>(true);
  const [seconds, setSeconds]           = useState<number>(0);
  const [gameStarted, setGameStarted]   = useState<boolean>(false);
  const [won, setWon]                   = useState<boolean>(false);
  const [showLetter, setShowLetter]     = useState<boolean>(false);
  const [confetti, setConfetti]         = useState<boolean>(false);
  const [musicPlaying, setMusicPlaying] = useState<boolean>(false);
  const [,   setMusicError]   = useState<boolean>(false);

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // CSS global
  useEffect(() => {
    const style = document.createElement('style');
    style.textContent = GLOBAL_CSS;
    document.head.appendChild(style);
    return () => { document.head.removeChild(style); };
  }, []);

  // Autoplay na primeira interação do usuário com a página
  useEffect(() => {
    const tryPlay = () => {
      const audio = audioRef.current;
      if (!audio) return;
      audio.play()
        .then(() => { setMusicPlaying(true); setMusicError(false); })
        .catch(() => {});
      document.removeEventListener('click', tryPlay);
      document.removeEventListener('keydown', tryPlay);
    };
    document.addEventListener('click', tryPlay, { once: true });
    document.addEventListener('keydown', tryPlay, { once: true });
    return () => {
      document.removeEventListener('click', tryPlay);
      document.removeEventListener('keydown', tryPlay);
    };
  }, []);

  // Criar elemento de áudio com preload
  useEffect(() => {
    const audio = new Audio();
    audio.preload = 'auto';
    audio.loop    = true;
    audio.volume  = 0.5;
    audio.src     = MUSIC_SRC;
    audio.onerror = () => setMusicError(true);
    audioRef.current = audio;
    return () => { audio.pause(); audio.src = ''; };
  }, []);

  // Toggle música — sempre disparado por gesto do usuário
  const toggleMusic = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    setMusicError(false);
    if (musicPlaying) {
      audio.pause();
      setMusicPlaying(false);
    } else {
      audio.play()
        .then(() => setMusicPlaying(true))
        .catch(() => { setMusicError(true); setMusicPlaying(false); });
    }
  }, [musicPlaying]);

  // Init / reset
  const initGame = useCallback((): void => {
    if (timerRef.current) clearInterval(timerRef.current);
    setDeck(createDeck());
    setFlippedIds([]); setMatched(0); setAttempts(0);
    setCanFlip(true);  setSeconds(0);
    setGameStarted(false); setWon(false);
    setShowLetter(false); setConfetti(false);
  }, []);

  // Transição intro → jogo
  const handlePlay = useCallback((): void => {
    initGame();
    setScene('transitioning');
    // O clique do botão já é um gesto válido — toca a música aqui
    const audio = audioRef.current;
    if (audio) {
      audio.play()
        .then(() => { setMusicPlaying(true); setMusicError(false); })
        .catch(() => setMusicError(false)); // silencia; usuário pode clicar 🎵 depois
    }
    setTimeout(() => setScene('game'), 960);
  }, [initGame]);

  const handleRestart = useCallback((): void => { initGame(); }, [initGame]);

  // Timer
  useEffect(() => {
    if (gameStarted && !won) {
      timerRef.current = setInterval(() => setSeconds(s => s + 1), 1000);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [gameStarted, won]);

  // Virar carta
  const handleCardClick = useCallback((cardId: number): void => {
    if (!canFlip) return;

    // Bloqueia clicar na mesma carta duas vezes
    setFlippedIds(prev => {
      if (prev.length >= 2) return prev;
      if (prev.includes(cardId)) return prev; // mesmo card — ignora
      return [...prev, cardId];
    });

    setDeck(prev => {
      const card = prev.find(c => c.id === cardId);
      if (!card || card.flipped || card.matched) return prev;
      return prev.map(c => c.id === cardId ? { ...c, flipped: true } : c);
    });

    if (!gameStarted) setGameStarted(true);
  }, [canFlip, gameStarted]);

  // Verificar par
  useEffect(() => {
    if (flippedIds.length !== 2) return;
    setCanFlip(false);
    setAttempts(a => a + 1);

    const [aId, bId] = flippedIds;
    const cardA = deck.find(c => c.id === aId);
    const cardB = deck.find(c => c.id === bId);
    if (!cardA || !cardB) return;

    if (cardA.pairId === cardB.pairId) {
      setDeck(prev => prev.map(c => c.id === aId || c.id === bId ? { ...c, matched: true } : c));
      setMatched(m => {
        const next = m + 1;
        if (next === TOTAL_PAIRS) {
          if (timerRef.current) clearInterval(timerRef.current);
          setTimeout(() => {
            setWon(true);
            setConfetti(true);
            // Carta aparece um pouco depois do confetti
            setTimeout(() => setShowLetter(true), 700);
          }, 500);
        }
        return next;
      });
      setFlippedIds([]);
      setCanFlip(true);
    } else {
      setDeck(prev => prev.map(c => c.id === aId || c.id === bId ? { ...c, noMatch: true } : c));
      setTimeout(() => {
        setDeck(prev => prev.map(c =>
          c.id === aId || c.id === bId ? { ...c, flipped: false, noMatch: false } : c
        ));
        setFlippedIds([]);
        setCanFlip(true);
      }, 950);
    }
  }, [flippedIds]); // eslint-disable-line react-hooks/exhaustive-deps

  const showGame = scene === 'game' || scene === 'transitioning';

  return (
    <div style={{
      background: `radial-gradient(ellipse at 25% 15%,#200550 0%,#0c0220 35%,${C.bg} 100%)`,
      minHeight: '100vh',
      fontFamily: 'Raleway,sans-serif',
      color: C.white,
      overflow: 'hidden',
      position: 'relative',
    }}>
      {/* Fundo cósmico */}
      <Starfield />
      <AmbientOrbs />
      <FloatingIcons />

      <Confetti active={confetti} />

      {/* Tela intro */}
      <CassetteIntro
        onPlay={handlePlay}
        slideUp={scene === 'transitioning' || scene === 'game'}
        playing={musicPlaying}
        onToggle={toggleMusic}
      />

      {/* Tela do jogo */}
      {showGame && (
        <div style={{
          position: 'fixed', inset: 0,
          display: 'flex', flexDirection: 'column', alignItems: 'center',
          zIndex: 5,
          opacity: scene === 'game' ? 1 : 0,
          transition: 'opacity .55s ease .45s',
          overflowY: 'auto', paddingBottom: 80,
        }}>
          <MiniPlayer matched={matched} onRestart={handleRestart} playing={musicPlaying} onToggle={toggleMusic} />
          <ScorePanel attempts={attempts} matched={matched} time={seconds} />

          {/* Dica de fotos */}
          <div style={{ width: '100%', maxWidth: 600, padding: '0 16px 8px', flexShrink: 0 }}>
            <div style={{ background: `${C.pink}0a`, border: `1px dashed ${C.pink}30`, borderRadius: 8, padding: '6px 14px', fontSize: 11, color: C.mutedFaint, textAlign: 'center', lineHeight: 1.7, fontFamily: 'Raleway,sans-serif' }}>
              <strong style={{ color: `${C.pinkL}77` }}>🌹 Suas fotos:</strong>{' '}
              edite <code style={{ color: `${C.gold}88` }}>PHOTO_URLS</code> e a{' '}
              <code style={{ color: `${C.gold}88` }}>LETTER_LINES</code> no topo do arquivo
            </div>
          </div>

          {/* Tabuleiro 4×4 */}
          <div style={{ flex: 1, display: 'flex', alignItems: 'flex-start', justifyContent: 'center', padding: '0 14px', width: '100%', maxWidth: 600 }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 10, width: '100%' }}>
              {deck.map(card => (
                <MemCard key={card.id} card={card} onClick={handleCardClick} />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Carta de aniversário — desce após vitória */}
      <LetterCard
        visible={showLetter}
        attempts={attempts}
        time={seconds}
        onRestart={handleRestart}
      />
    </div>
  );
};

export default MemoryGame;