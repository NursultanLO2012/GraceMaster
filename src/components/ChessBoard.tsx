import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Chess, type Color, type PieceSymbol, type Square } from 'chess.js';
import type { BoardArrow, BoardTheme, MoveClassification, PieceStyleId } from '../types/chess';
import { ChessPiece } from './ChessPieces';
import { ClassificationBadge } from './ClassificationBadge';

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
const RANKS = ['8', '7', '6', '5', '4', '3', '2', '1'];

interface ChessBoardProps {
  fen: string;
  theme: BoardTheme;
  pieceStyle: PieceStyleId;
  flipped: boolean;
  lastMove?: { from: string; to: string } | null;
  classification?: MoveClassification | null;
  bestMoveArrow?: { from: string; to: string } | null;
  showBestMoveArrow: boolean;
  showSpecialArrows?: boolean;
  interactive?: boolean;
  onUserMove?: (from: string, to: string, promotion?: string) => void;
}

interface BoardPiece {
  square: string;
  color: Color;
  type: PieceSymbol;
}

interface AnimGhost {
  key: string;
  color: Color;
  type: PieceSymbol;
  square: string;
}

interface StyledArrow extends BoardArrow {
  variant?: 'default' | 'best' | 'brilliant' | 'great';
}

function squareToGrid(square: string, flipped: boolean): { col: number; row: number } {
  const fileIdx = FILES.indexOf(square[0]);
  const rankIdx = RANKS.indexOf(square[1]);
  if (flipped) {
    return { col: 7 - fileIdx, row: 7 - rankIdx };
  }
  return { col: fileIdx, row: rankIdx };
}

function clientToSquare(
  clientX: number,
  clientY: number,
  rect: DOMRect,
  flipped: boolean
): string | null {
  const x = clientX - rect.left;
  const y = clientY - rect.top;
  if (x < 0 || y < 0 || x >= rect.width || y >= rect.height) return null;
  const col = Math.floor((x / rect.width) * 8);
  const row = Math.floor((y / rect.height) * 8);
  const file = flipped ? FILES[7 - col] : FILES[col];
  const rank = flipped ? RANKS[7 - row] : RANKS[row];
  return file && rank ? `${file}${rank}` : null;
}

function readBoardPieces(fen: string): BoardPiece[] {
  const c = new Chess();
  try {
    c.load(fen);
  } catch {
    return [];
  }
  const board = c.board();
  const list: BoardPiece[] = [];
  for (let r = 0; r < 8; r++) {
    for (let f = 0; f < 8; f++) {
      const sq = board[r][f];
      if (sq) {
        list.push({ square: sq.square, color: sq.color, type: sq.type });
      }
    }
  }
  return list;
}

/**
 * Computes exact from-square -> to-square mapping between two FEN board snapshots
 * so EVERY moved piece (normal move, capture, promotion, castling, step back/forward)
 * glides smoothly using the Web Animations API.
 */
function computeMoveMappings(
  prevPieces: BoardPiece[],
  nextPieces: BoardPiece[],
  lastMove: { from: string; to: string } | null | undefined
): {
  fromSquareByDest: Map<string, string>;
  capturedPieces: BoardPiece[];
} {
  const fromSquareByDest = new Map<string, string>();
  const usedPrev = new Set<string>();
  const remainingNext: BoardPiece[] = [];

  const prevBySq = new Map<string, BoardPiece>();
  for (const p of prevPieces) prevBySq.set(p.square, p);

  // 1. Anchored pieces (same square, color, type)
  for (const np of nextPieces) {
    const exact = prevBySq.get(np.square);
    if (exact && exact.color === np.color && exact.type === np.type) {
      usedPrev.add(exact.square);
    } else {
      remainingNext.push(np);
    }
  }

  // 2. Explicit lastMove mapping (handles captures & promotions cleanly)
  const stillRemaining: BoardPiece[] = [];
  if (lastMove && !usedPrev.has(lastMove.from)) {
    const mover = prevBySq.get(lastMove.from);
    let matchedExplicit = false;
    for (const np of remainingNext) {
      if (
        !matchedExplicit &&
        mover &&
        np.square === lastMove.to &&
        np.color === mover.color
      ) {
        fromSquareByDest.set(np.square, mover.square);
        usedPrev.add(mover.square);
        matchedExplicit = true;
      } else {
        stillRemaining.push(np);
      }
    }
  } else {
    stillRemaining.push(...remainingNext);
  }

  // 3. Nearest piece of same color & type (castling rook, stepping backward, jump in move list)
  for (const np of stillRemaining) {
    const nf = FILES.indexOf(np.square[0]);
    const nr = RANKS.indexOf(np.square[1]);
    let best: BoardPiece | null = null;
    let bestDist = Infinity;

    for (const p of prevPieces) {
      if (usedPrev.has(p.square) || p.color !== np.color || p.type !== np.type) continue;
      const pf = FILES.indexOf(p.square[0]);
      const pr = RANKS.indexOf(p.square[1]);
      const d = Math.hypot(nf - pf, nr - pr);
      if (d < bestDist) {
        bestDist = d;
        best = p;
      }
    }

    if (best) {
      fromSquareByDest.set(np.square, best.square);
      usedPrev.add(best.square);
    }
  }

  // 4. Removed pieces (captured) to fade out gently underneath
  const capturedPieces = prevPieces.filter((p) => !usedPrev.has(p.square));

  return { fromSquareByDest, capturedPieces };
}

