import React from 'react';

interface Props {
  seatsAvailable: number;
  selectedTickets: number;
}

export const SeatVisualizer: React.FC<Props> = ({ seatsAvailable, selectedTickets }) => {
  const totalDots = 24;
  const openDots = Math.min(totalDots, Math.max(0, seatsAvailable));
  const selectedDots = Math.min(openDots, selectedTickets);

  return (
    <div className="rounded-xl bg-slate-950/80 border border-slate-800 p-4">
      <div className="text-center text-[10px] uppercase tracking-[0.25em] text-slate-400 border-b border-slate-800 pb-2 mb-3">
        Stage / Main Screen
      </div>
      <div className="grid grid-cols-8 gap-2 justify-items-center">
        {Array.from({ length: totalDots }).map((_, idx) => {
          const isSelected = idx < selectedDots;
          const isOpen = idx < openDots;
          return (
            <div
              key={idx}
              className={`h-4 w-4 rounded-sm transition-all ${
                isSelected
                  ? 'bg-indigo-500 ring-2 ring-indigo-300 scale-110'
                  : isOpen
                  ? 'bg-emerald-500/70'
                  : 'bg-slate-800'
              }`}
            />
          );
        })}
      </div>
      <div className="flex items-center justify-center gap-4 mt-3 text-[11px] text-slate-400">
        <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-indigo-500 inline-block" /> Selected ({selectedTickets})</span>
        <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-emerald-500/70 inline-block" /> Open ({seatsAvailable})</span>
        <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-slate-800 inline-block" /> Taken</span>
      </div>
    </div>
  );
};
