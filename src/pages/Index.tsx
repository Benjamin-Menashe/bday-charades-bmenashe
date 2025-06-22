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

  const handleResetScores = () => {
    if (gameStats) {
      setGameStats({
        teams: gameStats.teams.map(team => ({
          ...team,
          score: 0,
          cards: []
        })),
        currentTeam: 0,
        usedCards: new Set()
      });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-red-950 text-white relative overflow-hidden" dir="rtl" style={{ fontFamily: 'Arial, sans-serif' }}>
      {/* Cyberpunk grid background */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,0,60,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,0,60,0.03)_1px,transparent_1px)] bg-[size:100px_100px]"></div>
      
      {/* Ambient glow effects */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-red-600/10 rounded-full blur-3xl"></div>
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-cyan-600/10 rounded-full blur-3xl"></div>
      
      <div className="container mx-auto px-4 py-8 relative z-10">
        {/* Header */}
        <div className="text-center mb-8 animate-fade-in">
          <h1 className="text-4xl md:text-6xl font-bold mb-4 text-white tracking-wide leading-tight">
            משחק המסיבות<br />של גלעד
          </h1>
          <div className="w-32 h-1 bg-gradient-to-r from-red-500 to-cyan-400 mx-auto rounded-full"></div>
        </div>

        {/* Game Content */}
        {!gameStarted ? (
          <GameSetup onStartGame={handleStartGame} />
        ) : (
          <GamePlay 
            gameStats={gameStats!} 
            setGameStats={setGameStats}
            onNewGame={handleNewGame}
            onResetScores={handleResetScores}
          />
        )}

        {/* Footer */}
        <div className="text-center mt-12 text-gray-400">
          <p className="text-sm tracking-wider">--נכתב ופותח על ידי בנימין מנשה--</p>
        </div>
      </div>
    </div>
  );
};

export default Index;
