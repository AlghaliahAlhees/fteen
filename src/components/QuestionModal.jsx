import React, { useState, useEffect } from 'react';

export default function QuestionModal({
  question,
  teams,
  activeTeamIndex,
  onUseDouble,
  onUseSwap,
  onAwardPoints,
}) {
  const [timer, setTimer] = useState(60);
  const [answeringTeam, setAnsweringTeam] = useState(activeTeamIndex);
  const [isStealTurn, setIsStealTurn] = useState(false);
  const [isDoubleActive, setIsDoubleActive] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);

  useEffect(() => {
    setTimer(60);
  }, [question.id]);

  useEffect(() => {
    if (showAnswer) return;

    if (timer === 0) {
      if (!isStealTurn) {
        setIsStealTurn(true);
        setAnsweringTeam((prev) => (prev === 0 ? 1 : 0));
        setTimer(60);
      } else {
        setShowAnswer(true);
      }
      return;
    }

    const interval = setInterval(() => setTimer((t) => t - 1), 1000);
    return () => clearInterval(interval);
  }, [timer, isStealTurn, showAnswer]);

  const displayedPoints = isDoubleActive ? question.points * 2 : question.points;

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white border-2 border-stone-200 max-w-2xl w-full rounded-3xl p-6 md:p-8 space-y-6 text-center shadow-2xl text-slate-800">
        {/* Points & Timer */}
        <div className="flex justify-between items-center">
          <span className="bg-emerald-600 text-white font-black px-5 py-1.5 rounded-full text-lg shadow-xs">
            {isDoubleActive ? `${displayedPoints} نقطة (مدبلة!)` : `${displayedPoints} نقطة`}
          </span>
          <div
            className={`text-2xl font-black px-5 py-1.5 rounded-full ${
              timer <= 10 ? 'bg-red-500 text-white animate-pulse' : 'bg-stone-100 text-slate-800'
            }`}
          >
            ⏱️ {timer} ث
          </div>
        </div>

        {/* Answering Team Banner */}
        <div
          className={`py-2.5 px-6 rounded-2xl inline-block font-extrabold text-lg ${
            isStealTurn
              ? 'bg-rose-50 text-rose-700 border border-rose-200'
              : 'bg-sky-50 text-sky-700 border border-sky-200'
          }`}
        >
          {isStealTurn
            ? `انتهى الوقت! الفرصة الآن لـ: ${teams[answeringTeam].name}`
            : `دور الإجابة: ${teams[answeringTeam].name}`}
        </div>

        {/* Lifelines */}
        {!showAnswer && !isStealTurn && (
          <div className="flex justify-center gap-3">
            <button
              disabled={teams[activeTeamIndex].doubleUsed || isDoubleActive}
              onClick={() => {
                onUseDouble();
                setIsDoubleActive(true);
              }}
              className="px-4 py-2 rounded-xl text-sm font-extrabold bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100 disabled:opacity-30"
            >
              ⚡ تدبيل النقاط
            </button>
            <button
              disabled={teams[activeTeamIndex].swapUsed}
              onClick={onUseSwap}
              className="px-4 py-2 rounded-xl text-sm font-extrabold bg-sky-50 text-sky-800 border border-sky-200 hover:bg-sky-100 disabled:opacity-30"
            >
              🔄 تغيير السؤال
            </button>
          </div>
        )}

        {/* Question Text */}
        <h2 className="text-2xl md:text-3xl font-black leading-relaxed py-4 text-slate-900">
          {question.question}
        </h2>

        {/* Controls or Answer Reveal */}
        {!showAnswer ? (
          <div className="flex flex-wrap justify-center gap-4">
            {!isStealTurn && (
              <button
                onClick={() => {
                  setIsStealTurn(true);
                  setAnsweringTeam((prev) => (prev === 0 ? 1 : 0));
                  setTimer(60);
                }}
                className="px-5 py-3.5 bg-stone-100 hover:bg-stone-200 text-slate-700 rounded-2xl font-extrabold"
              >
                نقل الدور للفريق الآخر ⏭️
              </button>
            )}
            <button
              onClick={() => setShowAnswer(true)}
              className="px-8 py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl font-black shadow-md"
            >
              إظهار الإجابة 👁️
            </button>
          </div>
        ) : (
          <div className="space-y-5 bg-emerald-50/70 p-6 rounded-2xl border border-emerald-200">
            <div>
              <span className="text-xs font-bold text-emerald-700 block mb-1">الإجابة الصحيحة</span>
              <p className="text-2xl font-black text-emerald-900">{question.answer}</p>
            </div>
            <p className="text-sm font-bold text-slate-600">من جاوب صح؟</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button
                onClick={() => onAwardPoints(0, displayedPoints)}
                className="py-3.5 px-4 bg-sky-700 hover:bg-sky-800 text-white rounded-xl font-extrabold shadow-xs"
              >
                {teams[0].name} (+{displayedPoints})
              </button>
              <button
                onClick={() => onAwardPoints(1, displayedPoints)}
                className="py-3.5 px-4 bg-rose-700 hover:bg-rose-800 text-white rounded-xl font-extrabold shadow-xs"
              >
                {teams[1].name} (+{displayedPoints})
              </button>
              <button
                onClick={() => onAwardPoints(null, 0)}
                className="py-3.5 px-4 bg-stone-200 hover:bg-stone-300 text-slate-700 rounded-xl font-extrabold"
              >
                لا أحد (0)
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
