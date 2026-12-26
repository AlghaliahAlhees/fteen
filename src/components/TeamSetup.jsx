import React from 'react';

export default function TeamSetup({ teams, setTeams, onNext }) {
  return (
    <div className="max-w-md mx-auto bg-white p-8 rounded-3xl border border-stone-200 shadow-lg space-y-6 mt-8">
      <div className="text-center space-y-1">
        <span className="text-4xl">🎉</span>
        <h2 className="text-3xl font-black text-slate-800">تجهيز الفرق</h2>
        <p className="text-sm text-slate-500">اكتبوا أسماء الفرق وابدأوا التحدي!</p>
      </div>

      <div className="space-y-4">
        <div className="bg-sky-50/70 p-4 rounded-2xl border border-sky-200">
          <label className="block text-sm font-bold text-sky-800 mb-1.5">🔵 الفريق الأول</label>
          <input
            type="text"
            value={teams[0].name}
            onChange={(e) => {
              const updated = [...teams];
              updated[0].name = e.target.value;
              setTeams(updated);
            }}
            className="w-full p-3 rounded-xl bg-white border border-sky-200 focus:border-sky-600 text-slate-800 outline-none font-bold text-lg"
          />
        </div>

        <div className="bg-rose-50/70 p-4 rounded-2xl border border-rose-200">
          <label className="block text-sm font-bold text-rose-800 mb-1.5">🔴 الفريق الثاني</label>
          <input
            type="text"
            value={teams[1].name}
            onChange={(e) => {
              const updated = [...teams];
              updated[1].name = e.target.value;
              setTeams(updated);
            }}
            className="w-full p-3 rounded-xl bg-white border border-rose-200 focus:border-rose-600 text-slate-800 outline-none font-bold text-lg"
          />
        </div>
      </div>

      <button
        onClick={onNext}
        className="w-full py-4 bg-emerald-600 hover:bg-emerald-700 text-white font-black rounded-2xl text-xl shadow-md transition active:scale-95"
      >
        ابدأ اختيار الفئات ←
      </button>
    </div>
  );
}
