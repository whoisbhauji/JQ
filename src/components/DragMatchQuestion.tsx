import React, { useMemo, useState } from 'react';
import { CheckCircle2, XCircle, GripVertical, RotateCcw } from 'lucide-react';
import { DragMatchPair } from '../types/jyotish';
import { RashiSymbolSvg } from './RashiSymbolSvg';

interface DragMatchQuestionProps {
  pairs: DragMatchPair[];
  /** Current mapping: leftId -> rightId */
  mapping: Record<string, string>;
  onChangeMapping: (next: Record<string, string>) => void;
  isLocked: boolean;
  showResults: boolean;
}

function deterministicShuffle<T extends { id: string }>(items: T[]): T[] {
  const arr = [...items];
  // Simple deterministic rotation + swap seeded by concatenated ids so order stays stable during render
  const seed = arr.map((i) => i.id).join('').split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = (seed + i * 7) % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  // Ensure at least one displacement if length > 1
  if (arr.length > 1 && arr.every((item, idx) => item.id === items[idx].id)) {
    [arr[0], arr[1]] = [arr[1], arr[0]];
  }
  return arr;
}

export const DragMatchQuestion: React.FC<DragMatchQuestionProps> = ({
  pairs,
  mapping,
  onChangeMapping,
  isLocked,
  showResults,
}) => {
  const [draggingRightId, setDraggingRightId] = useState<string | null>(null);
  const [selectedRightId, setSelectedRightId] = useState<string | null>(null);
  const [hoverLeftId, setHoverLeftId] = useState<string | null>(null);

  const shuffledRightItems = useMemo(() => deterministicShuffle(pairs), [pairs]);

  const placedRightIds = new Set(Object.values(mapping));
  const availableRightItems = shuffledRightItems.filter((item) => !placedRightIds.has(item.id));

  const assignRightToLeft = (leftId: string, rightId: string) => {
    if (isLocked) return;
    const next: Record<string, string> = { ...mapping };
    // Remove rightId if it was already assigned elsewhere
    for (const [k, v] of Object.entries(next)) {
      if (v === rightId) {
        delete next[k];
      }
    }
    next[leftId] = rightId;
    onChangeMapping(next);
    setSelectedRightId(null);
    setDraggingRightId(null);
    setHoverLeftId(null);
  };

  const clearLeftSlot = (leftId: string) => {
    if (isLocked) return;
    const next = { ...mapping };
    delete next[leftId];
    onChangeMapping(next);
  };

  const handleReset = () => {
    if (isLocked) return;
    onChangeMapping({});
    setSelectedRightId(null);
  };

  const pairById = useMemo(() => {
    const map = new Map<string, DragMatchPair>();
    for (const p of pairs) map.set(p.id, p);
    return map;
  }, [pairs]);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-4 flex-wrap text-xs text-[#94A3B8]">
        <span>
          Drag an emblem card onto its matching Rashi, or click an emblem and then click a slot.
        </span>
        {!isLocked && Object.keys(mapping).length > 0 && (
          <button
            type="button"
            onClick={handleReset}
            className="text-[#EAB354] hover:text-[#F8CE7D] font-medium inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Clear Placements
          </button>
        )}
      </div>

      {/* Draggable Bank */}
      <div className="rounded-xl bg-[#0B1020]/90 border border-white/10 p-4">
        <div className="text-xs font-medium text-[#94A3B8] mb-3">
          {availableRightItems.length > 0
            ? `Available Symbols & Answers (${availableRightItems.length} remaining)`
            : 'All items placed — review your matches below'}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {availableRightItems.map((item) => {
            const isSelected = selectedRightId === item.id;
            return (
              <div
                key={item.id}
                draggable={!isLocked}
                onDragStart={(e) => {
                  if (isLocked) return;
                  e.dataTransfer.setData('text/plain', item.id);
                  e.dataTransfer.effectAllowed = 'move';
                  setDraggingRightId(item.id);
                  setSelectedRightId(item.id);
                }}
                onDragEnd={() => {
                  setDraggingRightId(null);
                  setHoverLeftId(null);
                }}
                onClick={() => {
                  if (isLocked) return;
                  setSelectedRightId(isSelected ? null : item.id);
                }}
                role="button"
                tabIndex={isLocked ? -1 : 0}
                onKeyDown={(e) => {
                  if (isLocked) return;
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedRightId(isSelected ? null : item.id);
                  }
                }}
                className={`flex items-center gap-3 px-3.5 py-3 rounded-xl border transition-all select-none ${
                  isLocked ? 'cursor-default opacity-75' : 'cursor-grab active:cursor-grabbing'
                } ${
                  isSelected
                    ? 'bg-[#D99B38]/18 border-[#EAB354] text-[#FEF7E6] shadow-md'
                    : 'bg-[#141C32] border-white/12 text-[#F4EFE6] hover:border-[#EAB354]/45'
                }`}
              >
                <GripVertical className="w-4 h-4 text-[#64748B] shrink-0" />
                {item.symbolKey && (
                  <div className="w-9 h-9 rounded-lg bg-[#090D1A] border border-[#EAB354]/25 flex items-center justify-center text-[#EAB354] shrink-0">
                    <RashiSymbolSvg symbolKey={item.symbolKey} className="w-6 h-6" />
                  </div>
                )}
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-[#F4EFE6] truncate">
                    {item.rightLabel}
                  </div>
                  {item.rightSublabel && (
                    <div className="text-xs text-[#94A3B8] truncate">{item.rightSublabel}</div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Drop Targets */}
      <div className="space-y-3">
        {pairs.map((leftItem) => {
          const assignedRightId = mapping[leftItem.id];
          const assignedItem = assignedRightId ? pairById.get(assignedRightId) : undefined;
          const isHovered = hoverLeftId === leftItem.id;
          const isMatchCorrect = showResults && assignedRightId === leftItem.id;
          const isMatchWrong = showResults && assignedRightId !== leftItem.id;

          return (
            <div
              key={leftItem.id}
              onDragOver={(e) => {
                if (isLocked) return;
                e.preventDefault();
                e.dataTransfer.dropEffect = 'move';
                setHoverLeftId(leftItem.id);
              }}
              onDragLeave={() => {
                if (hoverLeftId === leftItem.id) setHoverLeftId(null);
              }}
              onDrop={(e) => {
                if (isLocked) return;
                e.preventDefault();
                const droppedId = e.dataTransfer.getData('text/plain') || draggingRightId;
                if (droppedId) {
                  assignRightToLeft(leftItem.id, droppedId);
                }
              }}
              onClick={() => {
                if (isLocked) return;
                if (selectedRightId) {
                  assignRightToLeft(leftItem.id, selectedRightId);
                } else if (assignedRightId) {
                  clearLeftSlot(leftItem.id);
                }
              }}
              className={`grid grid-cols-1 md:grid-cols-[1fr_1.15fr] gap-3 items-center p-3.5 rounded-xl border transition-colors ${
                isMatchCorrect
                  ? 'bg-emerald-950/35 border-emerald-500/45'
                  : isMatchWrong
                  ? 'bg-rose-950/35 border-rose-500/45'
                  : isHovered
                  ? 'bg-[#D99B38]/12 border-[#EAB354]'
                  : 'bg-[#11182B] border-white/10'
              }`}
            >
              {/* Left Prompt: Sanskrit + English */}
              <div className="min-w-0">
                <div className="flex items-baseline gap-2 flex-wrap">
                  <span className="text-base font-semibold text-[#F4EFE6]">
                    {leftItem.leftIndian}
                  </span>
                  <span className="text-sm text-[#EAB354]">({leftItem.leftEnglish})</span>
                </div>
                {leftItem.leftHint && (
                  <p className="text-xs text-[#8D9AB5] mt-0.5">{leftItem.leftHint}</p>
                )}
              </div>

              {/* Right Drop Slot */}
              <div
                className={`min-h-[58px] rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-3 border transition-colors ${
                  assignedItem
                    ? 'bg-[#0B1020] border-[#EAB354]/30'
                    : selectedRightId
                    ? 'bg-[#0B1020]/70 border-dashed border-[#EAB354]/70 cursor-pointer'
                    : 'bg-[#090D1A]/60 border-dashed border-white/15'
                }`}
              >
                {assignedItem ? (
                  <>
                    <div className="flex items-center gap-3 min-w-0">
                      {assignedItem.symbolKey && (
                        <div className="w-8 h-8 rounded-lg bg-[#141C32] border border-[#EAB354]/20 flex items-center justify-center text-[#EAB354] shrink-0">
                          <RashiSymbolSvg symbolKey={assignedItem.symbolKey} className="w-5 h-5" />
                        </div>
                      )}
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-[#F4EFE6] truncate">
                          {assignedItem.rightLabel}
                        </div>
                        {assignedItem.rightSublabel && (
                          <div className="text-xs text-[#8D9AB5] truncate">
                            {assignedItem.rightSublabel}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {showResults ? (
                        isMatchCorrect ? (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400">
                            <CheckCircle2 className="w-4 h-4" />
                            Matched
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-400">
                            <XCircle className="w-4 h-4" />
                            {leftItem.rightLabel}
                          </span>
                        )
                      ) : (
                        !isLocked && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              clearLeftSlot(leftItem.id);
                            }}
                            className="text-xs text-[#94A3B8] hover:text-[#F4EFE6] cursor-pointer"
                          >
                            Remove
                          </button>
                        )
                      )}
                    </div>
                  </>
                ) : (
                  <div className="w-full flex items-center justify-between text-xs text-[#64748B]">
                    <span>
                      {selectedRightId
                        ? 'Click here to place selected item'
                        : 'Drop matching emblem here'}
                    </span>
                    {showResults && (
                      <span className="text-rose-400 font-medium">
                        Expected: {leftItem.rightLabel}
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
