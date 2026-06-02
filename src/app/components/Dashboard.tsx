import { useState } from 'react';
import { Profile } from './Profile';
import { QuestBoard } from './QuestBoard';
import { WorkoutLogger } from './WorkoutLogger';
import { Leaderboard } from './Leaderboard';
import { OnboardingModal } from './OnboardingModal';
import { OverviewDashboard } from './OverviewDashboard';
import { AICoach } from './AICoach';
import { useAuth } from '../contexts/AuthContext';
import { projectId } from '../../../utils/supabase/info';
import { useEffect } from 'react';
import { Button } from './ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Dumbbell, User, ScrollText, LogOut, Sword, Shield, Target, Ghost } from 'lucide-react';
import { MOCK_GATES } from '../data/mockData';
import { DebugPanel } from './DebugPanel';

export function Dashboard() {
  const { user, accessToken, signOut } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [refreshKey, setRefreshKey] = useState(0);
  const [onboarded, setOnboarded] = useState<boolean | null>(null);

  useEffect(() => {
    if (accessToken) {
      fetch(`https://${projectId}.supabase.co/functions/v1/make-server-fa0e873c/profile`, {
        headers: { 'Authorization': `Bearer ${accessToken}` }
      })
      .then(res => res.json())
      .then(data => {
        setOnboarded(data.onboarded);
      })
      .catch(console.error);
    }
  }, [accessToken, refreshKey]);

  const handleDataUpdate = () => {
    setRefreshKey(prev => prev + 1);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-purple-950/10">
      {onboarded === false && (
        <OnboardingModal open={true} onComplete={handleDataUpdate} />
      )}
      
      <header className="border-b border-primary/20 backdrop-blur-md bg-background/80 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center border border-primary/30 shadow-[0_0_15px_rgba(0,212,255,0.3)]">
                <Sword className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-primary tracking-widest" style={{ textShadow: '0 0 10px rgba(0,212,255,0.5)' }}>
                  wakeUP
                </h1>
                <p className="text-xs text-primary/70 uppercase tracking-widest">Player: {user?.username}</p>
              </div>
            </div>
            <Button variant="ghost" size="sm" onClick={signOut} className="text-muted-foreground hover:text-primary hover:bg-primary/10">
              <LogOut className="w-4 h-4 mr-2" />
              Log Out
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 lg:w-auto bg-card/50 border border-primary/20 p-1">
            <TabsTrigger value="overview" className="flex items-center gap-2 data-[state=active]:bg-primary/20 data-[state=active]:text-primary">
              <Shield className="w-4 h-4" />
              <span className="hidden sm:inline">wakeUP</span>
            </TabsTrigger>
            <TabsTrigger value="gates" className="flex items-center gap-2 relative data-[state=active]:bg-primary/20 data-[state=active]:text-primary">
              <Sword className="w-4 h-4" />
              <span className="hidden sm:inline">Gates</span>
              <span className="absolute -top-1 -right-1 w-2 h-2 bg-primary rounded-full shadow-[0_0_8px_rgba(0,212,255,0.8)] animate-pulse" />
            </TabsTrigger>
            <TabsTrigger value="quests" className="flex items-center gap-2 data-[state=active]:bg-primary/20 data-[state=active]:text-primary">
              <Target className="w-4 h-4" />
              <span className="hidden sm:inline">Quests</span>
            </TabsTrigger>
            <TabsTrigger value="profile" className="flex items-center gap-2 data-[state=active]:bg-primary/20 data-[state=active]:text-primary">
              <User className="w-4 h-4" />
              <span className="hidden sm:inline">Profile</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <OverviewDashboard key={`overview-${refreshKey}`} refreshKey={refreshKey} />
          </TabsContent>

          <TabsContent value="gates" className="space-y-6">
            <div>
              <h2 className="text-xl font-bold text-primary mb-4 flex items-center gap-2 uppercase tracking-widest text-sm">
                <Sword className="w-5 h-5 text-primary" /> Available Gates
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                {MOCK_GATES.map((gate) => (
                  <Card key={gate.id} className="border-primary/30 bg-card/50 hover:bg-primary/10 hover:border-primary/50 transition-all cursor-pointer group shadow-[0_0_15px_rgba(0,212,255,0.05)] hover:shadow-[0_0_20px_rgba(0,212,255,0.2)]">
                    <CardHeader className="pb-2">
                      <div className="flex justify-between items-start">
                        <CardTitle className="text-base font-bold text-primary group-hover:text-cyan-400 transition-colors uppercase tracking-wider">{gate.name}</CardTitle>
                        <Badge variant="outline" className="border-primary text-primary bg-primary/10">{gate.rank}-Rank</Badge>
                      </div>
                      <CardDescription className="text-xs mt-2 text-muted-foreground/80">{gate.description}</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-2 text-xs font-mono">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground uppercase">Est. Time</span>
                        <span className="text-primary">{gate.estTime}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground uppercase">Reward</span>
                        <span className="text-cyan-400">+{gate.xpReward} XP</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground uppercase">Stats</span>
                        <span className="text-orange-400">{gate.statReward}</span>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            <AICoach
              key={`coach-${refreshKey}`}
              onStartWorkout={(tab) => setActiveTab('workout')}
            />
            {/* The WorkoutLogger can also be nested here or opened in a modal later */}
            <div className="mt-8 border-t border-primary/20 pt-8">
              <h2 className="text-xl font-bold text-primary mb-6 flex items-center gap-2">
                <Sword className="w-5 h-5" /> Manual Dungeon Entry
              </h2>
              <WorkoutLogger onWorkoutComplete={handleDataUpdate} />
            </div>
          </TabsContent>

          <TabsContent value="quests" className="space-y-6">
            <div className="max-w-3xl mx-auto">
              <h2 className="text-2xl font-bold text-primary mb-6 flex items-center gap-2">
                <Target className="w-6 h-6" /> Daily Quests
              </h2>
              <QuestBoard
                key={`quests-${refreshKey}`}
                onQuestComplete={handleDataUpdate}
              />
            </div>
          </TabsContent>

          <TabsContent value="profile" className="space-y-6">
            <div className="max-w-2xl mx-auto">
              <Profile key={`profile-tab-${refreshKey}`} />
            </div>
          </TabsContent>
        </Tabs>
      </main>

      <DebugPanel refreshKey={refreshKey} />
    </div>
  );
}
