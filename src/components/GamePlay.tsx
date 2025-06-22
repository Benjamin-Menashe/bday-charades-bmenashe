import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { GameStats, Card as GameCard } from '@/types/game';
import { SAMPLE_CARDS } from '@/data/cards';
import { Check, X, SkipForward, RotateCcw, Copy } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface GamePlayProps {
  gameStats: GameStats;
  setGameStats: (stats: GameStats) => void;
  onNewGame: () => void;
}

export const GamePlay = ({ gameStats, setGameStats, onNewGame }: GamePlayProps) => {
  const [currentCard, setCurrentCard] = useState<GameCard | null>(null);
  const [showCard, setShowCard] = useState(false);
  const { toast } = useToast();

  const getRandomCard = (): GameCard | null => {
    const availableCards = SAMPLE_CARDS.filter(card => !gameStats.usedCards.has(card.id));
    if (availableCards.length === 0) return null;
    
    const randomIndex = Math.floor(Math.random() * availableCards.length);
    return availableCards[randomIndex];
  };

  const drawCard = () => {
    const card = getRandomCard();
    if (card) {
      setCurrentCard(card);
      setShowCard(true);
    } else {
      toast({
        title: "המשחק הסתיים!",
        description: "כל הקלפים נוצלו",
      });
    }
  };

  const handleResult = (success: boolean) => {
    if (!currentCard) return;

    const newStats = { ...gameStats };
    const currentTeamIndex = gameStats.currentTeam;
    
    // Add card to team's history
    newStats.teams[currentTeamIndex].cards.push({
      card: currentCard,
      success
    });
    
    // Update score
    if (success) {
      newStats.teams[currentTeamIndex].score += 1;
    }
    
    // Mark card as used
    newStats.usedCards.add(currentCard.id);
    
    // Move to next team
    newStats.currentTeam = (currentTeamIndex + 1) % gameStats.teams.length;
    
    setGameStats(newStats);
    setCurrentCard(null);
    setShowCard(false);
  };

  const skipCard = () => {
    // Skip just gets a new card without changing anything else
    const card = getRandomCard();
    if (card) {
      setCurrentCard(card);
    } else {
      toast({
        title: "המשחק הסתיים!",
        description: "כל הקלפים נוצלו",
      });
    }
  };

  const copyGameStats = async () => {
    const statsText = generateStatsText();
    try {
      await navigator.clipboard.writeText(statsText);
      toast({
        title: "הועתק!",
        description: "סטטיסטיקות המשחק הועתקו ללוח",
      });
    } catch (err) {
      toast({
        title: "שגיאה",
        description: "לא ניתן להעתיק ללוח",
        variant: "destructive"
      });
    }
  };

  const generateStatsText = () => {
    let text = "🎭 משחק המסיבות של גלעד - תוצאות המשחק 🎭\n\n";
    
    // Sort teams by score
    const sortedTeams = [...gameStats.teams].sort((a, b) => b.score - a.score);
    
    text += "🏆 דירוג הקבוצות:\n";
    sortedTeams.forEach((team, index) => {
      const medal = index === 0 ? "🥇" : index === 1 ? "🥈" : index === 2 ? "🥉" : "🏅";
      text += `${medal} ${team.name}: ${team.score} נקודות\n`;
    });
    
    text += "\n📋 פירוט הקלפים לכל קבוצה:\n\n";
    
    gameStats.teams.forEach(team => {
      text += `${team.name}:\n`;
      team.cards.forEach(cardResult => {
        const emoji = cardResult.success ? "✅" : "❌";
        text += `${emoji} ${cardResult.card.text}\n`;
      });
      text += "\n";
    });
    
    text += "--נכתב ופותח על ידי בנימין מנשה--";
    
    return text;
  };

  const currentTeam = gameStats.teams[gameStats.currentTeam];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Game Controls */}
      <div className="flex gap-4 justify-center">
        <Button
          onClick={onNewGame}
          variant="outline"
          className="bg-slate-700/50 border-cyan-400/50 hover:bg-cyan-500/20 hover:border-cyan-400"
        >
          <RotateCcw className="mr-2 h-4 w-4" />
          משחק חדש
        </Button>
        <Button
          onClick={copyGameStats}
          variant="outline"
          className="bg-slate-700/50 border-cyan-400/50 hover:bg-cyan-500/20 hover:border-cyan-400"
        >
          <Copy className="mr-2 h-4 w-4" />
          העתק סטטיסטיקות
        </Button>
      </div>

      {/* Team Scores */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {gameStats.teams.map((team, index) => (
          <Card 
            key={team.id} 
            className={`p-4 text-center transition-all duration-300 ${
              index === gameStats.currentTeam 
                ? 'bg-gradient-to-br from-orange-500/30 to-pink-500/30 border-orange-400 scale-105 shadow-lg shadow-orange-900/50' 
                : 'bg-slate-800/40 border-slate-600/50'
            }`}
          >
            <div className="font-bold text-lg mb-1">{team.name}</div>
            <div className="text-3xl font-bold text-cyan-300">{team.score}</div>
          </Card>
        ))}
      </div>

      {/* Current Turn */}
      <Card className="bg-gradient-to-r from-orange-500/20 to-pink-500/20 border-orange-400/40 p-6 text-center shadow-lg shadow-orange-900/30">
        <h2 className="text-2xl font-bold mb-2">תור הקבוצה:</h2>
        <div className="text-4xl font-bold text-orange-300 animate-pulse">
          {currentTeam.name}
        </div>
      </Card>

      {/* Card Display */}
      {!showCard ? (
        <div className="text-center">
          <Button
            onClick={drawCard}
            disabled={gameStats.usedCards.size >= SAMPLE_CARDS.length}
            className="bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-800 text-white font-bold text-2xl py-8 px-12 rounded-xl transition-all duration-300 hover:scale-105 shadow-lg shadow-blue-900/50"
          >
            שלוף קלף חדש!
          </Button>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Current Card */}
          <Card className="bg-gradient-to-br from-slate-100 to-white text-black p-8 text-center shadow-2xl transform scale-105 animate-scale-in border-2 border-cyan-400/50">
            <div className="text-3xl md:text-4xl font-bold">
              {currentCard?.text}
            </div>
          </Card>

          {/* Action Buttons */}
          <div className="flex gap-4 justify-center">
            <Button
              onClick={() => handleResult(false)}
              className="bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white font-bold py-6 px-8 rounded-xl text-xl transition-all duration-300 hover:scale-105 shadow-lg shadow-red-900/50"
            >
              <X className="mr-2 h-6 w-6" />
              כישלון
            </Button>
            
            <Button
              onClick={skipCard}
              variant="outline"
              className="bg-slate-700/50 border-cyan-400/50 hover:bg-cyan-500/20 hover:border-cyan-400 font-bold py-6 px-8 rounded-xl text-xl"
            >
              <SkipForward className="mr-2 h-6 w-6" />
              דלג
            </Button>
            
            <Button
              onClick={() => handleResult(true)}
              className="bg-gradient-to-r from-green-600 to-emerald-700 hover:from-green-700 hover:to-emerald-800 text-white font-bold py-6 px-8 rounded-xl text-xl transition-all duration-300 hover:scale-105 shadow-lg shadow-green-900/50"
            >
              <Check className="mr-2 h-6 w-6" />
              הצלחה
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};
