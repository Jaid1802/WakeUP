import { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { projectId, publicAnonKey } from '../../../utils/supabase/info';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Progress } from './ui/progress';
import { Badge } from './ui/badge';
import { CheckCircle2, Circle, Sparkles, Trophy } from 'lucide-react';
import { toast } from 'sonner';
import confetti from 'canvas-confetti';
import type { QuestDTO } from '../data/schema';

export function QuestBoard({ onQuestComplete }: { onQuestComplete?: () => void }) {
  const { accessToken } = useAuth();
  const [quests, setQuests] = useState<QuestDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [claiming, setClaiming] = useState<number | null>(null);

  const fetchQuests = async (retryCount = 0) => {
    try {
      if (!accessToken) throw new Error("No access token provided");
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-fa0e873c/quests`, {
        headers: {
          'Authorization': `Bearer ${accessToken}`
        }
      });
      const data = await response.json();
      if (!Array.isArray(data) || data.length === 0) throw new Error("Empty quests data");
      setQuests(data);
    } catch (error) {
      console.error('Failed to fetch quests:', error);
      if (retryCount < 1) {
        setTimeout(() => fetchQuests(retryCount + 1), 1000);
        return;
      }
      
      // Fallback quests to ensure user always has tasks
      if (quests.length === 0) {
        setQuests([
          { id: 1, name: 'Morning Warrior', description: 'Complete 20 pushups', target: 20, progress: 0, type: 'pushups', reward: 50, completed: false },
          { id: 2, name: 'Leg Day', description: 'Complete 30 squats', target: 30, progress: 0, type: 'squats', reward: 50, completed: false },
          { id: 3, name: 'Cardio Challenge', description: 'Run for 15 minutes', target: 15, progress: 0, type: 'running', reward: 75, completed: false }
        ]);
      }
    } finally {
      if (retryCount >= 1 || quests.length > 0 || !loading) {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    fetchQuests();
    // Refresh every 15 seconds
    const interval = setInterval(fetchQuests, 15000);
    return () => clearInterval(interval);
  }, [accessToken]);

  const handleClaimReward = async (questId: number) => {
    setClaiming(questId);
    try {
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-fa0e873c/quests/${questId}/claim`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`
        }
      });
      const data = await response.json();

      if (!response.ok) {
        toast.error(data.error || 'Failed to claim reward');
      } else {
        // Update quest state
        setQuests(quests.map(q => q.id === questId ? { ...q, completed: true } : q));

        // Show success feedback
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 }
        });

        if (data.leveledUp) {
          toast.success(`Quest Complete! Level Up! Now Level ${data.profile.level}`, {
            description: `You gained ${data.profile.statPoints} stat points!`
          });
        } else {
          toast.success(`Quest Complete! +${quests.find(q => q.id === questId)?.reward} XP`);
        }

        onQuestComplete?.();
      }
    } catch (error) {
      console.error('Failed to claim reward:', error);
      toast.error('Failed to claim reward');
    }
    setClaiming(null);
  };

  if (loading) {
    return <div className="flex items-center justify-center h-64">Loading quests...</div>;
  }

  const completedCount = quests.filter(q => q.completed).length;

  return (
    <div className="space-y-6">
      <Card className="border-secondary/30 bg-gradient-to-br from-card to-secondary/5">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="w-6 h-6 text-secondary" />
                Daily Quests
              </CardTitle>
              <CardDescription>Complete quests to earn XP and level up</CardDescription>
            </div>
            <Badge variant="outline" className="border-secondary text-secondary">
              {completedCount} / {quests.length} Complete
            </Badge>
          </div>
        </CardHeader>
      </Card>

      <div className="grid gap-4">
        {quests.map((quest) => {
          const progressPercent = (quest.progress / quest.target) * 100;
          const isClaimable = quest.progress >= quest.target && !quest.completed;

          return (
            <Card
              key={quest.id}
              className={`transition-all ${
                quest.completed
                  ? 'border-green-500/30 bg-green-500/5'
                  : isClaimable
                  ? 'border-secondary/50 bg-secondary/10 shadow-lg shadow-secondary/20'
                  : 'border-border/50'
              }`}
            >
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3">
                    {quest.completed ? (
                      <CheckCircle2 className="w-6 h-6 text-green-500 mt-1" />
                    ) : (
                      <Circle className="w-6 h-6 text-muted-foreground mt-1" />
                    )}
                    <div>
                      <CardTitle className="text-lg">{quest.name}</CardTitle>
                      <CardDescription>{quest.description}</CardDescription>
                    </div>
                  </div>
                  <Badge variant={quest.completed ? "default" : "secondary"} className="flex items-center gap-1">
                    <Sparkles className="w-3 h-3" />
                    {quest.reward} XP
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-muted-foreground">Progress</span>
                    <span className="font-medium">
                      {quest.progress} / {quest.target}
                    </span>
                  </div>
                  <Progress
                    value={progressPercent}
                    className={`h-2 ${
                      quest.completed
                        ? '[&>div]:bg-green-500'
                        : isClaimable
                        ? '[&>div]:bg-secondary'
                        : ''
                    }`}
                  />
                </div>

                {isClaimable && (
                  <Button
                    onClick={() => handleClaimReward(quest.id)}
                    disabled={claiming === quest.id}
                    className="w-full"
                  >
                    {claiming === quest.id ? 'Claiming...' : 'Claim Reward'}
                  </Button>
                )}

                {quest.completed && (
                  <div className="flex items-center justify-center gap-2 text-green-500 font-medium">
                    <CheckCircle2 className="w-4 h-4" />
                    Quest Completed
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card className="border-primary/20 bg-primary/5">
        <CardContent className="pt-6">
          <p className="text-sm text-muted-foreground text-center">
            Quests reset daily. Complete workouts to progress your quests!
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
