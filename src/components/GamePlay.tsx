
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { GameStats, Card as GameCard } from '@/types/game';
import { SAMPLE_CARDS } from '@/data/cards';
import { Check, X, SkipForward, RotateCcw, Copy, Timer } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface GamePlayProps {
  gameStats: GameStats;
  setGameStats: (stats: GameStats) => void;
  onNewGame: () => void;
}

export const GamePlay = ({ gameStats, setGameStats, onNewGame }: GamePlayProps) => {
  const [currentCard, setCurrentCard] = useState<GameCard | null>(null);
  const [showCard, setShowCard] = useState(false);
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const [timerActive, setTimerActive] = useState(false);
  const { toast } = useToast();

  const getTimerDuration = () => {
    const currentTeamScore = gameStats.teams[gameStats.currentTeam].score;
    if (currentTeamScore < 2) return 120;
    if (currentTeamScore <= 5) return 90;
    return 60;
  };

  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (timerActive && timeLeft !== null && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(prev => {
          if (prev === null || prev <= 1) {
            setTimerActive(false);
            toast({
              title: "הזמן נגמר!",
              description: "עבר לקבוצה הבאה",
              variant: "destructive"
            });
            handleTimeUp();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => clearInterval(interval);
  }, [timerActive, timeLeft]);

  const handleTimeUp = () => {
    const newStats = { ...gameStats };
    newStats.currentTeam = (gameStats.currentTeam + 1) % gameStats.teams.length;
    setGameStats(newStats);
    setCurrentCard(null);
    setShowCard(false);
    setTimeLeft(null);
  };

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
      const duration = getTimerDuration();
      setTimeLeft(duration);
      setTimerActive(true);
    } else {
      toast({
        title: "המשחק הסתיים!",
        description: "כל הקלפים נוצלו",
      });
    }
  };

  const handleResult = (success: boolean) => {
    if (!currentCard) return;

    setTimerActive(false);
    const newStats = { ...gameStats };
    const currentTeamIndex = gameStats.currentTeam;
    
    newStats.teams[currentTeamIndex].cards.push({
      card: currentCard,
      success
    });
    
    if (success) {
      newStats.teams[currentTeamIndex].score += 1;
    }
    
    newStats.usedCards.add(currentCard.id);
    newStats.currentTeam = (currentTeamIndex + 1) % gameStats.teams.length;
    
    setGameStats(newStats);
    setCurrentCard(null);
    setShowCard(false);
    setTimeLeft(null);
  };

  const skipCard = () => {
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

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const currentTeam = gameStats.teams[gameStats.currentTeam];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Game Controls */}
      <div className="flex gap-3 justify-center">
        <Button
          onClick={onNewGame}
          variant="outline"
          size="sm"
          className="bg-black/40 border-cyan-400/50 hover:bg-cyan-500/20 hover:border-cyan-400 text-white h-8 px-3 text-xs font-mono"
        >
          <RotateCcw className="mr-1 h-3 w-3" />
          משחק חדש
        </Button>
        <Button
          onClick={copyGameStats}
          variant="outline"
          size="sm"
          className="bg-black/40 border-red-400/50 hover:bg-red-500/20 hover:border-red-400 text-white h-8 px-3 text-xs font-mono"
        >
          <Copy className="mr-1 h-3 w-3" />
          העתק סטטיסטיקות
        </Button>
      </div>

      {/* Timer Display */}
      {timeLeft !== null && (
        <div className="text-center">
          <Card className={`inline-block p-3 ${
            timeLeft <= 10 ? 'bg-red-900/40 border-red-400 animate-pulse' : 'bg-black/60 border-cyan-400/50'
          } backdrop-blur-md`}>
            <div className="flex items-center gap-2">
              <Timer className="h-4 w-4 text-cyan-400" />
              <span className={`text-lg font-mono font-bold ${
                timeLeft <= 10 ? 'text-red-400' : 'text-cyan-400'
              }`}>
                {formatTime(timeLeft)}
              </span>
            </div>
          </Card>
        </div>
      )}

      {/* Team Scores */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {gameStats.teams.map((team, index) => (
          <Card 
            key={team.id} 
            className={`p-3 text-center transition-all duration-300 relative overflow-hidden ${
              index === gameStats.currentTeam 
                ? 'bg-gradient-to-br from-red-600/30 to-red-800/30 border-red-400 scale-105 shadow-lg shadow-red-900/50' 
                : 'bg-black/60 border-gray-600/50'
            }`}
          >
            {index === gameStats.currentTeam && (
              <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-red-400 to-transparent animate-pulse"></div>
            )}
            <div className="font-bold text-sm mb-1 font-mono">{team.name}</div>
            <div className="text-2xl font-bold text-red-400 font-mono">{team.score}</div>
          </Card>
        ))}
      </div>

      {/* Current Turn */}
      <Card className="bg-gradient-to-r from-red-600/20 to-red-800/20 border-red-400/40 p-4 text-center shadow-lg shadow-red-900/30 relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-red-500 to-cyan-400 animate-pulse"></div>
        <h2 className="text-lg font-bold mb-2 font-mono">תור הקבוצה:</h2>
        <div className="text-2xl font-bold text-red-400 animate-pulse font-mono tracking-wide">
          {currentTeam.name}
        </div>
      </Card>

      {/* Card Display */}
      {!showCard ? (
        <div className="text-center">
          <Button
            onClick={drawCard}
            disabled={gameStats.usedCards.size >= SAMPLE_CARDS.length}
            className="bg-gradient-to-r from-red-600 to-red-800 hover:from-red-700 hover:to-red-900 text-white font-bold text-lg py-6 px-8 rounded-lg transition-all duration-300 hover:scale-105 shadow-lg shadow-red-900/50 font-mono tracking-wide border border-red-500/30"
          >
            שלוף קלף חדש!
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Current Card */}
          <Card className="bg-gradient-to-br from-gray-100 to-white text-black p-6 text-center shadow-2xl transform scale-105 animate-scale-in border-2 border-cyan-400/50 relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-red-500 to-cyan-400"></div>
            <div className="text-2xl md:text-3xl font-bold font-mono">
              {currentCard?.text}
            </div>
          </Card>

          {/* Action Buttons */}
          <div className="flex gap-3 justify-center">
            <Button
              onClick={() => handleResult(false)}
              className="bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white font-bold py-4 px-6 rounded-lg text-sm transition-all duration-300 hover:scale-105 shadow-lg shadow-red-900/50 font-mono border border-red-500/30"
            >
              <X className="mr-1 h-4 w-4" />
              כישלון
            </Button>
            
            <Button
              onClick={skipCard}
              variant="outline"
              className="bg-black/40 border-gray-500/50 hover:bg-gray-500/20 hover:border-gray-400 text-white font-bold py-4 px-6 rounded-lg text-sm font-mono"
            >
              <SkipForward className="mr-1 h-4 w-4" />
              דלג
            </Button>
            
            <Button
              onClick={() => handleResult(true)}
              className="bg-gradient-to-r from-green-600 to-emerald-700 hover:from-green-700 hover:to-emerald-800 text-white font-bold py-4 px-6 rounded-lg text-sm transition-all duration-300 hover:scale-105 shadow-lg shadow-green-900/50 font-mono border border-green-500/30"
            >
              <Check className="mr-1 h-4 w-4" />
              הצלחה
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};
