
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { GameStats, Card as GameCard } from '@/types/game';
import { SAMPLE_CARDS } from '@/data/cards';
import { Check, X, SkipForward, RotateCcw, Copy, Timer, Play } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface GamePlayProps {
  gameStats: GameStats;
  setGameStats: (stats: GameStats) => void;
  onNewGame: () => void;
  onResetScores: () => void;
}

export const GamePlay = ({ gameStats, setGameStats, onNewGame, onResetScores }: GamePlayProps) => {
  const [currentCard, setCurrentCard] = useState<GameCard | null>(null);
  const [showCard, setShowCard] = useState(false);
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const [timerActive, setTimerActive] = useState(false);
  const [timerStarted, setTimerStarted] = useState(false);
  const [timeUp, setTimeUp] = useState(false);
  const [cardStartTime, setCardStartTime] = useState<number | null>(null);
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
            setTimeUp(true);
            toast({
              title: "הזמן נגמר!",
              description: "סיימו את התור",
              variant: "destructive"
            });
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => clearInterval(interval);
  }, [timerActive, timeLeft, toast]);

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
      setTimerStarted(false);
      setTimeUp(false);
      setCardStartTime(null);
      const duration = getTimerDuration();
      setTimeLeft(duration);
    } else {
      toast({
        title: "המשחק הסתיים!",
        description: "כל הקלפים נוצלו",
      });
    }
  };

  const startTimer = () => {
    setTimerActive(true);
    setTimerStarted(true);
    setCardStartTime(Date.now());
  };

  const handleResult = (success: boolean) => {
    if (!currentCard) return;

    setTimerActive(false);
    const newStats = { ...gameStats };
    const currentTeamIndex = gameStats.currentTeam;
    
    let timeTaken = null;
    if (success && cardStartTime && timerStarted) {
      timeTaken = Math.ceil((Date.now() - cardStartTime) / 1000);
    }
    
    newStats.teams[currentTeamIndex].cards.push({
      card: currentCard,
      success,
      timeTaken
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
    setTimerStarted(false);
    setTimeUp(false);
    setCardStartTime(null);
  };

  const skipCard = () => {
    if (!currentCard) return;
    
    // Mark the skipped card as used
    const newStats = { ...gameStats };
    newStats.usedCards.add(currentCard.id);
    setGameStats(newStats);
    
    const card = getRandomCard();
    if (card) {
      setCurrentCard(card);
      setTimerStarted(false);
      setTimeUp(false);
      setCardStartTime(null);
      const duration = getTimerDuration();
      setTimeLeft(duration);
      setTimerActive(false);
    } else {
      toast({
        title: "המשחק הסתיים!",
        description: "כל הקלפים נוצלו",
      });
      setCurrentCard(null);
      setShowCard(false);
    }
  };

  const copyGameStats = async () => {
    const statsText = generateStatsText();
    try {
      await navigator.clipboard.writeText(statsText);
      toast({
        title: "הועתק!",
        description: "סיכום המשחק הועתק ללוח",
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
    
    sortedTeams.forEach((team, index) => {
      const trophy = index === 0 ? "🏆 " : "";
      text += `${trophy}${team.name}: ${team.score} נקודות\n`;
    });
    
    text += "\n─────────────────────────────\n\n";
    text += "📋 פירוט הקלפים לכל קבוצה:\n\n";
    
    gameStats.teams.forEach(team => {
      text += `${team.name}:\n`;
      team.cards.forEach(cardResult => {
        const emoji = cardResult.success ? "✅" : "❌";
        let cardText = `${emoji} ${cardResult.card.text}`;
        if (cardResult.success && cardResult.timeTaken) {
          cardText += ` (${cardResult.timeTaken} שניות)`;
        }
        text += `${cardText}\n`;
      });
      text += "\n";
    });
    
    text += "\n--נכתב ופותח על ידי בנימין מנשה--\n";
    text += "bday-charades-bmenashe.lovable.app";
    
    return text;
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const currentTeam = gameStats.teams[gameStats.currentTeam];

  return (
    <div className="max-w-4xl mx-auto space-y-4 relative">
      {/* Time Up Overlay */}
      {timeUp && (
        <div className="fixed inset-0 bg-red-900/50 backdrop-blur-sm z-10 pointer-events-none"></div>
      )}

      {/* Game Controls */}
      <div className="flex gap-2 justify-center relative z-20">
        <Button
          onClick={onNewGame}
          variant="outline"
          size="sm"
          className="bg-black/60 border-cyan-400/50 hover:bg-cyan-500/20 hover:border-cyan-400 text-white h-7 px-2 text-xs"
        >
          <RotateCcw className="mr-1 h-3 w-3" />
          משחק חדש
        </Button>
        <Button
          onClick={onResetScores}
          variant="outline"
          size="sm"
          className="bg-black/60 border-yellow-400/50 hover:bg-yellow-500/20 hover:border-yellow-400 text-white h-7 px-2 text-xs"
        >
          איפוס ניקוד
        </Button>
      </div>

      {/* Team Scores */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
        {gameStats.teams.map((team, index) => (
          <Card 
            key={team.id} 
            className={`p-2 text-center transition-all duration-300 relative overflow-hidden ${
              index === gameStats.currentTeam 
                ? 'bg-gradient-to-br from-red-800/60 to-red-900/60 border-red-400 scale-105 shadow-lg shadow-red-900/50' 
                : 'bg-black/60 border-gray-600/50'
            }`}
          >
            {index === gameStats.currentTeam && (
              <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-red-400 to-transparent animate-pulse"></div>
            )}
            <div className="font-bold text-xs text-white">{team.name} - {team.score}</div>
          </Card>
        ))}
      </div>

      {/* Current Turn */}
      <Card className="bg-gradient-to-r from-blue-800/60 to-blue-900/60 border-blue-500/50 p-2 text-center shadow-lg shadow-blue-900/50 relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 to-blue-700 animate-pulse"></div>
        <div className="text-sm font-bold text-white">תור: {currentTeam.name}</div>
      </Card>

      {/* Card Display */}
      {!showCard ? (
        <div className="text-center relative z-20">
          <Button
            onClick={drawCard}
            disabled={gameStats.usedCards.size >= SAMPLE_CARDS.length}
            className="bg-gradient-to-r from-red-600 to-red-800 hover:from-red-700 hover:to-red-900 text-white font-bold text-base py-4 px-6 rounded-lg transition-all duration-300 hover:scale-105 shadow-lg shadow-red-900/50 border border-red-500/30"
          >
            שלוף קלף חדש!
          </Button>
        </div>
      ) : (
        <div className="space-y-3 relative z-20">
          {/* Current Card */}
          <Card className="bg-gradient-to-br from-gray-100 to-white text-black p-4 text-center shadow-2xl transform scale-105 animate-scale-in border-2 border-cyan-400/50 relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-red-500 to-cyan-400"></div>
            <div className="text-xl md:text-2xl font-bold">
              {currentCard?.text}
            </div>
          </Card>

          {/* Timer and Skip Buttons */}
          <div className="flex gap-2 justify-center">
            {!timerStarted ? (
              <Button
                onClick={startTimer}
                className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-bold py-3 px-4 rounded-lg text-sm transition-all duration-300 hover:scale-105 shadow-lg shadow-blue-900/50 border border-blue-500/30 min-w-[120px] h-[44px]"
              >
                <Play className="mr-1 h-3 w-3" />
                התחל טיימר
              </Button>
            ) : (
              <Card className={`inline-block p-2 min-w-[120px] h-[44px] flex items-center justify-center ${
                timeLeft! <= 10 ? 'bg-red-900/40 border-red-400 animate-pulse' : 'bg-black/60 border-cyan-400/50'
              } backdrop-blur-md`}>
                <div className="flex items-center gap-2">
                  <Timer className="h-3 w-3 text-cyan-400" />
                  <span className={`text-sm font-bold ${
                    timeLeft! <= 10 ? 'text-red-400' : 'text-cyan-400'
                  }`}>
                    {formatTime(timeLeft!)}
                  </span>
                </div>
              </Card>
            )}
            
            <Button
              onClick={skipCard}
              variant="outline"
              className="bg-black/40 border-gray-500/50 hover:bg-gray-500/20 hover:border-gray-400 text-white font-bold py-3 px-4 rounded-lg text-sm"
            >
              <SkipForward className="mr-1 h-3 w-3" />
              דלג
            </Button>
          </div>

          {/* Success/Failure Buttons */}
          <div className="flex gap-2 justify-center">
            <Button
              onClick={() => handleResult(false)}
              className="bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white font-bold py-3 px-4 rounded-lg text-sm transition-all duration-300 hover:scale-105 shadow-lg shadow-red-900/50 border border-red-500/30"
            >
              <X className="mr-1 h-3 w-3" />
              לא הצלחנו
            </Button>
            
            <Button
              onClick={() => handleResult(true)}
              className="bg-gradient-to-r from-green-600 to-emerald-700 hover:from-green-700 hover:to-emerald-800 text-white font-bold py-3 px-4 rounded-lg text-sm transition-all duration-300 hover:scale-105 shadow-lg shadow-green-900/50 border border-green-500/30"
            >
              <Check className="mr-1 h-3 w-3" />
              הצלחנו
            </Button>
          </div>
        </div>
      )}

      {/* Copy Stats Button */}
      <div className="text-center pt-4 relative z-20">
        <Button
          onClick={copyGameStats}
          variant="outline"
          size="sm"
          className="bg-black/40 border-red-400/50 hover:bg-red-500/20 hover:border-red-400 text-white h-7 px-2 text-xs"
        >
          <Copy className="mr-1 h-3 w-3" />
          העתק סיכום משחק
        </Button>
      </div>
    </div>
  );
};
