import { useCallback, useMemo, useState } from "react";
import { haptic, playTone, soundOn, hapticOn } from "@/lib/gameFeedback";
import { celebrateSpark } from "@/lib/celebrations";
import { storageGet, storageSet } from "@/lib/storage";

const SIZE = 4;
const empty = () => Array.from({ length: SIZE }, () => Array(SIZE).fill(0));

function spawn(grid) {
  const cells = [];
  grid.forEach((row, r) => row.forEach((v, c) => { if (!v) cells.push([r, c]); }));
  if (!cells.length) return grid;
  const [r, c] = cells[Math.floor(Math.random() * cells.length)];
  grid[r][c] = Math.random() < 0.9 ? 2 : 4;
  return grid;
}

const transpose = (g) => g[0].map((_, c) => g.map((row) => row[c]));
const reverse = (g) => g.map((row) => [...row].reverse());

function slideLeft(grid) {
  let score = 0;
  const result = grid.map((row) => {
    const filtered = row.filter(Boolean);
    const merged = [];
    for (let i = 0; i < filtered.length; i += 1) {
      if (filtered[i] === filtered[i + 1]) {
        merged.push(filtered[i] * 2);
        score += filtered[i] * 2;
        i += 1;
      } else merged.push(filtered[i]);
    }
    while (merged.length < SIZE) merged.push(0);
    return merged;
  });
  return { grid: result, score };
}

function moveGrid(grid, dir) {
  let g = grid.map((r) => [...r]);
  if (dir === "right") g = reverse(g);
  if (dir === "up") g = transpose(g);
  if (dir === "down") g = reverse(transpose(g));
  const { grid: slid, score } = slideLeft(g);
  let result = slid;
  if (dir === "right") result = reverse(result);
  if (dir === "up") result = transpose(result);
  if (dir === "down") result = transpose(reverse(result));
  return { grid: result, score, moved: JSON.stringify(result) !== JSON.stringify(grid) };
}

const canMove = (grid) => ["left", "right", "up", "down"].some((d) => moveGrid(grid, d).moved);

function initialBest() {
  const current = Number(storageGet("lumina-2048-best", 0) || 0);
  const legacy = Number(storageGet("prism-2048-best", 0) || 0);
  return Math.max(current, legacy);
}

export default function use2048() {
  const [grid, setGrid] = useState(() => spawn(spawn(empty())));
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(initialBest);
  const [won, setWon] = useState(false);
  const [winAcknowledged, setWinAcknowledged] = useState(false);
  const over = !canMove(grid);
  const maxTile = useMemo(() => Math.max(...grid.flat()), [grid]);

  const doMove = useCallback((dir) => {
    const { grid: next, score: gained, moved } = moveGrid(grid, dir);
    if (!moved) return;
    const withNew = spawn(next.map((r) => [...r]));
    setGrid(withNew);
    setScore((s) => {
      const nextScore = s + gained;
      if (nextScore > best) {
        setBest(nextScore);
        storageSet("lumina-2048-best", nextScore);
      }
      return nextScore;
    });
    if (!won && withNew.flat().some((v) => v >= 2048)) setWon(true);
    const landedMax = Math.max(...withNew.flat());
    if (landedMax > maxTile && landedMax >= 512) celebrateSpark(landedMax >= 1024 ? 3 : 2);
    playTone(gained > 0 ? "clear" : "place", soundOn());
    haptic(gained > 0 ? [15, 35, 25] : 12, hapticOn());
  }, [grid, best, won, maxTile]);

  const restart = () => {
    setGrid(spawn(spawn(empty())));
    setScore(0);
    setWon(false);
    setWinAcknowledged(false);
  };

  const continueGame = () => setWinAcknowledged(true);

  return { grid, score, best, won, showWin: won && !winAcknowledged, over, maxTile, move: doMove, restart, continueGame };
}
