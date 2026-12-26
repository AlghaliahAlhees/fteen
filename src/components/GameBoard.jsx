import React from 'react';
import { CATEGORIES } from '../data/categories';

const POINT_TIERS = new Array(200, 400, 600);

export default function GameBoard({ teams, activeTeamIndex, usedBoardCells, onOpenQuestion }) {
  const selectedCategories = [...teams[0].categories, ...teams[1].categories];

  const getTierStyle = (pts) => {
    if (pts === 200) return 'bg-emerald-50 hover:bg-emerald-600 text-emerald-800 hover:text-white border-emerald-200';
    if (pts === 400) return 'bg-teal-50 hover:bg-teal-600 text-teal-800 hover:text-white border-teal-200';
    return 'bg-slate-800 hover:bg-slate-900 text-white border-slate-800';
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Clean Scoreboard */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {teams.map((team, idx) => {
          const isT1 = idx === 0;
          const isTurn = activeTeamIndex === idx;

          return (
            <div
              key={idx}
              className={`p-5 rounded-2xl border-2 flex justify-between items-center transition ${
                isT1
                  ? isTurn
                    ? 'bg-sky-700 text-white border-sky-800 shadow-md'
                    : 'bg-white text-slate-800 border-stone-200'
                  : isTurn
                  ? 'bg-rose-700 text-white border-rose-800 shadow-md'
                  : 'bg-white text-slate-800 border-stone-200'
              }`}
            >
              <div>
                <span
                  className={`text-xs font-bold px-2.5 py-0.5 rounded-full inline-block mb-1 ${
                    isTurn
                      ? 'bg-white/20 text-white'
                      : isT1
                      ? 'bg-sky-50 text-sky-700'
                      : 'bg-rose-50 text-rose-700'
                  }`}
                >
                  {isTurn ? '● دور الاختيار الآن' : 'في الانتظار'}
                </span>
                <h3 className="text-xl md:text-2xl font-black">{team.name}</h3>
                <div className="flex gap-3 mt-2 text-xs font-bold">
                  <span className={team.doubleUsed ? 'line-through opacity-40' : ''}>
                    ⚡ تدبيل النقاط
                  </span>
                  <span className={team.swapUsed ? 'line-through opacity-40' : ''}>
                    🔄 تغيير السؤال
                  </span>
                </div>
              </div>
              <div className="text-4xl md:text-5xl font-black">{team.score}</div>
            </div>
          );
        })}
      </div>

      {/* 8 Categories Grid (6 Questions per Category) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {selectedCategories.map((catId) => {
          const cat = CATEGORIES.find((c) => c.id === catId);
          return (
            <div
              key={catId}
              className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden flex flex-col"
            >
              {/* Category Header */}
              <div className="bg-stone-50 p-3.5 text-center font-extrabold text-slate-800 flex items-center justify-center gap-2 min-h-[60px] border-b border-stone-200">
                <span className="text-2xl">{cat.icon}</span>
                <span className="text-sm md:text-base">{cat.name}</span>
              </div>

              {/* 6 Point Buttons (2 columns x 3 rows) */}
              <div className="p-3 space-y-2 flex-1 flex flex-col justify-center">
                {POINT_TIERS.map((pts) => (
                  <div key={pts} className="grid grid-cols-2 gap-2">
                    {[1, 2].map((slot) => {
                      const used = usedBoardCells[`${catId}_${pts}_${slot}`];
                      return (
                        <button
                          key={slot}
                          disabled={used}
                          onClick={() => onOpenQuestion(catId, pts, slot)}
                          className={`py-3 rounded-xl font-black text-lg border transition ${
                            used
                              ? 'bg-stone-100 text-stone-300 border-stone-100 cursor-not-allowed line-through'
                              : `${getTierStyle(pts)} cursor-pointer active:scale-95`
                          }`}
                        >
                          {pts}
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
