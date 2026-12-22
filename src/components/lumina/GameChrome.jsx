import { useEffect, useRef, useState } from "react";
import LivingBackground from "@/components/lumina/LivingBackground";
import GameAvatar from "@/components/lumina/GameAvatar";
import { LUMINA_MASCOT_REACTION } from "@/lib/mascotReactions";
import "@/mascotReactions.css";
const WORLD_AVATAR={"world-focus":"focus","world-speed":"speed","world-memory":"memory","world-tiles":"tiles","world-math":"math","world-word":"word","world-block":"block","world-merge":"2048","world-quiz":"quiz","world-eyes":"eyes"};
function avatarFromClass(className,avatar){if(avatar)return avatar;const token=String(className||"").split(/\s+/).find(item=>WORLD_AVATAR[item]);return WORLD_AVATAR[token]||null;}
export default function GameChrome({children,className="",avatar=null}){
  const kind=avatarFromClass(className,avatar);const [reaction,setReaction]=useState(null);const [reactionKey,setReactionKey]=useState(0);const clearTimer=useRef(null);
  useEffect(()=>{if(!kind||typeof window==="undefined")return undefined;const onReaction=(event)=>{if(event.detail?.kind!==kind)return;clearTimeout(clearTimer.current);setReaction(kind);setReactionKey(v=>v+1);clearTimer.current=setTimeout(()=>setReaction(null),900);};window.addEventListener(LUMINA_MASCOT_REACTION,onReaction);return()=>{clearTimeout(clearTimer.current);window.removeEventListener(LUMINA_MASCOT_REACTION,onReaction);};},[kind]);
  return <main className={`lumina-bg relative min-h-[100dvh] overflow-hidden px-4 pb-[max(20px,env(safe-area-inset-bottom))] pt-[max(18px,env(safe-area-inset-top))] ${className}`}><LivingBackground seed={kind||""}/>{kind?<div className="play-mascot" aria-hidden="true"><GameAvatar key={`${kind}-${reactionKey}`} kind={kind} size={84} reaction={reaction}/></div>:null}<div className="relative z-10">{children}</div></main>;
}
