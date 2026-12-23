import { FormEvent, useEffect, useRef, useState } from 'react';
import { Loader2, RotateCcw } from 'lucide-react';
import {
  FALLBACK_PUZZLE_SCORES,
  IDENTITY,
  type PuzzleScore,
} from '../data/museumData';

interface EvidencePuzzleProps {
  open: boolean;
  onClose: () => void;
  onToast: (message: string) => void;
}

const GRID = 4;
const TOTAL = GRID * GRID;
const LOCAL_SCORES_KEY = 'ptp_evidence_puzzle_scores_v1';

function createShuffledTiles(): number[] {
  const arr = Array.from({ length: TOTAL }, (_, i) => i);
  do {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
  } while (arr.every((v, idx) => v === idx));
  return arr;
}

function formatTime(ms: number): string {
  const totalTenths = Math.floor(ms / 100);
  const tenths = totalTenths % 10;
  const totalSec = Math.floor(totalTenths / 10);
  const sec = totalSec % 60;
  const min = Math.floor(totalSec / 60);
  return `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}.${tenths}`;
}

function loadLocalScores(): PuzzleScore[] {
  try {
    const raw = window.localStorage.getItem(LOCAL_SCORES_KEY);
    if (!raw) return FALLBACK_PUZZLE_SCORES;
    const parsed = JSON.parse(raw) as PuzzleScore[];
    return Array.isArray(parsed) ? parsed : FALLBACK_PUZZLE_SCORES;
  } catch {
    return FALLBACK_PUZZLE_SCORES;
  }
}

function mergeBestScores(list: PuzzleScore[]): PuzzleScore[] {
  const bestByName = new Map<string, PuzzleScore>();
  for (const item of list) {
    const key = item.name.trim().toLowerCase();
    const existing = bestByName.get(key);
    if (!existing || item.solve_ms < existing.solve_ms) {
      bestByName.set(key, item);
    }
  }
  return Array.from(bestByName.values())
    .sort((a, b) => a.solve_ms - b.solve_ms)
    .slice(0, 25);
}

function saveLocalScores(scores: PuzzleScore[]) {
  try {
    window.localStorage.setItem(LOCAL_SCORES_KEY, JSON.stringify(mergeBestScores(scores)));
  } catch {
    // ignore storage limits
  }
}

