import React, { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Puzzle, RotateCcw, Sparkles } from 'lucide-react';
import { audioEngine } from '../utils/audioEngine';

const GRID_SIZE = 3; // 3x3 sliding puzzle (8 tiles + 1 empty slot = index 8)
const SOLVED = [0, 1, 2, 3, 4, 5, 6, 7, 8];

function getNeighbors(pos) {
  const row = Math.floor(pos / GRID_SIZE);
  const col = pos % GRID_SIZE;
  const list = [];
  if (row > 0) list.push(pos - GRID_SIZE);
  if (row < GRID_SIZE - 1) list.push(pos + GRID_SIZE);
  if (col > 0) list.push(pos - 1);
  if (col < GRID_SIZE - 1) list.push(pos + 1);
  return list;
}

function generateSolvableBoard(steps = 10) {
  const board = [...SOLVED];
  let emptyPos = 8;
  let lastPos = -1;

  for (let i = 0; i < steps; i += 1) {
    const neighbors = getNeighbors(emptyPos).filter((n) => n !== lastPos);
    const pick = neighbors[Math.floor(Math.random() * neighbors.length)];
    [board[emptyPos], board[pick]] = [board[pick], board[emptyPos]];
    lastPos = emptyPos;
    emptyPos = pick;
  }

  // Ensure it's not accidentally already solved
  if (board.every((val, idx) => val === idx)) {
    const n = getNeighbors(emptyPos)[0];
    [board[emptyPos], board[n]] = [board[n], board[emptyPos]];
  }
  return board;
}

