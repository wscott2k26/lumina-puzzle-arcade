import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Brain, Clapperboard, Clock, Cpu, FlaskConical, Flame, Globe, Landmark, Music, Share2, Trophy, UtensilsCrossed } from "lucide-react";
import GameNav from "@/components/game/GameNav";
import CategoryCard from "@/components/game/CategoryCard";
import AnswerCard from "@/components/game/AnswerCard";
import DailyGoalBanner from "@/components/lumina/DailyGoalBanner";
import GameChrome from "@/components/lumina/GameChrome";
import { usePlayer } from "@/context/PlayerContext";
import useQuiz from "@/hooks/useQuiz";
import { QUESTIONS } from "@/lib/quizQuestions";

const CATEGORIES = [
  { key: "science", name: "Science", Icon: FlaskConical, gradient: "from-[#22d3ee] to-[#0284c7]" },
  { key: "history", name: "History", Icon: Landmark, gradient: "from-[#fbbf24] to-[#b45309]" },
  { key: "geography", name: "Geography", Icon: Globe, gradient: "from-[#2dd4bf] to-[#0f766e]" },
  { key: "sports", name: "Sports", Icon: Trophy, gradient: "from-[#fb7185] to-[#e11d48]" },
  { key: "movies", name: "Movies", Icon: Clapperboard, gradient: "from-[#c4b5fd] to-[#6d28d9]" },
  { key: "music", name: "Music", Icon: Music, gradient: "from-[#fdba74] to-[#ea580c]" },
  { key: "food", name: "Food", Icon: UtensilsCrossed, gradient: "from-[#86efac] to-[#15803d]" },
  { key: "tech", name: "Technology", Icon: Cpu, gradient: "from-[#60a5fa] to-[#024fc0]" },
];

async function shareQuiz(score, category) {
  const text = `Lumina Quiz Planet · ${category}\n✨ ${score.toLocaleString()} points\n#LuminaPuzzle`;
  try {
    if (navigator.share) await navigator.share({ title: "Lumina Quiz Planet", text });
    else await navigator.clipboard.writeText(text);
  } catch { /* dismissed */ }
}

