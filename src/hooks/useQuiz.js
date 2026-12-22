import { useState } from "react";
import { QUESTIONS } from "@/lib/quizQuestions";
import { haptic, playTone, soundOn, hapticOn } from "@/lib/gameFeedback";
import { celebrateSpark } from "@/lib/celebrations";
import { storageGet, storageSet } from "@/lib/storage";

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function initialBest() {
  return Math.max(Number(storageGet("lumina-quiz-best", 0) || 0), Number(storageGet("prism-quiz-best", 0) || 0));
}

export default function useQuiz() {
  const [category, setCategory] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [answered, setAnswered] = useState(null);
  const [finished, setFinished] = useState(false);
  const [best, setBest] = useState(initialBest);

  const start = (key) => {
    const cat = QUESTIONS.find((c) => c.key === key);
    if (!cat) return;
    setCategory(cat);
    setQuestions(shuffle(cat.questions).slice(0, 8));
    setIndex(0);
    setScore(0);
    setStreak(0);
    setAnswered(null);
    setFinished(false);
  };

  const current = questions[index];

  const answer = (i) => {
    if (answered !== null || !current) return;
    setAnswered(i);
    if (i === current.answer) {
      const nextStreak = streak + 1;
      setScore((s) => s + 100 + streak * 25);
      setStreak(nextStreak);
      playTone("clear", soundOn());
      haptic([15, 35, 25], hapticOn());
      if (nextStreak >= 3 && nextStreak % 3 === 0) celebrateSpark(Math.min(4, nextStreak / 3));
    } else {
      setStreak(0);
      playTone("fail", soundOn());
      haptic([12, 30, 12], hapticOn());
    }
  };

  const timeout = () => {
    if (answered !== null) return;
    setAnswered(-1);
    setStreak(0);
    playTone("fail", soundOn());
    haptic([12, 30, 12], hapticOn());
  };

  const next = () => {
    if (index + 1 >= questions.length) {
      setFinished(true);
      if (score > best) {
        setBest(score);
        storageSet("lumina-quiz-best", score);
      }
    } else {
      setIndex((i) => i + 1);
      setAnswered(null);
    }
  };

  const restart = () => {
    setCategory(null);
    setQuestions([]);
    setIndex(0);
    setScore(0);
    setStreak(0);
    setAnswered(null);
    setFinished(false);
  };

  return { category, current, index, total: questions.length, score, streak, answered, finished, best, start, answer, timeout, next, restart };
}
