import { useState } from 'react';
import { Profile } from './Profile';
import { QuestBoard } from './QuestBoard';
import { WorkoutLogger } from './WorkoutLogger';
import { Leaderboard } from './Leaderboard';
import { AwakeningAssessment } from './AwakeningAssessment';
import { OverviewDashboard } from './OverviewDashboard';
import { AICoach } from './AICoach';
import { useAuth } from '../contexts/AuthContext';
import { projectId } from '../../../utils/supabase/info';
import { useEffect } from 'react';
import { Button } from './ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Dumbbell, User, ScrollText, LogOut, Sword, Shield, Target, Ghost, Zap } from 'lucide-react';
import { MOCK_GATES } from '../data/mockData';
import { DebugPanel } from './DebugPanel';

export function Dashboard() {
  const { user, accessToken } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [refreshKey, setRefreshKey] = useState(0);
  const [onboarded, setOnboarded] = useState<boolean | null>(null);
  const [showAssessment, setShowAssessment] = useState(false);

  useEffect(() => {
    const t0 = performance.now();
    
    // Check cache first for instant onboarded decision
    try {
      const cachedProfile = localStorage.getItem('wakeup_profile_cache');
      if (cachedProfile) {
        const parsed = JSON.parse(cachedProfile);
        setOnboarded(parsed.onboarded);
        console.log(`[PERF] Onboarded check from cache: ${Math.round(performance.now() - t0)}ms`);
        return; // Don't fetch — OverviewDashboard will update the cache
      }
    } catch (_) { /* cache miss */ }

    // Only fetch if no cache available
    if (accessToken) {
      fetch(`https://${projectId}.supabase.co/functions/v1/make-server-fa0e873c/profile`, {
        headers: { 'Authorization': `Bearer ${accessToken}` }
      })
      .then(res => res.json())
      .then(data => {
        setOnboarded(data.onboarded);
        console.log(`[PERF] Onboarded check from network: ${Math.round(performance.now() - t0)}ms`);
      })
      .catch(console.error);
    }
  }, [accessToken, refreshKey]);

  // Listen for profile cache updates from OverviewDashboard
  useEffect(() => {
    const handleStorageUpdate = () => {
      try {
        const cachedProfile = localStorage.getItem('wakeup_profile_cache');
        if (cachedProfile) {
          const parsed = JSON.parse(cachedProfile);
          setOnboarded(parsed.onboarded);
        }
      } catch (_) {}
    };

    // Check periodically for cache updates from sibling components
    const interval = setInterval(handleStorageUpdate, 2000);
    return () => clearInterval(interval);
  }, []);

  const handleDataUpdate = () => {
    setRefreshKey(prev => prev + 1);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-purple-950/10">
      {(onboarded === false || showAssessment) && (
        <AwakeningAssessment onComplete={() => { setShowAssessment(false); handleDataUpdate(); }} />
      )}
      
      <header className="border-b border-primary/20 backdrop-blur-md bg-background/80 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 flex items-center justify-center">
                <img src="/logo.png" alt="WakeUP" className="w-10 h-10 object-contain drop-shadow-[0_0_8px_rgba(255,0,0,0.5)]" />
              </div>
              <div>
                <h1 className="text-xl font-bold tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-red-600 to-red-400" style={{ textShadow: '0 0 10px rgba(255,0,0,0.2)' }}>
                  WAKEUP
                </h1>
                <p className="text-xs text-primary/70 uppercase tracking-widest">Player: {user?.username}</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="flex w-full overflow-x-auto no-scrollbar justify-start md:justify-center md:grid md:grid-cols-5 lg:w-auto bg-card/50 border border-primary/20 p-1 snap-x scroll-smooth">
            <TabsTrigger value="overview" className="flex items-center gap-2 data-[state=active]:bg-primary/20 data-[state=active]:text-primary">
              <Shield className="w-4 h-4" />
              <span className="whitespace-nowrap inline">Home</span>
            </TabsTrigger>
            <TabsTrigger value="workout" className="flex items-center gap-2 relative data-[state=active]:bg-primary/20 data-[state=active]:text-primary">
              <Dumbbell className="w-4 h-4" />
              <span className="whitespace-nowrap inline">Dungeon</span>
            </TabsTrigger>
            <TabsTrigger value="gates" className="flex items-center gap-2 relative data-[state=active]:bg-primary/20 data-[state=active]:text-primary">
              <Sword className="w-4 h-4" />
              <span className="whitespace-nowrap inline">System</span>
              <span className="absolute -top-1 -right-1 w-2 h-2 bg-primary rounded-full shadow-[0_0_8px_rgba(0,212,255,0.8)] animate-pulse" />
            </TabsTrigger>
            <TabsTrigger value="quests" className="flex items-center gap-2 data-[state=active]:bg-primary/20 data-[state=active]:text-primary">
              <Target className="w-4 h-4" />
              <span className="whitespace-nowrap inline">Quest Board</span>
            </TabsTrigger>
            <TabsTrigger value="profile" className="flex items-center gap-2 data-[state=active]:bg-primary/20 data-[state=active]:text-primary">
              <User className="w-4 h-4" />
              <span className="whitespace-nowrap inline">Hunter</span>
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
          </TabsContent>

          <TabsContent value="workout" className="space-y-6">
            <div className="max-w-4xl mx-auto">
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
              <Profile key={`profile-tab-${refreshKey}`} onRetakeAssessment={() => setShowAssessment(true)} onDataUpdate={handleDataUpdate} />
            </div>
          </TabsContent>
        </Tabs>
      </main>

      <DebugPanel refreshKey={refreshKey} />
    </div>
  );
}
