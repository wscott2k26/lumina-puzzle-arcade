import { useMemo, useState } from "react";
import { haptic, playTone } from "@/lib/gameFeedback";
import { celebrateClear, celebrateSpark } from "@/lib/celebrations";
import { storageGet, storageSet } from "@/lib/storage";

const SIZE = 8;
const SHAPES = [[[0,0]],[[0,0],[0,1]],[[0,0],[1,0]],[[0,0],[0,1],[0,2]],[[0,0],[1,0],[2,0]],[[0,0],[0,1],[1,0],[1,1]],[[0,0],[1,0],[1,1]],[[0,1],[1,0],[1,1]],[[0,0],[0,1],[1,1]],[[0,0],[1,0],[1,1],[2,1]],[[0,0],[0,1],[0,2],[0,3]]];
const emptyBoard = () => Array.from({ length: SIZE }, () => Array(SIZE).fill(null));
const fits = (board, shape, row, col) => shape.every(([r,c]) => row+r<SIZE && col+c<SIZE && !board[row+r][col+c]);
const lineCount = board => board.filter(row => row.every(Boolean)).length + Array.from({length:SIZE},(_,c)=>board.every(row=>row[c])).filter(Boolean).length;
const makePieces = board => {
  const filled = board.flat().filter(Boolean).length;
  const pool = filled > 38 ? SHAPES.slice(0,9) : SHAPES;
  return Array.from({length:3},(_,i)=>({ shape: pool[Math.floor(Math.random()*pool.length)], color: (i+Math.floor(Math.random()*5))%5 }));
};
const bestMove = (board, pieces) => {
  let best = null;
  pieces.forEach((piece,pieceIndex)=>piece?.shape && Array.from({length:SIZE},(_,row)=>Array.from({length:SIZE},(_,col)=>{
    if (!fits(board,piece.shape,row,col)) return;
    const test=board.map(r=>[...r]); piece.shape.forEach(([r,c])=>test[row+r][col+c]=1);
    const value=lineCount(test)*100-piece.shape.length;
    if(!best||value>best.value) best={pieceIndex,row,col,value};
  })));
  return best;
};

export default function useBlockFlow() {
  const [board,setBoard]=useState(emptyBoard); const [pieces,setPieces]=useState(()=>makePieces(emptyBoard()));
  const [selected,setSelected]=useState(null); const [score,setScore]=useState(0); const [combo,setCombo]=useState(0);
  const [best,setBest]=useState(()=>Math.max(Number(storageGet("lumina-block-best",0)||0), Number(storageGet("prism-best",0)||0))); const [history,setHistory]=useState(null);
  const [sound,setSoundState]=useState(()=>(storageGet("lumina-sound") ?? storageGet("prism-sound") ?? "on")!=="off"); const [vibration,setVibrationState]=useState(()=>(storageGet("lumina-haptic") ?? storageGet("prism-haptic") ?? "on")!=="off");
  const hint=useMemo(()=>bestMove(board,selected===null?pieces:pieces.map((piece,index)=>index===selected?piece:null)),[board,pieces,selected]);
  const gameOver=!pieces.some(piece=>piece&&bestMove(board,[piece]));
  const choose=index=>{if(!pieces[index])return;setSelected(index);playTone("select",sound);haptic(8,vibration)};
  const place=(row,col)=>{
    const piece=pieces[selected]; if(!piece||!fits(board,piece.shape,row,col)){playTone("fail",sound);haptic([12,30,12],vibration);return;}
    setHistory({board,pieces,score,combo}); const next=board.map(r=>[...r]); piece.shape.forEach(([r,c])=>next[row+r][col+c]=piece.color+1);
    const rows=next.map((r,i)=>r.every(Boolean)?i:-1).filter(i=>i>=0); const cols=Array.from({length:SIZE},(_,c)=>next.every(r=>r[c])?c:-1).filter(c=>c>=0);
    rows.forEach(r=>next[r].fill(null)); cols.forEach(c=>next.forEach(r=>r[c]=null));
    const cleared=rows.length+cols.length, nextCombo=cleared?combo+1:0, nextScore=score+piece.shape.length+cleared*100*Math.max(1,nextCombo);
    const remaining=pieces.map((p,i)=>i===selected?null:p); setBoard(next);setPieces(remaining.every(p=>!p)?makePieces(next):remaining);setScore(nextScore);setCombo(nextCombo);setSelected(null);
    if(nextScore>best){setBest(nextScore);storageSet("lumina-block-best",nextScore)} playTone(cleared?"clear":"place",sound);haptic(cleared?[15,35,25]:12,vibration); if(cleared>=2)celebrateClear({intensity:cleared>=3?3:2}); else if(cleared&&nextCombo>=2)celebrateSpark(Math.min(4,nextCombo));
  };
  const restart=()=>{const fresh=emptyBoard();setBoard(fresh);setPieces(makePieces(fresh));setScore(0);setCombo(0);setSelected(null);setHistory(null)};
  const undo=()=>{if(!history)return;setBoard(history.board);setPieces(history.pieces);setScore(history.score);setCombo(history.combo);setSelected(null);setHistory(null)};
  const toggleSound=()=>setSoundState(v=>{storageSet("lumina-sound",v?"off":"on");return !v});
  const toggleVibration=()=>setVibrationState(v=>{storageSet("lumina-haptic",v?"off":"on");return !v});
  return {board,pieces,selected,score,best,combo,hint,gameOver,sound,vibration,choose,place,restart,undo,canUndo:!!history,toggleSound,toggleVibration};
}