const SLIDE_DURATION_MS = 380;
const SLIDE_EASING = 'cubic-bezier(0.25, 0.46, 0.45, 0.94)';

export function ChessBoard({
  fen,
  theme,
  pieceStyle,
  flipped,
  lastMove,
  classification,
  bestMoveArrow,
  showBestMoveArrow,
  showSpecialArrows = true,
  interactive = true,
  onUserMove,
}: ChessBoardProps) {
  const boardRef = useRef<HTMLDivElement | null>(null);
  const pieceElsRef = useRef<Map<string, HTMLDivElement>>(new Map());
  const prevSnapshotRef = useRef<{ fen: string; pieces: BoardPiece[]; flipped: boolean }>({
    fen,
    pieces: readBoardPieces(fen),
    flipped,
  });
  const ghostSeqRef = useRef(0);
  const ghostTimersRef = useRef<Set<number>>(new Set());
  const dragFromRef = useRef<string | null>(null);
  const rightDragStart = useRef<string | null>(null);

  useEffect(() => {
    const timers = ghostTimersRef.current;
    return () => {
      timers.forEach((id) => window.clearTimeout(id));
      timers.clear();
    };
  }, []);

  const [selectedSquare, setSelectedSquare] = useState<string | null>(null);
  const [draggingFrom, setDraggingFrom] = useState<string | null>(null);
  const [userArrows, setUserArrows] = useState<BoardArrow[]>([]);
  const [userHighlights, setUserHighlights] = useState<Record<string, string>>({});
  const [ghosts, setGhosts] = useState<AnimGhost[]>([]);

  const pieces = useMemo(() => readBoardPieces(fen), [fen]);

  const chess = useMemo(() => {
    const c = new Chess();
    try {
      c.load(fen);
    } catch {
      // Keep default position on malformed FEN
    }
    return c;
  }, [fen]);

  // Guaranteed smooth sliding via Web Animations API BEFORE browser paints the new position!
  useLayoutEffect(() => {
    const prev = prevSnapshotRef.current;
    const isFlipChange = prev.flipped !== flipped;
    const isFenChange = prev.fen !== fen;

    prevSnapshotRef.current = { fen, pieces, flipped };

    if (!isFenChange || isFlipChange) {
      setSelectedSquare(null);
      return;
    }

    const wasDraggedHere =
      dragFromRef.current !== null &&
      lastMove &&
      dragFromRef.current === lastMove.from;
    dragFromRef.current = null;
    setSelectedSquare(null);

    if (wasDraggedHere) {
      return;
    }

    const { fromSquareByDest, capturedPieces } = computeMoveMappings(
      prev.pieces,
      pieces,
      lastMove
    );

    // Trigger smooth WAAPI glide on every moved piece (supports multiple pieces like castling!)
    fromSquareByDest.forEach((fromSq, destSq) => {
      const el = pieceElsRef.current.get(destSq);
      if (!el) return;

      const fromG = squareToGrid(fromSq, flipped);
      const toG = squareToGrid(destSq, flipped);
      const dx = (fromG.col - toG.col) * 100;
      const dy = (fromG.row - toG.row) * 100;
      if (dx === 0 && dy === 0) return;

      // Cancel any prior in-flight animation on this node
      el.getAnimations().forEach((anim) => anim.cancel());

      const prevZ = el.style.zIndex;
      el.style.zIndex = '35';

      const anim = el.animate(
        [
          {
            transform: `translate3d(${fromG.col * 100}%, ${fromG.row * 100}%, 0) scale(1.06)`,
          },
          {
            transform: `translate3d(${toG.col * 100}%, ${toG.row * 100}%, 0) scale(1)`,
          },
        ],
        {
          duration: SLIDE_DURATION_MS,
          easing: SLIDE_EASING,
        }
      );

      anim.onfinish = () => {
        el.style.zIndex = prevZ;
      };
      anim.oncancel = () => {
        el.style.zIndex = prevZ;
      };
    });

    // Softly fade out captured pieces underneath the arriving piece
    if (capturedPieces.length > 0) {
      const newGhosts = capturedPieces.map((cp) => ({
        key: `g-${ghostSeqRef.current++}-${cp.square}`,
        color: cp.color,
        type: cp.type,
        square: cp.square,
      }));
      setGhosts((curr) => [...curr, ...newGhosts]);

      const ghostKeys = new Set(newGhosts.map((g) => g.key));
      const t = window.setTimeout(() => {
        ghostTimersRef.current.delete(t);
        setGhosts((curr) => curr.filter((g) => !ghostKeys.has(g.key)));
      }, SLIDE_DURATION_MS + 40);
      ghostTimersRef.current.add(t);
    }
  }, [fen, pieces, flipped, lastMove]);

  const legalTargets = useMemo(() => {
    if (!selectedSquare) return new Map<string, boolean>();
    const map = new Map<string, boolean>();
    const moves = chess.moves({ square: selectedSquare as Square, verbose: true });
    for (const m of moves) {
      map.set(m.to, Boolean(m.captured));
    }
    return map;
  }, [chess, selectedSquare]);

  const checkedKingSquare = useMemo(() => {
    if (!chess.inCheck()) return null;
    const turn = chess.turn();
    const b = chess.board();
    for (let r = 0; r < 8; r++) {
      for (let f = 0; f < 8; f++) {
        const piece = b[r][f];
        if (piece && piece.type === 'k' && piece.color === turn) {
          return piece.square;
        }
      }
    }
    return null;
  }, [chess]);

  const clearMarkings = () => {
    if (userArrows.length > 0) setUserArrows([]);
    if (Object.keys(userHighlights).length > 0) setUserHighlights({});
  };

  const tryMove = (from: string, to: string, viaDrag = false) => {
    if (!interactive || !onUserMove) return false;
    const moves = chess.moves({ square: from as Square, verbose: true });
    const match = moves.find((m) => m.to === to);
    if (!match) return false;
    const promotion = match.promotion ? 'q' : undefined;
    if (viaDrag) {
      dragFromRef.current = from;
    }
    setSelectedSquare(null);
    setDraggingFrom(null);
    clearMarkings();
    onUserMove(from, to, promotion);
    return true;
  };

  const handleSquareClick = (sq: string) => {
    if (!interactive) return;
    clearMarkings();

    if (selectedSquare && selectedSquare !== sq) {
      if (tryMove(selectedSquare, sq, false)) return;
    }

    const piece = chess.get(sq as Square);
    if (piece && piece.color === chess.turn()) {
      setSelectedSquare((prev) => (prev === sq ? null : sq));
    } else {
      setSelectedSquare(null);
    }
  };

  const handleDragStart = (sq: string, e: React.DragEvent) => {
    if (!interactive) return;
    const piece = chess.get(sq as Square);
    if (!piece || piece.color !== chess.turn()) {
      e.preventDefault();
      return;
    }
    clearMarkings();
    setSelectedSquare(sq);
    setDraggingFrom(sq);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', sq);
  };

  const handleDrop = (targetSq: string, e: React.DragEvent) => {
    e.preventDefault();
    const fromSq = draggingFrom || e.dataTransfer.getData('text/plain');
    if (fromSq && fromSq !== targetSq) {
      tryMove(fromSq, targetSq, true);
    }
    setDraggingFrom(null);
  };

  const handleMouseDown = (sq: string, e: React.MouseEvent) => {
    if (e.button === 2) {
      rightDragStart.current = sq;
    }
  };

  const handleMouseUp = (sq: string, e: React.MouseEvent) => {
    if (e.button !== 2 || !rightDragStart.current) return;
    const start = rightDragStart.current;
    rightDragStart.current = null;

    let color = '#EB9F28';
    if (e.ctrlKey || e.metaKey) color = '#FA412D';
    else if (e.shiftKey) color = '#81B64C';
    else if (e.altKey) color = '#5C8BB0';

    if (start === sq) {
      setUserHighlights((prev) => {
        const next = { ...prev };
        if (next[sq] === color) delete next[sq];
        else next[sq] = color;
        return next;
      });
    } else {
      setUserArrows((prev) => {
        const exists = prev.findIndex((a) => a.from === start && a.to === sq);
        if (exists >= 0) return prev.filter((_, idx) => idx !== exists);
        return [...prev, { from: start, to: sq, color, opacity: 0.85 }];
      });
    }
  };

  const handleBoardMouseUp = (e: React.MouseEvent) => {
    if (e.button !== 2 || !rightDragStart.current || !boardRef.current) return;
    const sq = clientToSquare(e.clientX, e.clientY, boardRef.current.getBoundingClientRect(), flipped);
    if (sq) handleMouseUp(sq, e);
    else rightDragStart.current = null;
  };

  const combinedArrows: StyledArrow[] = useMemo(() => {
    const arr: StyledArrow[] = [];

    if (showSpecialArrows && lastMove && lastMove.from !== lastMove.to) {
      if (classification === 'brilliant') {
        arr.push({
          from: lastMove.from,
          to: lastMove.to,
          color: '#26C2A3',
          opacity: 0.94,
          variant: 'brilliant',
        });
      } else if (classification === 'great') {
        arr.push({
          from: lastMove.from,
          to: lastMove.to,
          color: '#5C8BB0',
          opacity: 0.92,
          variant: 'great',
        });
      }
    }

    if (
      showBestMoveArrow &&
      bestMoveArrow &&
      bestMoveArrow.from &&
      bestMoveArrow.to &&
      bestMoveArrow.from !== bestMoveArrow.to
    ) {
      arr.push({
        from: bestMoveArrow.from,
        to: bestMoveArrow.to,
        color: '#81B64C',
        opacity: 0.86,
        variant: 'best',
      });
    }

    return [...arr, ...userArrows.map((a) => ({ ...a, variant: 'default' as const }))];
  }, [bestMoveArrow, classification, lastMove, showBestMoveArrow, showSpecialArrows, userArrows]);

  const badgePos = useMemo(() => {
    if (!lastMove || !classification) return null;
    return squareToGrid(lastMove.to, flipped);
  }, [lastMove, classification, flipped]);

  return (
    <div
      ref={boardRef}
      className="relative w-full aspect-square rounded-[4px] overflow-hidden select-none shadow-[0_14px_34px_rgba(0,0,0,0.45)] ring-1 ring-black/40"
      onContextMenu={(e) => e.preventDefault()}
      onMouseUp={handleBoardMouseUp}
    >
      {/* Layer 1: Board Squares */}
      <div className="grid grid-cols-8 grid-rows-8 w-full h-full">
        {Array.from({ length: 64 }).map((_, idx) => {
          const rIdx = Math.floor(idx / 8);
          const cIdx = idx % 8;
          const fileIdx = flipped ? 7 - cIdx : cIdx;
          const rankIdx = flipped ? 7 - rIdx : rIdx;
          const sq = `${FILES[fileIdx]}${RANKS[rankIdx]}`;
          const isLight = (fileIdx + rankIdx) % 2 === 0;
          const isLast = lastMove && (lastMove.from === sq || lastMove.to === sq);
          const isSelected = selectedSquare === sq;
          const isLegal = legalTargets.has(sq);
          const isCaptureLegal = legalTargets.get(sq) === true;
          const isChecked = checkedKingSquare === sq;
          const customMark = userHighlights[sq];

          let bgColor = isLight ? theme.light : theme.dark;
          if (isLast || isSelected) {
            bgColor = isLight ? theme.highlightLight : theme.highlightDark;
          }

          const coordColor = isLight ? theme.coordLight : theme.coordDark;
          const showRank = cIdx === 0;
          const showFile = rIdx === 7;

          return (
            <div
              key={sq}
              data-square={sq}
              onClick={() => handleSquareClick(sq)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => handleDrop(sq, e)}
              onMouseDown={(e) => handleMouseDown(sq, e)}
              onMouseUp={(e) => {
                if (e.button === 2) {
                  e.stopPropagation();
                  handleMouseUp(sq, e);
                }
              }}
              className="relative flex items-center justify-center cursor-pointer transition-colors duration-200"
              style={{ backgroundColor: bgColor }}
            >
              {customMark && (
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{ backgroundColor: customMark, opacity: 0.42 }}
                />
              )}

              {isChecked && (
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background:
                      'radial-gradient(circle, rgba(250,65,45,0.92) 0%, rgba(202,52,49,0.55) 55%, rgba(202,52,49,0) 80%)',
                  }}
                />
              )}

              {showRank && (
                <span
                  className="absolute top-[2px] left-[3px] text-[10px] sm:text-[11px] font-bold leading-none pointer-events-none"
                  style={{ color: coordColor }}
                >
                  {RANKS[rankIdx]}
                </span>
              )}
              {showFile && (
                <span
                  className="absolute bottom-[2px] right-[3px] text-[10px] sm:text-[11px] font-bold leading-none pointer-events-none"
                  style={{ color: coordColor }}
                >
                  {FILES[fileIdx]}
                </span>
              )}

              {isLegal && !isCaptureLegal && (
                <div className="absolute w-[28%] h-[28%] rounded-full bg-black/22 pointer-events-none z-20" />
              )}
              {isLegal && isCaptureLegal && (
                <div className="absolute inset-[6%] rounded-full border-[5px] border-black/22 pointer-events-none z-20" />
              )}
            </div>
          );
        })}
      </div>

      {/* Layer 2a: Gently fading captured pieces */}
      {ghosts.length > 0 && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden z-[8]">
          {ghosts.map((g) => {
            const { col, row } = squareToGrid(g.square, flipped);
            return (
              <div
                key={g.key}
                ref={(el) => {
                  if (!el) return;
                  if (el.getAnimations().length > 0) return;
                  el.animate(
                    [
                      {
                        opacity: 1,
                        transform: `translate3d(${col * 100}%, ${row * 100}%, 0) scale(1)`,
                      },
                      {
                        opacity: 0,
                        transform: `translate3d(${col * 100}%, ${row * 100}%, 0) scale(0.75)`,
                      },
                    ],
                    {
                      duration: 280,
                      easing: 'ease-out',
                      fill: 'forwards',
                    }
                  );
                }}
                className="absolute top-0 left-0 w-[12.5%] h-[12.5%] flex items-center justify-center"
                style={{
                  transform: `translate3d(${col * 100}%, ${row * 100}%, 0)`,
                }}
              >
                <div className="w-[90%] h-[90%] flex items-center justify-center">
                  <ChessPiece color={g.color} type={g.type} style={pieceStyle} />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Layer 2b: Active Chess Pieces (animated via Web Animations API!) */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-[12]">
        {pieces.map((p) => {
          const { col, row } = squareToGrid(p.square, flipped);
          const isTurnPiece = p.color === chess.turn();
          const isDragging = draggingFrom === p.square;
          const isMovingDest = lastMove?.to === p.square;

          return (
            <div
              key={`${p.square}-${p.color}-${p.type}`}
              ref={(el) => {
                if (el) {
                  pieceElsRef.current.set(p.square, el);
                } else {
                  pieceElsRef.current.delete(p.square);
                }
              }}
              draggable={interactive && isTurnPiece}
              onDragStart={(e) => handleDragStart(p.square, e)}
              onDragEnd={() => setDraggingFrom(null)}
              onClick={() => handleSquareClick(p.square)}
              onMouseDown={(e) => handleMouseDown(p.square, e)}
              onMouseUp={(e) => {
                if (e.button === 2) {
                  e.stopPropagation();
                  handleMouseUp(p.square, e);
                }
              }}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => handleDrop(p.square, e)}
              className="absolute top-0 left-0 w-[12.5%] h-[12.5%] flex items-center justify-center pointer-events-auto cursor-pointer will-change-transform"
              style={{
                transform: `translate3d(${col * 100}%, ${row * 100}%, 0)`,
                zIndex: isDragging ? 40 : isMovingDest ? 20 : 12,
                opacity: isDragging ? 0.35 : 1,
              }}
            >
              <div className="w-[90%] h-[90%] flex items-center justify-center">
                <ChessPiece color={p.color} type={p.type} style={pieceStyle} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Layer 3: SVG Arrows */}
      {combinedArrows.length > 0 && (
        <svg
          viewBox="0 0 800 800"
          className="absolute inset-0 w-full h-full pointer-events-none z-25"
        >
          <defs>
            <filter id="brilliantGlow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="7" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <filter id="greatGlow" x="-25%" y="-25%" width="150%" height="150%">
              <feGaussianBlur stdDeviation="4.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {combinedArrows.map((arrow, i) => {
            const fromG = squareToGrid(arrow.from, flipped);
            const toG = squareToGrid(arrow.to, flipped);
            const x1 = fromG.col * 100 + 50;
            const y1 = fromG.row * 100 + 50;
            const x2 = toG.col * 100 + 50;
            const y2 = toG.row * 100 + 50;
            const dx = x2 - x1;
            const dy = y2 - y1;
            const len = Math.hypot(dx, dy);
            if (len < 1) return null;
            const ux = dx / len;
            const uy = dy / len;
            const isBrilliant = arrow.variant === 'brilliant';
            const isGreat = arrow.variant === 'great';
            const headLen = isBrilliant ? 36 : isGreat ? 33 : 30;
            const headWidth = isBrilliant ? 26 : isGreat ? 24 : 22;
            const shaftWidth = isBrilliant ? 19 : isGreat ? 17 : 15;
            const lineStartX = x1 + ux * 16;
            const lineStartY = y1 + uy * 16;
            const lineEndX = x2 - ux * (headLen - 4);
            const lineEndY = y2 - uy * (headLen - 4);
            const perpX = -uy;
            const perpY = ux;
            const tipX = x2 - ux * 4;
            const tipY = y2 - uy * 4;
            const baseL = `${lineEndX + perpX * headWidth},${lineEndY + perpY * headWidth}`;
            const baseR = `${lineEndX - perpX * headWidth},${lineEndY - perpY * headWidth}`;

            return (
              <g
                key={`${arrow.variant}-${arrow.from}-${arrow.to}-${i}`}
                opacity={arrow.opacity ?? 0.85}
                filter={
                  isBrilliant
                    ? 'url(#brilliantGlow)'
                    : isGreat
                      ? 'url(#greatGlow)'
                      : undefined
                }
              >
                {(isBrilliant || isGreat) && (
                  <>
                    <line
                      x1={lineStartX}
                      y1={lineStartY}
                      x2={lineEndX}
                      y2={lineEndY}
                      stroke={isBrilliant ? '#B5FFF0' : '#CFE5FA'}
                      strokeWidth={shaftWidth + 7}
                      strokeLinecap="round"
                      opacity={0.75}
                    />
                    <polygon
                      points={`${tipX + ux * 3},${tipY + uy * 3} ${lineEndX + perpX * (headWidth + 4)},${lineEndY + perpY * (headWidth + 4)} ${lineEndX - perpX * (headWidth + 4)},${lineEndY - perpY * (headWidth + 4)}`}
                      fill={isBrilliant ? '#B5FFF0' : '#CFE5FA'}
                      opacity={0.75}
                    />
                  </>
                )}

                <line
                  x1={lineStartX}
                  y1={lineStartY}
                  x2={lineEndX}
                  y2={lineEndY}
                  stroke={arrow.color}
                  strokeWidth={shaftWidth}
                  strokeLinecap="round"
                />
                <polygon points={`${tipX},${tipY} ${baseL} ${baseR}`} fill={arrow.color} />

                {isBrilliant && (
                  <line
                    x1={lineStartX + ux * 8}
                    y1={lineStartY + uy * 8}
                    x2={lineEndX - ux * 6}
                    y2={lineEndY - uy * 6}
                    stroke="#FFFFFF"
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeDasharray="14 14"
                    opacity={0.7}
                  />
                )}
              </g>
            );
          })}
        </svg>
      )}

      {/* Layer 4: Move classification badge on destination square */}
      {badgePos && classification && (
        <div
          key={`${lastMove?.to}-${classification}`}
          className="absolute pointer-events-none z-30 animate-badge-pop"
          style={{
            left: `${badgePos.col * 12.5 + 12.5}%`,
            top: `${badgePos.row * 12.5}%`,
            transform: 'translate(-72%, -18%)',
          }}
        >
          <ClassificationBadge classification={classification} size="md" />
        </div>
      )}
    </div>
  );
}
