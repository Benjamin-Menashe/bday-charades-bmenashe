
import { useState } from 'react';
import { GameSetup } from '@/components/GameSetup';
import { GamePlay } from '@/components/GamePlay';
import { GameStats } from '@/types/game';

const Index = () => {
  const [gameStarted, setGameStarted] = useState(false);
  const [teams, setTeams] = useState<string[]>([]);
  const [gameStats, setGameStats] = useState<GameStats | null>(null);

  const handleStartGame = (teamNames: string[]) => {
    setTeams(teamNames);
    setGameStarted(true);
    setGameStats({
      teams: teamNames.map((name, index) => ({
        id: index,
        name,
        score: 0,
        cards: []
      })),
      currentTeam: 0,
      usedCards: new Set()
    });
  };

  const handleNewGame = () => {
    setGameStarted(false);
    setTeams([]);
    setGameStats(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-red-900 to-blue-900 text-white" dir="rtl">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8 animate-fade-in">
          <h1 className="text-4xl md:text-6xl font-bold mb-4 text-shadow-lg bg-gradient-to-r from-orange-400 via-pink-500 to-cyan-400 bg-clip-text text-transparent">
            משחק המסיבות של גלעד
          </h1>
        </div>

        {/* Game Content */}
        {!gameStarted ? (
          <GameSetup onStartGame={handleStartGame} />
        ) : (
          <GamePlay 
            gameStats={gameStats!} 
            setGameStats={setGameStats}
            onNewGame={handleNewGame}
          />
        )}

        {/* Footer */}
        <div className="text-center mt-12 text-white/80">
          <p className="text-sm">--נכתב ופותח על ידי בנימין מנשה--</p>
        </div>
      </div>
    </div>
  );
};

export default Index;
