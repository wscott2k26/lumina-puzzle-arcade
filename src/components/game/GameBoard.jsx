// Gem blocks (app-wide art pass, Dec 22): every filled cell is a
// shaded jewel — lit top face, saturated body, deep base, colored
// drop glow — instead of a flat color square. Readability stays
// instant: the five hues are unchanged, only the material is real.
const GEMS = [
  { face: "linear-gradient(160deg,#a5f3fc 0%,#22d3ee 45%,#0891b2 100%)", glow: "rgba(34,211,238,.45)" },
  { face: "linear-gradient(160deg,#ddd6fe 0%,#a78bfa 45%,#7c3aed 100%)", glow: "rgba(167,139,250,.45)" },
  { face: "linear-gradient(160deg,#fecdd3 0%,#fb7185 45%,#e11d48 100%)", glow: "rgba(251,113,133,.45)" },
  { face: "linear-gradient(160deg,#fde68a 0%,#fbbf24 45%,#d97706 100%)", glow: "rgba(251,191,36,.45)" },
  { face: "linear-gradient(160deg,#bbf7d0 0%,#4ade80 45%,#16a34a 100%)", glow: "rgba(74,222,128,.45)" },
];

export function gemStyle(colorIndex) {
  const gem = GEMS[(colorIndex - 1 + GEMS.length) % GEMS.length] || GEMS[0];
  return {
    background: gem.face,
    boxShadow: `inset 0 2px 3px rgba(255,255,255,.65), inset 0 -4px 7px rgba(0,0,0,.28), 0 4px 12px ${gem.glow}`,
  };
}

export default function GameBoard({ board, selected, hint, onPlace }) {
  return <div className="relative mx-auto aspect-square w-full max-w-[430px] rounded-[30px] border border-white/20 bg-white/10 p-2.5 shadow-2xl shadow-indigo-950/40 backdrop-blur-2xl">
    <div className="grid h-full grid-cols-8 gap-1.5">
      {board.flatMap((row,r)=>row.map((cell,c)=>{
        const suggested=selected!==null&&hint?.pieceIndex===selected&&hint.row===r&&hint.col===c;
        return <button key={`${r}-${c}`} onClick={()=>onPlace(r,c)} aria-label={`Row ${r+1}, column ${c+1}`} style={cell?gemStyle(cell):undefined} className={`relative rounded-[9px] transition-all duration-200 ${cell?"scale-100 border border-white/50":"bg-white/[.075] border border-white/[.06] shadow-[inset_0_2px_5px_rgba(0,0,0,.25)]"} ${suggested?"ring-2 ring-white ring-offset-2 ring-offset-transparent":""}`}>
          {cell&&<span className="absolute inset-x-[16%] top-[10%] h-[30%] rounded-full bg-white/45 blur-[2px]"/>}
        </button>;
      }))}
    </div>
  </div>;
}
