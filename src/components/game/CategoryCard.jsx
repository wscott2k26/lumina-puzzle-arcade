import { motion } from "framer-motion";

export default function CategoryCard({ name, Icon, gradient, count, onClick }) {
  return (
    <motion.button whileTap={{ scale: 0.96 }} onClick={onClick} className="block w-full rounded-3xl bg-gradient-to-br from-white/40 via-white/10 to-white/5 p-px">
      <span className="flex flex-col items-center gap-2 rounded-3xl bg-gradient-to-b from-white/[.13] via-white/[.08] to-white/[.04] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,.16),inset_0_-10px_18px_rgba(0,0,0,.16),0_12px_24px_rgba(3,8,24,.3)] backdrop-blur-2xl">
        <span className={`relative flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${gradient} text-white shadow-[inset_0_2px_3px_rgba(255,255,255,.5),inset_0_-5px_9px_rgba(0,0,0,.3),0_8px_16px_rgba(0,0,0,.35)]`}>
          <span className="absolute inset-0 rounded-2xl bg-gradient-to-br from-white/40 to-transparent opacity-60" />
          <Icon className="relative h-6 w-6 drop-shadow-[0_1px_2px_rgba(0,0,0,.4)]" />
        </span>
        <span className="text-sm font-bold text-white">{name}</span>
        <span className="text-[10px] text-white/45">{count} questions</span>
      </span>
    </motion.button>
  );
}