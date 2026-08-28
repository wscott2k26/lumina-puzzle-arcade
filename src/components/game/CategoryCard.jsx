import { motion } from "framer-motion";

export default function CategoryCard({ name, Icon, gradient, count, onClick }) {
  return (
    <motion.button whileTap={{ scale: 0.96 }} onClick={onClick} className="block w-full rounded-3xl bg-gradient-to-br from-white/40 via-white/10 to-white/5 p-px">
      <span className="flex flex-col items-center gap-2 rounded-3xl bg-white/[.08] p-4 backdrop-blur-2xl">
        <span className={`relative flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${gradient} text-indigo-950 shadow-lg`}>
          <span className="absolute inset-0 rounded-2xl bg-gradient-to-br from-white/40 to-transparent opacity-60" />
          <Icon className="relative h-6 w-6" />
        </span>
        <span className="text-sm font-bold text-white">{name}</span>
        <span className="text-[10px] text-white/45">{count} questions</span>
      </span>
    </motion.button>
  );
}