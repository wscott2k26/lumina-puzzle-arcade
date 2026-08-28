const colors = ["bg-cyan-300 shadow-cyan-300/40","bg-violet-400 shadow-violet-400/40","bg-rose-300 shadow-rose-300/40","bg-amber-300 shadow-amber-300/40","bg-emerald-300 shadow-emerald-300/40"];

export default function GameBoard({ board, selected, hint, onPlace }) {
  return <div className="relative mx-auto aspect-square w-full max-w-[430px] rounded-[30px] border border-white/20 bg-white/10 p-2.5 shadow-2xl shadow-indigo-950/40 backdrop-blur-2xl">
    <div className="grid h-full grid-cols-8 gap-1.5">
      {board.flatMap((row,r)=>row.map((cell,c)=>{
        const suggested=selected!==null&&hint?.pieceIndex===selected&&hint.row===r&&hint.col===c;
        return <button key={`${r}-${c}`} onClick={()=>onPlace(r,c)} aria-label={`Row ${r+1}, column ${c+1}`} className={`relative rounded-[9px] transition-all duration-200 ${cell?`${colors[cell-1]} scale-100 shadow-lg border border-white/45`:`bg-white/[.075] border border-white/[.06]`} ${suggested?"ring-2 ring-white ring-offset-2 ring-offset-transparent":""}`}>
          {cell&&<span className="absolute inset-[18%] rounded-full bg-white/25 blur-[1px]"/>}
        </button>;
      }))}
    </div>
  </div>;
}