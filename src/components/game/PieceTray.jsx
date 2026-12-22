import { gemStyle } from "./GameBoard";

function Piece({ piece, active, onClick }) {
  if(!piece)return <div className="h-24"/>;
  const maxR=Math.max(...piece.shape.map(([r])=>r))+1, maxC=Math.max(...piece.shape.map(([,c])=>c))+1;
  return <button onClick={onClick} aria-label="Select piece" className={`flex h-24 w-full items-center justify-center rounded-3xl border transition-all duration-200 ${active?"-translate-y-2 border-white/50 bg-white/20 shadow-xl":"border-white/10 bg-white/[.07] shadow-[inset_0_1px_0_rgba(255,255,255,.08)]"}`}>
    <span className="grid gap-1" style={{gridTemplateColumns:`repeat(${maxC}, 16px)`,gridTemplateRows:`repeat(${maxR}, 16px)`}}>
      {Array.from({length:maxR*maxC},(_,i)=>{const r=Math.floor(i/maxC),c=i%maxC,filled=piece.shape.some(([pr,pc])=>pr===r&&pc===c);return <span key={i} style={filled?gemStyle(piece.color+1):undefined} className={`rounded-[5px] ${filled?"border border-white/45":"opacity-0"}`}/>})}
    </span>
  </button>;
}

export default function PieceTray({ pieces, selected, choose }) {
  return <section aria-label="Available pieces" className="grid grid-cols-3 gap-2.5">{pieces.map((piece,index)=><Piece key={index} piece={piece} active={selected===index} onClick={()=>choose(index)}/>)}</section>;
}
