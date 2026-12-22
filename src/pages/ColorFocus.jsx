import { useMemo, useRef, useState } from "react";
import { Target } from "lucide-react";
import GameNav from "@/components/game/GameNav";
import DailyGoalBanner from "@/components/lumina/DailyGoalBanner";
import GameChrome from "@/components/lumina/GameChrome";
import { usePlayer } from "@/context/PlayerContext";
import { evaluateFocusChoice } from "@/lib/brainGames";
import { haptic, hapticOn, playTone, soundOn } from "@/lib/gameFeedback";import { celebrateClear } from "@/lib/celebrations";
import { triggerMascotReaction } from "@/lib/mascotReactions";

const COLORS=[{k:"red",c:"text-rose-300"},{k:"blue",c:"text-sky-300"},{k:"green",c:"text-emerald-300"},{k:"amber",c:"text-amber-300"}];
const ROUNDS=12;
function makeRound(){const word=COLORS[Math.floor(Math.random()*COLORS.length)];let ink=COLORS[Math.floor(Math.random()*COLORS.length)];if(Math.random()<.65&&ink.k===word.k) ink=COLORS[(COLORS.indexOf(ink)+1)%COLORS.length];return{word:word.k.toUpperCase(),ink};}
export default function ColorFocus(){
 const {completeChallenge,recordGameResult}=usePlayer(); const [round,setRound]=useState(1); const [correct,setCorrect]=useState(0); const [current,setCurrent]=useState(makeRound); const [done,setDone]=useState(false); const reported=useRef(false);
 const score=correct*120+Math.max(0,round-1)*15; const accuracy=useMemo(()=>Math.round((correct/Math.max(1,round-(done?0:1)))*100),[correct,round,done]);
 function choose(choice){if(done)return; const ok=evaluateFocusChoice(current.word,current.ink.k,choice); if(ok) triggerMascotReaction("focus"); playTone(ok?"place":"fail",soundOn()); haptic(ok?8:[12,24,12],hapticOn()); const nextCorrect=correct+(ok?1:0); const nextRound=round+1; if(round>=ROUNDS){const finalScore=nextCorrect*120; const finalAccuracy=Math.round((nextCorrect/ROUNDS)*100);setCorrect(nextCorrect);setDone(true);(finalAccuracy>=70?celebrateClear({intensity:finalAccuracy>=90?3:2}):playTone("fail",soundOn()));if(!reported.current){reported.current=true;completeChallenge("focus",{score:finalScore});recordGameResult("focus",{score:finalScore,accuracy:finalAccuracy,won:finalAccuracy>=70,xp:70+nextCorrect*5});}return;} setCorrect(nextCorrect);setRound(nextRound);setCurrent(makeRound());}
 function restart(){reported.current=false;setRound(1);setCorrect(0);setDone(false);setCurrent(makeRound());}
 return <GameChrome className="world-focus"><div className="mx-auto w-full max-w-md"><GameNav title={`${score.toLocaleString()} pts`} subtitle="Color Focus"/><div className="mt-4"><DailyGoalBanner game="focus"/></div><section className="play-panel world-focus mt-4 rounded-[32px] p-6 text-center"><Target className="mx-auto h-6 w-6 text-rose-200"/><p className="mt-3 text-[10px] font-black uppercase tracking-[.22em] text-white/70">Tap the ink color · ignore the word</p>{!done?<><div className={`mt-10 text-5xl font-black tracking-tight ${current.ink.c}`}>{current.word}</div><p className="mt-3 text-xs font-bold text-white/55">Round {round}/{ROUNDS}</p><div className="mt-8 grid grid-cols-2 gap-3">{COLORS.map(x=><button key={x.k} onClick={()=>choose(x.k)} className={`choice-pad min-h-16 rounded-2xl text-sm uppercase tracking-wide ${x.c}`}>{x.k}</button>)}</div></>:<><h2 className="mt-5 text-3xl font-black text-white">Focus run complete</h2><p className="mt-2 text-white/70">{correct}/{ROUNDS} correct · {accuracy}% accuracy</p><button onClick={restart} className="mt-6 min-h-12 w-full rounded-2xl bg-white font-black text-[#9f1239]">Play again</button></>}</section></div></GameChrome>;
}
