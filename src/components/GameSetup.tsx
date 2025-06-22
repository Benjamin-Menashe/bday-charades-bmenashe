
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Plus, Minus, Play } from 'lucide-react';

interface GameSetupProps {
  onStartGame: (teams: string[]) => void;
}

export const GameSetup = ({ onStartGame }: GameSetupProps) => {
  const [teamCount, setTeamCount] = useState(2);
  const [teamNames, setTeamNames] = useState<string[]>(['קבוצה 1', 'קבוצה 2']);

  const adjustTeamCount = (delta: number) => {
    const newCount = Math.max(1, Math.min(8, teamCount + delta));
    setTeamCount(newCount);
    
    const newTeamNames = [...teamNames];
    if (newCount > teamNames.length) {
      for (let i = teamNames.length; i < newCount; i++) {
        newTeamNames.push(`קבוצה ${i + 1}`);
      }
    } else {
      newTeamNames.splice(newCount);
    }
    setTeamNames(newTeamNames);
  };

  const updateTeamName = (index: number, name: string) => {
    const newTeamNames = [...teamNames];
    newTeamNames[index] = name;
    setTeamNames(newTeamNames);
  };

  const handleStartGame = () => {
    if (teamNames.every(name => name.trim())) {
      onStartGame(teamNames);
    }
  };

  return (
    <div className="max-w-2xl mx-auto animate-scale-in">
      <Card className="bg-slate-800/40 backdrop-blur-md border-red-500/30 p-8 shadow-2xl shadow-red-900/20">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold mb-4 bg-gradient-to-r from-cyan-400 to-pink-500 bg-clip-text text-transparent">הגדרת המשחק</h2>
        </div>

        {/* Team Count Selector */}
        <div className="flex items-center justify-center gap-4 mb-8">
          <Button
            onClick={() => adjustTeamCount(-1)}
            disabled={teamCount <= 1}
            variant="outline"
            size="icon"
            className="bg-slate-700/50 border-cyan-400/50 hover:bg-cyan-500/20 hover:border-cyan-400"
          >
            <Minus className="h-4 w-4" />
          </Button>
          
          <div className="text-center">
            <div className="text-2xl font-bold text-cyan-300">{teamCount}</div>
            <div className="text-sm text-white/80">קבוצות</div>
          </div>
          
          <Button
            onClick={() => adjustTeamCount(1)}
            disabled={teamCount >= 8}
            variant="outline"
            size="icon"
            className="bg-slate-700/50 border-cyan-400/50 hover:bg-cyan-500/20 hover:border-cyan-400"
          >
            <Plus className="h-4 w-4" />
          </Button>
        </div>

        {/* Team Names */}
        <div className="space-y-4 mb-8">
          {teamNames.map((name, index) => (
            <div key={index} className="relative">
              <Input
                value={name}
                onChange={(e) => updateTeamName(index, e.target.value)}
                placeholder={`שם קבוצה ${index + 1}`}
                className="bg-slate-700/50 border-pink-400/50 text-white placeholder:text-white/60 text-center text-lg font-medium focus:border-pink-400 focus:ring-pink-400/50"
                dir="rtl"
              />
            </div>
          ))}
        </div>

        {/* Start Game Button */}
        <Button
          onClick={handleStartGame}
          disabled={!teamNames.every(name => name.trim())}
          className="w-full bg-gradient-to-r from-red-600 to-pink-600 hover:from-red-700 hover:to-pink-700 text-white font-bold text-xl py-6 rounded-xl transition-all duration-300 hover:scale-105 shadow-lg shadow-red-900/50"
        >
          <Play className="mr-2 h-6 w-6" />
          התחל משחק!
        </Button>
      </Card>
    </div>
  );
};