export default function Quiz() {
  const quiz = useQuiz();
  const { completeChallenge, recordGameResult } = usePlayer();
  const [timeLeft, setTimeLeft] = useState(15);
  const reported = useRef(false);

  useEffect(() => {
    if (quiz.score > 0) completeChallenge("quiz", { score: quiz.score });
  }, [quiz.score, completeChallenge]);

  useEffect(() => {
    if (!quiz.finished || reported.current) return;
    reported.current = true;
    completeChallenge("quiz", { score: quiz.score });
    recordGameResult("quiz", { score: quiz.score, won: quiz.score >= 500 });
  }, [quiz.finished, quiz.score, completeChallenge, recordGameResult]);

  useEffect(() => {
    if (!quiz.current || quiz.answered !== null) return;
    setTimeLeft(15);
  }, [quiz.current, quiz.answered]);

  useEffect(() => {
    if (!quiz.current || quiz.answered !== null) return;
    if (timeLeft <= 0) { quiz.timeout(); return; }
    const id = setTimeout(() => setTimeLeft((t) => Math.max(0, +(t - 0.1).toFixed(2))), 100);
    return () => clearTimeout(id);
  }, [timeLeft, quiz.current, quiz.answered, quiz]);

  const start = (key) => { reported.current = false; quiz.start(key); };
  const restart = () => { reported.current = false; quiz.restart(); };

  if (!quiz.category) {
    return (
      <GameChrome className="world-quiz">
        <div className="mx-auto w-full max-w-md">
          <GameNav title="Quiz Planet" subtitle="Knowledge" />
          <div className="mt-4"><DailyGoalBanner game="quiz" /></div>
          <div className="premium-glass mt-4 rounded-[26px] p-4"><div className="flex items-center gap-3"><div className="grid h-10 w-10 place-items-center rounded-2xl bg-[#024fc0] text-white"><Brain className="h-5 w-5" /></div><div><p className="text-sm font-black text-white">Pick a category</p><p className="mt-0.5 text-xs text-white/40">8 questions · facts revealed after each answer</p></div></div></div>
          <div className="mt-4 grid grid-cols-2 gap-3">
            {CATEGORIES.map((cat) => (
              <CategoryCard key={cat.key} name={cat.name} Icon={cat.Icon} gradient={cat.gradient} count={QUESTIONS.find((c) => c.key === cat.key)?.questions.length || 0} onClick={() => start(cat.key)} />
            ))}
          </div>
        </div>
      </GameChrome>
    );
  }

  if (quiz.finished) {
    return (
      <GameChrome className="world-quiz">
        <div className="mx-auto flex min-h-[calc(100dvh-38px)] w-full max-w-md flex-col items-center justify-center gap-4">
          <motion.div initial={{ scale: .94, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="premium-glass w-full rounded-[34px] p-8 text-center">
            <Trophy className="mx-auto h-12 w-12 text-amber-300" />
            <p className="mt-4 text-[10px] font-black uppercase tracking-[.2em] text-[#86d3ed]/70">Quiz complete</p>
            <h2 className="mt-2 text-5xl font-black text-white">{quiz.score.toLocaleString()}</h2>
            <p className="mt-2 text-sm text-white/55">{quiz.category.name} · Best {quiz.best.toLocaleString()}</p>
            <div className="mt-6 flex gap-3"><button onClick={() => start(quiz.category.key)} className="min-h-12 flex-1 rounded-2xl bg-white font-extrabold text-[#024fc0]">Play again</button><button onClick={restart} className="min-h-12 flex-1 rounded-2xl border border-white/15 bg-white/[.06] font-bold text-white">Categories</button></div>
            <button onClick={() => shareQuiz(quiz.score, quiz.category.name)} className="mt-3 flex min-h-11 w-full items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/[.04] text-xs font-bold text-white/65"><Share2 className="h-4 w-4" />Share score</button>
          </motion.div>
        </div>
      </GameChrome>
    );
  }

  const q = quiz.current;
  return (
    <GameChrome className="world-quiz">
      <div className="mx-auto flex min-h-[calc(100dvh-38px)] w-full max-w-md flex-col gap-4">
        <GameNav title={quiz.category.name} subtitle={`Question ${quiz.index + 1}/${quiz.total}`}>
          <div className="glass-pill flex h-11 items-center gap-1.5 px-3 text-xs font-black text-white"><Trophy className="h-4 w-4 text-amber-300" />{quiz.score}</div>
        </GameNav>
        <DailyGoalBanner game="quiz" />
        <div className="flex items-center gap-2"><Clock className="h-4 w-4 shrink-0 text-[#03bffc]" /><div className="h-2 flex-1 overflow-hidden rounded-full bg-white/[.08]"><div className="h-full rounded-full bg-gradient-to-r from-[#024fc0] to-[#03bffc] transition-all duration-100" style={{ width: `${(timeLeft / 15) * 100}%` }} /></div>{quiz.streak > 1 && <span className="flex shrink-0 items-center gap-1 text-sm font-black text-[#86d3ed]"><Flame className="h-4 w-4" />{quiz.streak}</span>}</div>
        <div className="premium-glass rounded-[28px] p-5"><p className="text-lg font-bold leading-7 text-white">{q.q}</p></div>
        <div className="space-y-3">
          {q.options.map((option, index) => {
            let state = "default";
            if (quiz.answered !== null) {
              if (index === q.answer) state = "correct";
              else if (index === quiz.answered) state = "wrong";
            }
            return <AnswerCard key={`${q.q}-${index}`} text={option} index={index} state={state} onClick={() => quiz.answer(index)} />;
          })}
        </div>
        {quiz.answered !== null && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="premium-glass rounded-2xl p-4">
            <p className="text-[9px] font-black uppercase tracking-[.18em] text-cyan-100/50">Why it’s right</p>
            <p className="mt-1 text-xs leading-5 text-white/65">{q.fact || `The correct answer is ${q.options[q.answer]}.`}</p>
          </motion.div>
        )}
        {quiz.answered !== null && <button onClick={quiz.next} className="min-h-12 w-full rounded-2xl bg-white font-extrabold text-indigo-950">{quiz.index + 1 >= quiz.total ? "See results" : "Next question"}</button>}
      </div>
    </GameChrome>
  );
}
