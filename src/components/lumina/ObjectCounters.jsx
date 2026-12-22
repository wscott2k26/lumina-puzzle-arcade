// Top counters as physical objects (Phase 2 target): a rendered
// gold coin and a rendered lumen gem riding in deep navy bars —
// real numbers from real player state, nothing decorative-fake.
export default function ObjectCounters({ xp = 0, lumens = 0 }) {
  return (
    <div className="flex items-center gap-2">
      <div className="object-bar flex items-center gap-1.5 py-1 pl-1 pr-3.5" aria-label={`${Number(xp).toLocaleString()} XP`}>
        <img src="/trophies/coin.webp" alt="" width={30} height={30} className="-my-1.5 h-[30px] w-[30px] object-contain" draggable={false} />
        <span className="tnum font-display text-sm font-black leading-none text-white">{Number(xp).toLocaleString()}</span>
        <span className="text-[8px] font-black uppercase tracking-[.14em] text-amber-200/80">XP</span>
      </div>
      <div className="object-bar object-bar-gem flex items-center gap-1.5 py-1 pl-1 pr-3.5" aria-label={`${Number(lumens).toLocaleString()} Lumens`}>
        <img src="/trophies/lumen.webp" alt="" width={30} height={30} className="-my-1.5 h-[30px] w-[30px] object-contain" draggable={false} />
        <span className="tnum font-display text-sm font-black leading-none text-white">{Number(lumens).toLocaleString()}</span>
        <span className="text-[8px] font-black uppercase tracking-[.14em] text-purple-200/80">Lumens</span>
      </div>
    </div>
  );
}
