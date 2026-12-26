import React, { useState, useEffect } from 'react';
import TeamSetup from './components/TeamSetup';
import CategorySelector from './components/CategorySelector';
import GameBoard from './components/GameBoard';
import QuestionModal from './components/QuestionModal';

const POINT_TIERS = new Array(200, 400, 600);

export default function App() {
  const [phase, setPhase] = useState('SETUP');
  const [teams, setTeams] = useState([
    { name: 'الفريق الأول', score: 0, categories: [], doubleUsed: false, swapUsed: false },
    { name: 'الفريق الثاني', score: 0, categories: [], doubleUsed: false, swapUsed: false },
  ]);
  const [activeTeamIndex, setActiveTeamIndex] = useState(0);

  const [loadedPools, setLoadedPools] = useState({});
  const [boardQuestions, setBoardQuestions] = useState({});
  const [usedBoardCells, setUsedBoardCells] = useState({});
  const [activeQuestion, setActiveQuestion] = useState(null);

  const [answeredIds, setAnsweredIds] = useState(() => {
    const saved = localStorage.getItem('seen_jeem_used_ids_v1');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('seen_jeem_used_ids_v1', JSON.stringify(answeredIds));
  }, [answeredIds]);

  const pickFreshQuestion = (pool, points, excludeIds = []) => {
    const blocked = new Set([...answeredIds, ...excludeIds]);
    let available = pool.filter((q) => q.points === points && !blocked.has(q.id));
    if (available.length === 0) {
      available = pool.filter((q) => q.points === points);
    }
    if (available.length === 0) return null;
    return available[Math.floor(Math.random() * available.length)];
  };

   const handleSelectCategory = (catId) => {
    const otherTeamIndex = activeTeamIndex === 0 ? 1 : 0;
    // Block clicking a category already locked in by the other team
    if (teams[otherTeamIndex].categories.includes(catId)) return;

    const currentCats = teams[activeTeamIndex].categories;
    const isAlreadySelected = currentCats.includes(catId);

    const updated = [...teams];
    if (isAlreadySelected) {
      // Unselect the category
      updated[activeTeamIndex].categories = currentCats.filter((id) => id !== catId);
    } else if (currentCats.length < 4) {
      // Select the category (max 4)
      updated[activeTeamIndex].categories = [...currentCats, catId];
    }
    setTeams(updated);
  };

  const handleConfirmCategories = () => {
    if (teams[activeTeamIndex].categories.length !== 4) return;

    if (activeTeamIndex === 0) {
      setActiveTeamIndex(1); // Move to Team 2 selection
    } else {
      initializeBoard(teams); // Start the game board
    }
  };


   const initializeBoard = async (finalTeams) => {
    setPhase('LOADING');
    const selectedCats = [...finalTeams[0].categories, ...finalTeams[1].categories];
    const pools = {};
    const generatedBoard = {};

    for (const catId of selectedCats) {
      try {
        const module = await import(`./data/questions/${catId}.js`);
        const catQuestions = module.default || module.QUESTIONS || [];
        pools[catId] = catQuestions;
        generatedBoard[catId] = {};

        POINT_TIERS.forEach((pts) => {
          const q1 = pickFreshQuestion(catQuestions, pts);
          const q2 = pickFreshQuestion(catQuestions, pts, q1 ? [q1.id] : []);
          generatedBoard[catId][`${pts}_1`] = q1;
          generatedBoard[catId][`${pts}_2`] = q2;
        });
      } catch (err) {
        console.error(`Missing file for ${catId}:`, err);
        pools[catId] = [];
        generatedBoard[catId] = {};
      }
    }

    setLoadedPools(pools);
    setBoardQuestions(generatedBoard);
    setActiveTeamIndex(0);
    setPhase('BOARD');
  };

  const handleOpenQuestion = (catId, points, slot) => {
    const cellKey = `${catId}_${points}_${slot}`;
    if (usedBoardCells[cellKey]) return;

    const qObj = boardQuestions[catId]?.[`${points}_${slot}`];
    if (!qObj) {
      alert('لم يتم إضافة أسئلة كافية لهذه الفئة بعد!');
      return;
    }
    setActiveQuestion({ ...qObj, cellKey, categoryId: catId });
  };

  const handleUseDouble = () => {
    const updated = [...teams];
    updated[activeTeamIndex].doubleUsed = true;
    setTeams(updated);
  };

  const handleUseSwap = () => {
    const pool = loadedPools[activeQuestion.categoryId] || [];
    const replacement = pickFreshQuestion(pool, activeQuestion.points, [activeQuestion.id]);
    if (!replacement) return;

    const updated = [...teams];
    updated[activeTeamIndex].swapUsed = true;
    setTeams(updated);

    setAnsweredIds((prev) => [...new Set([...prev, activeQuestion.id])]);
    setActiveQuestion({
      ...replacement,
      cellKey: activeQuestion.cellKey,
      categoryId: activeQuestion.categoryId,
    });
  };

  const handleAwardPoints = (winnerIndex, earnedPoints) => {
    if (winnerIndex !== null) {
      const updated = [...teams];
      updated[winnerIndex].score += earnedPoints;
      setTeams(updated);
    }

    setAnsweredIds((prev) => [...new Set([...prev, activeQuestion.id])]);
    const updatedCells = { ...usedBoardCells, [activeQuestion.cellKey]: true };
    setUsedBoardCells(updatedCells);

    setActiveQuestion(null);
    setActiveTeamIndex((prev) => (prev === 0 ? 1 : 0));

    if (Object.keys(updatedCells).length === 48) {
      setPhase('WINNER');
    }
  };
   return (
    <div dir="rtl" className="min-h-screen bg-stone-100 text-slate-800 p-4 md:p-6">
      <header className="max-w-7xl mx-auto flex justify-between items-center mb-6 pb-4 border-b border-stone-200">
        <div className="flex items-center gap-3">
          <span className="text-3xl">🎯</span>
          <h1 className="text-2xl md:text-3xl font-black text-emerald-700">فطين  </h1>
        </div>
        <button
          onClick={() => {
            if (window.confirm('هل تريد مسح سجل الأسئلة التي تم لعبها سابقاً؟')) {
              localStorage.removeItem('seen_jeem_used_ids_v1');
              setAnsweredIds([]);
            }
          }}
          className="text-xs font-bold bg-white hover:bg-stone-50 text-slate-500 px-3.5 py-2 rounded-xl border border-stone-200 shadow-xs"
        >
          الأسئلة المستهلكة: {answeredIds.length} (تصفير)
        </button>
      </header>


      {phase === 'SETUP' && (
        <TeamSetup teams={teams} setTeams={setTeams} onNext={() => setPhase('SELECT_CATEGORIES')} />
      )}

          {phase === 'SELECT_CATEGORIES' && (
        <CategorySelector
          teams={teams}
          activeTeamIndex={activeTeamIndex}
          onSelectCategory={handleSelectCategory}
          onConfirm={handleConfirmCategories}
        />
      )}

      {phase === 'LOADING' && (
        <div className="text-center py-20 text-2xl font-black text-orange-500 animate-pulse">
          جاري تجهيز لوحة الأسئلة...
        </div>
      )}

      {phase === 'BOARD' && (
        <GameBoard
          teams={teams}
          activeTeamIndex={activeTeamIndex}
          usedBoardCells={usedBoardCells}
          onOpenQuestion={handleOpenQuestion}
        />
      )}

      {activeQuestion && (
        <QuestionModal
          question={activeQuestion}
          teams={teams}
          activeTeamIndex={activeTeamIndex}
          onUseDouble={handleUseDouble}
          onUseSwap={handleUseSwap}
          onAwardPoints={handleAwardPoints}
        />
      )}

      {phase === 'WINNER' && (
        <div className="max-w-lg mx-auto bg-white p-8 rounded-3xl text-center space-y-6 border-2 border-amber-300 shadow-xl mt-10">
          <h2 className="text-3xl font-black text-orange-600">🏆 انتهت الجولة!</h2>
          <div className="space-y-3 text-xl font-bold">
            <p className="text-indigo-700">
              {teams[0].name}: <strong className="text-2xl">{teams[0].score}</strong> نقطة
            </p>
            <p className="text-rose-700">
              {teams[1].name}: <strong className="text-2xl">{teams[1].score}</strong> نقطة
            </p>
          </div>
          <button
            onClick={() => window.location.reload()}
            className="w-full py-4 bg-gradient-to-l from-amber-500 to-orange-500 text-white font-black rounded-2xl text-lg shadow-lg"
          >
            لعب جولة جديدة
          </button>
        </div>
      )}
    </div>
  );

}