export function EvidencePuzzle({ open, onClose, onToast }: EvidencePuzzleProps) {
  const [tiles, setTiles] = useState<number[]>(() => createShuffledTiles());
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [startMs, setStartMs] = useState<number | null>(null);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [isSolved, setIsSolved] = useState(false);
  const [solvedMs, setSolvedMs] = useState<number | null>(null);
  const [gaveUp, setGaveUp] = useState(false);
  const [wrongTiles, setWrongTiles] = useState<Set<number>>(new Set());
  const [verifyMsg, setVerifyMsg] = useState<string | null>(null);

  const [scores, setScores] = useState<PuzzleScore[]>([]);
  const [usingLocal, setUsingLocal] = useState(false);
  const [name, setName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const startMsRef = useRef<number | null>(null);
  const startedAtEpochRef = useRef<number | null>(null);
  const pulseTimerRef = useRef<number | null>(null);
  const timerRef = useRef<number | null>(null);

  const stopTimer = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  const clearWrongPulse = () => {
    if (pulseTimerRef.current !== null) {
      window.clearTimeout(pulseTimerRef.current);
      pulseTimerRef.current = null;
    }
  };

  const markSolved = () => {
    stopTimer();
    clearWrongPulse();
    setWrongTiles(new Set());
    setVerifyMsg(null);
    const finalMs =
      startMsRef.current !== null
        ? Math.max(100, Math.round(performance.now() - startMsRef.current))
        : Math.max(100, Math.round(elapsedMs));
    setElapsedMs(finalMs);
    setSolvedMs(finalMs);
    setIsSolved(true);
    setSelectedIdx(null);
    setDragIdx(null);
  };

  useEffect(() => {
    if (!open) return;
    stopTimer();
    clearWrongPulse();
    startMsRef.current = null;
    startedAtEpochRef.current = null;
    setTiles(createShuffledTiles());
    setSelectedIdx(null);
    setDragIdx(null);
    setStartMs(null);
    setElapsedMs(0);
    setIsSolved(false);
    setSolvedMs(null);
    setGaveUp(false);
    setWrongTiles(new Set());
    setVerifyMsg(null);
    setSubmitted(false);
    setErrorMsg(null);
    setName('');

    let active = true;
    fetch('/api/puzzle-scores', { headers: { Accept: 'application/json' } })
      .then((res) => {
        if (!res.ok) throw new Error('fallback');
        return res.json() as Promise<{ scores?: PuzzleScore[] }>;
      })
      .then((data) => {
        if (!active) return;
        setScores(Array.isArray(data.scores) ? mergeBestScores(data.scores) : []);
        setUsingLocal(false);
      })
      .catch(() => {
        if (!active) return;
        setScores(mergeBestScores(loadLocalScores()));
        setUsingLocal(true);
      });

    return () => {
      active = false;
      stopTimer();
      clearWrongPulse();
    };
  }, [open]);

  // Dedicated useEffect solve detection whenever tiles change
  useEffect(() => {
    if (!open || isSolved || gaveUp || startMs === null) return;
    const solved = tiles.every((tile, index) => tile === index);
    if (solved) {
      markSolved();
    }
  }, [tiles, open, isSolved, gaveUp, startMs]);

  // Live timer while active
  useEffect(() => {
    if (!open || startMs === null || isSolved || gaveUp) {
      stopTimer();
      return;
    }
    stopTimer();
    timerRef.current = window.setInterval(() => {
      if (startMsRef.current !== null) {
        setElapsedMs(performance.now() - startMsRef.current);
      }
    }, 100);
    return () => stopTimer();
  }, [open, startMs, isSolved, gaveUp]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const isRevealed = isSolved || gaveUp;

  const ensureStarted = () => {
    if (startMsRef.current === null) {
      const now = performance.now();
      startMsRef.current = now;
      startedAtEpochRef.current = Date.now();
      setStartMs(now);
    }
  };

  const handleReset = () => {
    stopTimer();
    clearWrongPulse();
    startMsRef.current = null;
    startedAtEpochRef.current = null;
    setTiles(createShuffledTiles());
    setSelectedIdx(null);
    setDragIdx(null);
    setStartMs(null);
    setElapsedMs(0);
    setIsSolved(false);
    setSolvedMs(null);
    setGaveUp(false);
    setWrongTiles(new Set());
    setVerifyMsg(null);
    setSubmitted(false);
    setErrorMsg(null);
  };

  const handleGiveUp = () => {
    if (isRevealed) return;
    stopTimer();
    clearWrongPulse();
    setTiles(Array.from({ length: TOTAL }, (_, i) => i));
    setSelectedIdx(null);
    setDragIdx(null);
    setWrongTiles(new Set());
    setVerifyMsg(null);
    setGaveUp(true);
  };

  const handleVerify = () => {
    if (isRevealed) return;
    const misplaced: number[] = [];
    tiles.forEach((tile, index) => {
      if (tile !== index) misplaced.push(index);
    });

    if (misplaced.length === 0) {
      markSolved();
      return;
    }

    clearWrongPulse();
    setWrongTiles(new Set(misplaced));
    setVerifyMsg(
      misplaced.length === 1
        ? '1 tile out of place'
        : `${misplaced.length} tiles out of place`,
    );

    pulseTimerRef.current = window.setTimeout(() => {
      setWrongTiles(new Set());
      pulseTimerRef.current = null;
    }, 600);
  };

  const swapTiles = (a: number, b: number) => {
    if (isRevealed || a === b) return;
    ensureStarted();
    setVerifyMsg(null);
    setWrongTiles(new Set());
    setTiles((prev) => {
      const next = [...prev];
      [next[a], next[b]] = [next[b], next[a]];
      return next;
    });
  };

  const handleTileClick = (idx: number) => {
    if (isRevealed) return;
    ensureStarted();
    if (selectedIdx === null) {
      setSelectedIdx(idx);
      return;
    }
    if (selectedIdx === idx) {
      setSelectedIdx(null);
      return;
    }
    swapTiles(selectedIdx, idx);
    setSelectedIdx(null);
  };

  const handleSubmitScore = async (e: FormEvent) => {
    e.preventDefault();
    if (solvedMs === null) return;
    const cleanName = name.trim().slice(0, 40);
    if (!cleanName) {
      setErrorMsg('Enter your name (max 40 chars).');
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);

    if (!usingLocal) {
      try {
        const res = await fetch('/api/puzzle-scores', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: cleanName,
            solve_ms: solvedMs,
            ...(startedAtEpochRef.current ? { started_at: startedAtEpochRef.current } : {}),
          }),
        });
        const payload = (await res.json().catch(() => ({}))) as {
          score?: PuzzleScore;
          personal_best?: boolean;
          error?: string;
        };
        if (res.ok && payload.score) {
          setScores((prev) => mergeBestScores([...prev, payload.score!]));
          setSubmitted(true);
          setName('');
          onToast(
            payload.personal_best === false
              ? 'Faster personal best already on board.'
              : 'New personal best recorded.',
          );
          setSubmitting(false);
          return;
        }
        if (res.status !== 404 && res.status !== 503) {
          setErrorMsg(payload.error ?? 'Could not save solve time.');
          setSubmitting(false);
          return;
        }
        setUsingLocal(true);
      } catch {
        setUsingLocal(true);
      }
    }

    const entry: PuzzleScore = {
      id: `local-${Date.now()}`,
      name: cleanName,
      solve_ms: solvedMs,
      created_at: new Date().toISOString(),
    };
    const next = mergeBestScores([...scores, entry]);
    setScores(next);
    saveLocalScores(next);
    setSubmitted(true);
    setName('');
    onToast('Saved locally (preview mode).');
    setSubmitting(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Evidence Puzzle"
    >
      <button
        type="button"
        aria-label="Close puzzle"
        onClick={onClose}
        className="absolute inset-0 bg-black/86"
      />

      <aside className="crt-terminal relative z-10 flex max-h-[92dvh] w-full max-w-[400px] flex-col overflow-hidden font-mono">
        <div className="flex items-center justify-between border-b border-[rgba(74,222,128,0.26)] bg-[#070C07] px-3 py-2 text-[10.5px]">
          <span className="text-[#4ADE80]">EVIDENCE PUZZLE // 4×4</span>
          <button
            type="button"
            onClick={onClose}
            className="ctrl-press rounded-[2px] border border-[rgba(74,222,128,0.3)] px-2 py-0.5 text-[10px] text-[#4ADE80]"
          >
            [ CLOSE // ESC ]
          </button>
        </div>

        <div className="sheet-scroll space-y-3 p-3.5">
          <div className="flex items-center justify-between text-[11px]">
            <span className="tabular-nums text-[#86EFAC]">
              TIME: {formatTime(solvedMs ?? elapsedMs)}
            </span>
            <span
              className={[
                'text-[10px]',
                isSolved ? 'font-semibold text-[#4ADE80]' : 'text-[#22C55E]/75',
              ].join(' ')}
            >
              {isSolved ? 'SOLVED' : gaveUp ? 'REVEALED' : 'ACTIVE'}
            </span>
          </div>

          <p className="text-[10.5px] text-[#22C55E]/75">
            Tap or drag two tiles to swap and reconstruct the portrait.
          </p>

          {/* 4×4 Portrait Grid */}
          <div
            className={[
              'mx-auto grid aspect-square w-full max-w-[320px] grid-cols-4 gap-1 rounded-[2px] border bg-[#030503] p-1 transition-[border-color,box-shadow] duration-200',
              isSolved
                ? 'border-[#4ADE80] shadow-[0_0_26px_rgba(74,222,128,0.45)] animate-pulse'
                : 'border-[rgba(74,222,128,0.3)]',
            ].join(' ')}
            style={isSolved ? { animationIterationCount: 2 } : undefined}
          >
            {tiles.map((pieceId, idx) => {
              const targetRow = Math.floor(pieceId / GRID);
              const targetCol = pieceId % GRID;
              const isSelected = selectedIdx === idx;
              const isWrong = wrongTiles.has(idx);
              return (
                <button
                  key={`${idx}-${pieceId}`}
                  type="button"
                  draggable={!isRevealed}
                  onDragStart={() => {
                    ensureStarted();
                    setDragIdx(idx);
                  }}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => {
                    if (dragIdx !== null) {
                      swapTiles(dragIdx, idx);
                      setDragIdx(null);
                      setSelectedIdx(null);
                    }
                  }}
                  onClick={() => handleTileClick(idx)}
                  aria-label={`Tile ${idx + 1}`}
                  className={[
                    'relative h-full w-full overflow-hidden rounded-[1px] transition-[transform,opacity,border-color,box-shadow] duration-150',
                    isWrong
                      ? 'border-2 border-[#B91C1C] shadow-[inset_0_0_0_1px_rgba(185,28,28,0.7),0_0_10px_rgba(185,28,28,0.6)] animate-pulse'
                      : isSelected
                        ? 'ring-2 ring-[#4ADE80] brightness-110'
                        : isRevealed
                          ? 'border border-transparent'
                          : 'border border-[rgba(74,222,128,0.18)]',
                  ].join(' ')}
                  style={{
                    backgroundImage: `url("${IDENTITY.portrait}")`,
                    backgroundSize: '400% 400%',
                    backgroundPosition: `${(targetCol / (GRID - 1)) * 100}% ${(targetRow / (GRID - 1)) * 100}%`,
                    filter: isRevealed ? 'grayscale(0)' : 'grayscale(1) contrast(1.06)',
                  }}
                />
              );
            })}
          </div>

          {/* Verify feedback count */}
          {verifyMsg && (
            <p
              role="status"
              className="text-center text-[11px] font-medium text-[#FCA5A5]"
            >
              {verifyMsg}
            </p>
          )}

          {/* Compact [ VERIFY ], [ RESET ], and [ GIVE UP ] controls */}
          <div className="flex flex-wrap items-center justify-center gap-2">
            {!isRevealed && (
              <button
                type="button"
                onClick={handleVerify}
                className="ctrl-press rounded-[2px] border border-[rgba(74,222,128,0.55)] bg-[rgba(74,222,128,0.08)] px-2.5 py-1 text-[10px] font-semibold text-[#4ADE80]"
              >
                [ VERIFY ]
              </button>
            )}
            <button
              type="button"
              onClick={handleReset}
              className="ctrl-press inline-flex items-center gap-1 rounded-[2px] border border-[rgba(74,222,128,0.35)] px-2.5 py-1 text-[10px] text-[#4ADE80]"
            >
              <RotateCcw className="h-3 w-3" strokeWidth={1.75} />
              <span>[ RESET ]</span>
            </button>
            {!isRevealed && (
              <button
                type="button"
                onClick={handleGiveUp}
                className="ctrl-press rounded-[2px] border border-[rgba(244,239,230,0.2)] px-2.5 py-1 text-[10px] text-[#C5BAA8]"
              >
                [ GIVE UP ]
              </button>
            )}
          </div>

          {/* Completion Log Solve Time Form */}
          {isSolved && solvedMs !== null && (
            <div className="space-y-2 rounded-[2px] border border-[rgba(74,222,128,0.45)] bg-[#071209] p-3">
              <p className="text-[11px] font-semibold text-[#4ADE80]">
                &gt; Log Solve Time — {formatTime(solvedMs)}
              </p>

              {!submitted ? (
                <form onSubmit={handleSubmitScore} className="flex gap-1.5">
                  <input
                    type="text"
                    value={name}
                    maxLength={40}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    aria-label="Your name"
                    className="min-w-0 flex-1 rounded-[2px] border border-[rgba(74,222,128,0.3)] bg-[#030503] px-2 py-1 text-[16px] text-[#86EFAC] placeholder:text-[#22C55E]/45 focus:outline-none sm:text-[11px]"
                  />
                  <button
                    type="submit"
                    disabled={submitting}
                    className="ctrl-press inline-flex shrink-0 items-center justify-center rounded-[2px] bg-[#4ADE80] px-2.5 py-1 text-[10.5px] font-semibold text-[#050805]"
                  >
                    {submitting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : 'LOG TIME'}
                  </button>
                </form>
              ) : (
                <p className="text-[10.5px] text-[#86EFAC]">
                  Logged to {usingLocal ? 'local preview' : 'D1'} leaderboard.
                </p>
              )}

              {errorMsg && (
                <p role="alert" className="text-[10px] text-[#F87171]">
                  {errorMsg}
                </p>
              )}
            </div>
          )}

          {/* Leaderboard */}
          <div className="border-t border-[rgba(74,222,128,0.2)] pt-2.5">
            <p className="mb-1.5 text-[10px] text-[#22C55E]/80">
              // FASTEST SOLVES {usingLocal ? '(PREVIEW)' : ''}
            </p>
            {scores.length === 0 ? (
              <p className="text-[10.5px] text-[#22C55E]/55">
                No logged solves yet.
              </p>
            ) : (
              <ol className="space-y-1 text-[11px]">
                {scores.slice(0, 6).map((s, idx) => (
                  <li key={s.id} className="flex items-center justify-between text-[#86EFAC]">
                    <span className="truncate">
                      {idx + 1}. {s.name}
                    </span>
                    <span className="ml-2 shrink-0 tabular-nums text-[#4ADE80]">
                      {formatTime(s.solve_ms)}
                    </span>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </div>
      </aside>
    </div>
  );
}
