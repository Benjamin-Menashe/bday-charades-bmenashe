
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
      <Card className="bg-white/10 backdrop-blur-md border-white/20 p-8">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold mb-4">הגדרת המשחק</h2>
          <p className="text-white/80">בחרו מספר קבוצות והזינו שמות</p>
        </div>

        {/* Team Count Selector */}
        <div className="flex items-center justify-center gap-4 mb-8">
          <Button
            onClick={() => adjustTeamCount(-1)}
            disabled={teamCount <= 1}
            variant="outline"
            size="icon"
            className="bg-white/20 border-white/30 hover:bg-white/30"
          >
            <Minus className="h-4 w-4" />
          </Button>
          
          <div className="text-center">
            <div className="text-2xl font-bold">{teamCount}</div>
            <div className="text-sm text-white/80">קבוצות</div>
          </div>
          
          <Button
            onClick={() => adjustTeamCount(1)}
            disabled={teamCount >= 8}
            variant="outline"
            size="icon"
            className="bg-white/20 border-white/30 hover:bg-white/30"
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
                className="bg-white/20 border-white/30 text-white placeholder:text-white/60 text-center text-lg font-medium"
                dir="rtl"
              />
            </div>
          ))}
        </div>

        {/* Start Game Button */}
        <Button
          onClick={handleStartGame}
          disabled={!teamNames.every(name => name.trim())}
          className="w-full bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-bold text-xl py-6 rounded-xl transition-all duration-300 hover:scale-105"
        >
          <Play className="mr-2 h-6 w-6" />
          התחל משחק!
        </Button>
      </Card>
    </div>
  );
};
