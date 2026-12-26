import React from 'react';
import { CATEGORIES } from '../data/categories';

export default function CategorySelector({
  teams,
  activeTeamIndex,
  onSelectCategory,
  onConfirm,
}) {
  const isTeam1Turn = activeTeamIndex === 0;
  const currentCount = teams[activeTeamIndex].categories.length;
  const isReady = currentCount === 4;

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Turn Banner + Next Button */}
      <div
        className={`p-5 rounded-3xl border shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4 ${
          isTeam1Turn
            ? 'bg-sky-50 border-sky-200 text-sky-950'
            : 'bg-rose-50 border-rose-200 text-rose-950'
        }`}
      >
        <div className="text-center sm:text-right">
          <h2 className="text-2xl md:text-3xl font-black">
            دور{' '}
            <span className={isTeam1Turn ? 'text-sky-700' : 'text-rose-700'}>
              {teams[activeTeamIndex].name}
            </span>{' '}
            لاختيار 4 فئات
          </h2>
          <p className="text-sm font-bold opacity-75 mt-1">
            تم اختيار {currentCount} من 4 فئات (اضغط على الفئة لإلغاء اختيارها)
          </p>
        </div>

        <button
          disabled={!isReady}
          onClick={onConfirm}
          className={`px-8 py-3.5 rounded-2xl font-black text-lg transition shadow-sm ${
            isReady
              ? 'bg-emerald-600 hover:bg-emerald-700 text-white active:scale-95 cursor-pointer'
              : 'bg-stone-200 text-stone-400 cursor-not-allowed'
          }`}
        >
          {activeTeamIndex === 0 ? 'التالي: دور الفريق الثاني ←' : 'ابدأ اللعبة 🎮'}
        </button>
      </div>

      {/* 16 Categories Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 md:gap-4">
        {CATEGORIES.map((cat) => {
          const isT1 = teams[0].categories.includes(cat.id);
          const isT2 = teams[1].categories.includes(cat.id);

          const isOwnedByActive =
            (isTeam1Turn && isT1) || (!isTeam1Turn && isT2);
          const isLockedByOther =
            (isTeam1Turn && isT2) || (!isTeam1Turn && isT1);
          const isDisabled = isLockedByOther || (!isOwnedByActive && isReady);

          return (
            <button
              key={cat.id}
              disabled={isDisabled}
              onClick={() => onSelectCategory(cat.id)}
              className={`p-5 rounded-3xl border-2 flex flex-col items-center justify-center gap-2 transition shadow-xs ${
                isT1
                  ? `bg-sky-700 border-sky-800 text-white ${
                      isOwnedByActive
                        ? 'hover:bg-sky-800 cursor-pointer ring-4 ring-sky-200'
                        : 'opacity-70 cursor-not-allowed'
                    }`
                  : isT2
                  ? `bg-rose-700 border-rose-800 text-white ${
                      isOwnedByActive
                        ? 'hover:bg-rose-800 cursor-pointer ring-4 ring-rose-200'
                        : 'opacity-70 cursor-not-allowed'
                    }`
                  : isDisabled
                  ? 'bg-stone-100 border-stone-200 text-stone-400 opacity-50 cursor-not-allowed'
                  : 'bg-white border-stone-200 text-slate-800 hover:border-emerald-500 hover:shadow-md hover:-translate-y-1 cursor-pointer'
              }`}
            >
              <span className="text-4xl">{cat.icon}</span>
              <span className="font-extrabold text-center text-sm md:text-base">{cat.name}</span>

              {isT1 && (
                <span className="text-xs bg-white/20 px-2.5 py-0.5 rounded-full font-bold">
                  {isOwnedByActive ? `${teams[0].name} (إلغاء ✕)` : teams[0].name}
                </span>
              )}
              {isT2 && (
                <span className="text-xs bg-white/20 px-2.5 py-0.5 rounded-full font-bold">
                  {isOwnedByActive ? `${teams[1].name} (إلغاء ✕)` : teams[1].name}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