export default function PhotoPuzzle({ photos = [], enableConfetti = true, onSolved }) {
  const selectablePhotos = photos.filter((p) => !p.isEntrance);
  const pool = selectablePhotos.length > 0 ? selectablePhotos : photos;

  const [photoIdx, setPhotoIdx] = useState(0);
  const [difficultySteps, setDifficultySteps] = useState(10); // Easy = 10 moves
  const [board, setBoard] = useState(() => generateSolvableBoard(10));
  const [moves, setMoves] = useState(0);
  const [solved, setSolved] = useState(false);

  const activePhoto = pool[photoIdx % Math.max(1, pool.length)] || null;

  const startNewGame = useCallback(
    (steps = difficultySteps) => {
      audioEngine.playSoftClick();
      setBoard(generateSolvableBoard(steps));
      setMoves(0);
      setSolved(false);
    },
    [difficultySteps]
  );

  useEffect(() => {
    setBoard(generateSolvableBoard(difficultySteps));
    setMoves(0);
    setSolved(false);
  }, [photoIdx, difficultySteps]);

  const handleTileClick = (index) => {
    if (solved) return;
    const emptyIndex = board.indexOf(8);
    if (!getNeighbors(emptyIndex).includes(index)) return;

    audioEngine.playSoftClick();
    const next = [...board];
    [next[emptyIndex], next[index]] = [next[index], next[emptyIndex]];
    setBoard(next);
    setMoves((m) => m + 1);

    if (next.every((val, i) => val === i)) {
      setSolved(true);
      onSolved?.();
      audioEngine.playCelebrationFanfare();
      if (enableConfetti) {
        confetti({
          particleCount: 95,
          spread: 85,
          origin: { y: 0.6 },
          colors: ['#e6c27a', '#fbf3e0', '#d95384'],
        });
      }
    }
  };

  if (!activePhoto) return null;

  return (
    <section
      id="puzzle"
      className="relative mx-auto max-w-4xl px-5 py-20 sm:py-28"
    >
      <div className="text-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-champagne-300/35 bg-royal-900/60 px-4 py-1 text-xs font-semibold uppercase tracking-[0.22em] text-champagne-300">
          <Puzzle className="h-3.5 w-3.5" />
          <span>Interactive Birthday Activity</span>
        </span>
        <h2 className="gold-gradient-text mt-4 font-display text-3xl font-bold sm:text-5xl">
          Birthday Photo Puzzle
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm text-champagne-100/75 sm:text-base">
          Slide the tiles next to the open space to restore the photograph and unlock a birthday celebration!
        </p>
      </div>

      <div className="luxury-glass-gold relative mt-10 flex flex-col items-center rounded-[2.2rem] p-6 sm:p-10">
        {/* Controls Row */}
        <div className="mb-6 flex w-full flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setDifficultySteps(10)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                difficultySteps === 10
                  ? 'bg-champagne-300/25 text-champagne-100 ring-1 ring-champagne-300'
                  : 'border border-champagne-300/25 text-champagne-200/75'
              }`}
            >
              Easy Mode
            </button>
            <button
              type="button"
              onClick={() => setDifficultySteps(24)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                difficultySteps === 24
                  ? 'bg-champagne-300/25 text-champagne-100 ring-1 ring-champagne-300'
                  : 'border border-champagne-300/25 text-champagne-200/75'
              }`}
            >
              Classic Mode
            </button>
          </div>

          <div className="flex items-center gap-3 text-xs text-champagne-200">
            <span>
              Moves: <strong className="text-champagne-100">{moves}</strong>
            </span>
            <button
              type="button"
              onClick={() => startNewGame(difficultySteps)}
              className="inline-flex items-center gap-1 rounded-full border border-champagne-300/35 bg-obsidian/65 px-3.5 py-1.5 font-semibold text-champagne-200 hover:border-champagne-300"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Shuffle</span>
            </button>
          </div>
        </div>

        {/* Puzzle Grid or Solved Full Photo Reveal */}
        <AnimatePresence mode="wait">
          {solved ? (
            <motion.div
              key="puzzle-solved"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col items-center text-center"
            >
              <div className="h-72 w-72 overflow-hidden rounded-3xl border-2 border-champagne-300 shadow-gold-lg sm:h-80 sm:w-80">
                <img
                  src={activePhoto.url}
                  alt={activePhoto.caption || activePhoto.subtitle}
                  className="photo-crisp h-full w-full object-cover object-top"
                />
              </div>
              <div className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.22em] text-champagne-300">
                <Sparkles className="h-4 w-4" />
                <span>Puzzle Solved in {moves} Moves! 🎉</span>
              </div>
              <p className="mt-1 font-display text-2xl italic text-champagne-100">
                {activePhoto.caption || 'A picture-perfect birthday celebration!'}
              </p>
              <button
                type="button"
                onClick={() => startNewGame(difficultySteps)}
                className="gold-shimmer-btn mt-5 rounded-full px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-obsidian"
              >
                Play Again
              </button>
            </motion.div>
          ) : (
            <motion.div
              key="puzzle-board"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="grid h-[276px] w-[276px] grid-cols-3 gap-1.5 rounded-2xl border border-champagne-300/35 bg-obsidian/85 p-1.5 shadow-gold sm:h-[336px] sm:w-[336px]"
            >
              {board.map((tileValue, index) => {
                const isEmpty = tileValue === 8;
                const origRow = Math.floor(tileValue / GRID_SIZE);
                const origCol = tileValue % GRID_SIZE;
                const bgX = origCol * 50;
                const bgY = origRow * 50;

                return (
                  <button
                    key={`slot-${index}`}
                    type="button"
                    disabled={isEmpty}
                    onClick={() => handleTileClick(index)}
                    aria-label={isEmpty ? 'Empty space' : `Puzzle tile ${tileValue + 1}`}
                    style={
                      isEmpty
                        ? undefined
                        : {
                            backgroundImage: `url("${activePhoto.url}")`,
                            backgroundSize: '300% 300%',
                            backgroundPosition: `${bgX}% ${bgY}%`,
                          }
                    }
                    className={`relative h-full w-full rounded-xl transition-transform duration-150 ${
                      isEmpty
                        ? 'cursor-default border border-dashed border-champagne-300/20 bg-burgundy-950/40'
                        : 'cursor-pointer border border-champagne-300/45 shadow-sm hover:scale-[1.02] active:scale-95'
                    }`}
                  >
                    {!isEmpty && (
                      <span className="absolute bottom-1 right-1.5 rounded bg-obsidian/65 px-1 text-[9px] font-bold text-champagne-200/80">
                        {tileValue + 1}
                      </span>
                    )}
                  </button>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Photo Picker Strip */}
        <div className="mt-7 flex flex-wrap items-center justify-center gap-2">
          {pool.map((p, idx) => (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                audioEngine.playSoftClick();
                setPhotoIdx(idx);
              }}
              aria-label={`Choose puzzle photo ${idx + 1}`}
              className={`h-11 w-11 overflow-hidden rounded-xl border transition ${
                idx === photoIdx % pool.length
                  ? 'scale-110 border-champagne-300 shadow-gold'
                  : 'border-champagne-300/20 opacity-60 hover:opacity-100'
              }`}
            >
              <img
                src={p.url}
                alt={p.subtitle || `Option ${idx + 1}`}
                loading="lazy"
                className="h-full w-full object-cover object-top"
              />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
