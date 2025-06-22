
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
  const [teamNames, setTeamNames] = useState<string[]>(['קבוצה א', 'קבוצה ב']);

  const defaultTeamNames = [
    'קבוצה א', 'קבוצה ב', 'קבוצה ג', 'קבוצה ד', 
    'קבוצה ה', 'קבוצה ו', 'קבוצה ז', 'קבוצה ח'
  ];

  const adjustTeamCount = (delta: number) => {
    const newCount = Math.max(1, Math.min(8, teamCount + delta));
    setTeamCount(newCount);
    
    const newTeamNames = [...teamNames];
    if (newCount > teamNames.length) {
      for (let i = teamNames.length; i < newCount; i++) {
        newTeamNames.push(defaultTeamNames[i]);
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

  const handleInputFocus = (index: number) => {
    const newTeamNames = [...teamNames];
    newTeamNames[index] = '';
    setTeamNames(newTeamNames);
  };

  const handleStartGame = () => {
    const finalTeamNames = teamNames.map((name, index) => 
      name.trim() || defaultTeamNames[index]
    );
    onStartGame(finalTeamNames);
  };

  return (
    <div className="max-w-2xl mx-auto animate-scale-in">
      <Card className="bg-black/60 backdrop-blur-md border border-red-500/30 p-8 shadow-2xl shadow-red-900/20 relative overflow-hidden">
        {/* Cyberpunk accent lines */}
        <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-red-500 to-transparent"></div>
        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-cyan-400 to-transparent"></div>
        
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold mb-4 bg-gradient-to-r from-red-400 to-cyan-400 bg-clip-text text-transparent font-mono tracking-wide">הגדרת המשחק</h2>
        </div>

        {/* Team Count Selector */}
        <div className="flex items-center justify-center gap-4 mb-8">
          <Button
            onClick={() => adjustTeamCount(-1)}
            disabled={teamCount <= 1}
            variant="outline"
            size="sm"
            className="bg-black/40 border-red-500/50 hover:bg-red-500/20 hover:border-red-400 text-white h-8 w-8 p-0"
          >
            <Minus className="h-3 w-3" />
          </Button>
          
          <div className="text-center">
            <div className="text-xl font-bold text-red-400 font-mono">{teamCount}</div>
            <div className="text-xs text-gray-400 font-mono">קבוצות</div>
          </div>
          
          <Button
            onClick={() => adjustTeamCount(1)}
            disabled={teamCount >= 8}
            variant="outline"
            size="sm"
            className="bg-black/40 border-cyan-400/50 hover:bg-cyan-500/20 hover:border-cyan-400 text-white h-8 w-8 p-0"
          >
            <Plus className="h-3 w-3" />
          </Button>
        </div>

        {/* Team Names */}
        <div className="space-y-3 mb-8">
          {teamNames.map((name, index) => (
            <div key={index} className="relative">
              <Input
                value={name}
                onChange={(e) => updateTeamName(index, e.target.value)}
                onFocus={() => handleInputFocus(index)}
                placeholder={defaultTeamNames[index]}
                className="bg-black/40 border-gray-600/50 text-white placeholder:text-gray-500 text-center text-sm font-mono focus:border-red-400 focus:ring-red-400/50 h-10"
                dir="rtl"
              />
            </div>
          ))}
        </div>

        {/* Start Game Button */}
        <Button
          onClick={handleStartGame}
          className="w-full bg-gradient-to-r from-red-600 to-red-800 hover:from-red-700 hover:to-red-900 text-white font-bold text-sm py-4 rounded-lg transition-all duration-300 hover:scale-105 shadow-lg shadow-red-900/50 font-mono tracking-wide border border-red-500/30"
        >
          <Play className="mr-2 h-4 w-4" />
          התחל משחק!
        </Button>
      </Card>
    </div>
  );
};
