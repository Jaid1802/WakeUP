import { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { projectId } from '../../../utils/supabase/info';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { Activity, Flame, TrendingUp, Target, Dumbbell, Shield, Swords, Zap, Heart, Brain, Crown, User as UserIcon } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import type { ProfileDTO, WorkoutDTO } from '../data/schema';
import { getXPRequiredForLevel, calculateRank, computeAttributes, calculatePowerLevel, calculateStreak } from '../data/schema';
import { EXERCISES } from '../data/exerciseData';
import { Bot } from 'lucide-react';

interface OverviewDashboardProps {
  refreshKey: number;
}

export function OverviewDashboard({ refreshKey }: OverviewDashboardProps) {
  const { accessToken, user } = useAuth();
  const [profile, setProfile] = useState<ProfileDTO | null>(null);
  const [history, setHistory] = useState<WorkoutDTO[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async (retryCount = 0) => {
    try {
      if (!accessToken || !user) throw new Error("No access token provided");

      const [profileRes, historyRes] = await Promise.all([
        fetch(`https://${projectId}.supabase.co/functions/v1/make-server-fa0e873c/profile`, {
          headers: { 'Authorization': `Bearer ${accessToken}` }
        }),
        fetch(`https://${projectId}.supabase.co/functions/v1/make-server-fa0e873c/workouts/history`, {
          headers: { 'Authorization': `Bearer ${accessToken}` }
        })
      ]);

      const profileData = await profileRes.json();
      const historyData = await historyRes.json();

      if (profileData.error) throw new Error(profileData.error);

      setProfile(profileData);
      setHistory(Array.isArray(historyData) ? historyData : []);
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
      if (retryCount < 1) {
        console.log('Retrying profile fetch...');
        setTimeout(() => fetchData(retryCount + 1), 1000);
        return;
      }
      
      // Ultimate fallback to never leave user on loading screen
      setProfile({
        id: user?.id || 'offline-user',
        username: user?.username || user?.email?.split('@')[0] || 'Hunter',
        email: user?.email || '',
        level: 1,
        xp: 0,
        mana: 100,
        maxMana: 100,
        strength: 10,
        statPoints: 0,
        onboarded: false,
        height: null,
        weight: null,
        target: null,
        createdAt: new Date().toISOString()
      });
      setHistory([]);
    } finally {
      if (retryCount >= 1 || profile) {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    fetchData();
  }, [accessToken, refreshKey]);

  // Standardized schema values with fallbacks
  const safeProfile = {
    ...profile,
    level: profile?.level || 1,
    xp: profile?.xp || 0,
  } as ProfileDTO;
  
  const streak = calculateStreak(history);

  const attributes = computeAttributes(safeProfile, history);
  const powerLevel = calculatePowerLevel(attributes);
  
  // Dynamic XP Calculation
  const nextLevelXp = getXPRequiredForLevel(safeProfile.level);
  const xpPercentage = Math.min(100, Math.round((safeProfile.xp / nextLevelXp) * 100) || 0);
  const currentRank = calculateRank(safeProfile.level);

  // Weekly XP Data
  const chartDataMap = new Map();
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    chartDataMap.set(d.toISOString().split('T')[0], 0);
  }

  let thisWeekXp = 0;
  history.forEach(workout => {
    const date = workout.timestamp.split('T')[0];
    if (chartDataMap.has(date)) {
      chartDataMap.set(date, chartDataMap.get(date) + workout.xpGained);
      thisWeekXp += workout.xpGained;
    }
  });

  const chartData = Array.from(chartDataMap.entries()).map(([date, xp]) => {
    const d = new Date(date);
    return { name: `${d.getMonth() + 1}/${d.getDate()}`, xp };
  });

  return (
    <div className="space-y-6 font-sans">
      {/* ─── AI Notification Banner ─── */}
      <div className="bg-primary/10 border border-primary/30 rounded-lg p-4 flex items-center justify-between shadow-[0_0_15px_rgba(0,212,255,0.1)]">
        <div className="flex items-center gap-3">
          <Bot className="w-5 h-5 text-primary animate-pulse" />
          <p className="text-sm font-mono text-primary tracking-widest uppercase">
            SYSTEM NOTIFICATION: Hunter, you are {nextLevelXp - safeProfile.xp} XP away from Level {safeProfile.level + 1}.
          </p>
        </div>
        <div className="flex gap-1">
          <div className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce" />
          <div className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
          <div className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
        </div>
      </div>
      
      {/* ─── SECTION 1: HUNTER PROFILE HEADER ─── */}
      <Card className="relative overflow-hidden border-primary/40 bg-card/80 backdrop-blur-md shadow-[0_0_30px_rgba(0,212,255,0.15)]">
        {/* Holographic background effects */}
        <div className="absolute inset-0 opacity-20 pointer-events-none">
          <div className="absolute top-0 right-0 w-96 h-96 bg-primary/40 rounded-full blur-[120px] animate-pulse" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-purple-600/30 rounded-full blur-[100px] animate-pulse" style={{ animationDelay: '1s' }} />
        </div>
        
        <CardContent className="relative z-10 p-6 sm:p-8">
          <div className="flex flex-col md:flex-row items-center gap-6">
            {/* Avatar */}
            <div className="relative">
              <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-full border-2 border-primary/50 shadow-[0_0_20px_rgba(0,212,255,0.4)] flex items-center justify-center bg-background/50 overflow-hidden">
                <UserIcon className="w-12 h-12 sm:w-16 sm:h-16 text-primary/80" />
              </div>
              <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 bg-background border border-primary/50 px-4 py-1 rounded-full text-primary font-bold text-sm whitespace-nowrap shadow-[0_0_10px_rgba(0,212,255,0.5)]">
                Lv. {safeProfile.level}
              </div>
            </div>

            {/* Info & XP */}
            <div className="flex-1 text-center md:text-left space-y-4 w-full mt-4 md:mt-0">
              <div>
                <h2 className="text-3xl font-bold text-foreground tracking-wide flex items-center justify-center md:justify-start gap-3">
                  {user?.username}
                  <Crown className="w-6 h-6 text-yellow-400 drop-shadow-[0_0_8px_rgba(250,204,21,0.8)]" />
                </h2>
                <p className="text-primary font-medium text-lg mt-1 tracking-widest uppercase">
                  {currentRank}-Class Hunter
                </p>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-sm font-medium">
                  <span className="text-muted-foreground">Experience</span>
                  <span className="text-primary">{xpPercentage}%</span>
                </div>
                <div className="relative h-3 bg-background rounded-full overflow-hidden border border-border/50">
                  <div 
                    className="absolute top-0 left-0 h-full bg-gradient-to-r from-primary/50 to-primary shadow-[0_0_10px_rgba(0,212,255,0.8)] transition-all duration-1000 ease-out"
                    style={{ width: `${xpPercentage}%` }}
                  />
                </div>
                <p className="text-xs text-muted-foreground text-right">
                  {nextLevelXp - safeProfile.xp} XP remaining until Level {safeProfile.level + 1}
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid lg:grid-cols-[1fr_350px] gap-6">
        
        {/* ─── LEFT COLUMN ─── */}
        <div className="space-y-6">
          
          {/* SECTION 5 & 3: POWER LEVEL & ATTRIBUTES */}
          <Card className="border-primary/20 bg-card/50 backdrop-blur-sm overflow-hidden">
            <CardHeader className="border-b border-border/30 bg-background/30 pb-4">
              <CardTitle className="text-lg font-bold text-primary flex items-center gap-2 uppercase tracking-widest">
                <Activity className="w-5 h-5" /> Status Window
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="grid sm:grid-cols-2 gap-8 items-center">
                
                {/* Power Score */}
                <div className="text-center flex flex-col items-center justify-center p-6 rounded-xl bg-background/50 border border-primary/10 shadow-[inset_0_0_20px_rgba(0,212,255,0.05)]">
                  <span className="text-sm text-muted-foreground font-semibold tracking-widest mb-2 uppercase">Total Power Level</span>
                  <span className="text-6xl font-black text-transparent bg-clip-text bg-gradient-to-br from-primary via-blue-400 to-purple-500" style={{ filter: 'drop-shadow(0 0 15px rgba(0,212,255,0.4))' }}>
                    {powerLevel}
                  </span>
                </div>

                {/* Attributes Bars */}
                <div className="space-y-4">
                  {[
                    { label: 'Strength', key: 'STR', val: attributes.STR, color: 'bg-orange-500', icon: <Swords className="w-4 h-4 text-orange-500" /> },
                    { label: 'Agility', key: 'AGI', val: attributes.AGI, color: 'bg-green-500', icon: <Zap className="w-4 h-4 text-green-500" /> },
                    { label: 'Endurance', key: 'END', val: attributes.END, color: 'bg-blue-500', icon: <Shield className="w-4 h-4 text-blue-500" /> },
                    { label: 'Vitality', key: 'VIT', val: attributes.VIT, color: 'bg-red-500', icon: <Heart className="w-4 h-4 text-red-500" /> },
                    { label: 'Willpower', key: 'WILL', val: attributes.WILL, color: 'bg-purple-500', icon: <Brain className="w-4 h-4 text-purple-500" /> },
                  ].map(attr => (
                    <div key={attr.key} className="space-y-1.5">
                      <div className="flex justify-between items-center text-sm">
                        <span className="flex items-center gap-2 text-foreground font-medium">
                          {attr.icon} {attr.label} <span className="text-muted-foreground text-xs">({attr.key})</span>
                        </span>
                        <span className="font-bold text-foreground">{attr.val}</span>
                      </div>
                      <div className="h-1.5 bg-background rounded-full overflow-hidden">
                        <div 
                          className={`h-full ${attr.color} shadow-[0_0_8px_currentColor] opacity-80`}
                          style={{ width: `${Math.min(100, (attr.val / 200) * 100)}%` }} // Normalized to max 200 for visual scale
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* SECTION 9: WEEKLY PROGRESS */}
          <Card className="border-primary/20 bg-card/50 backdrop-blur-sm">
            <CardHeader className="border-b border-border/30 bg-background/30">
              <CardTitle className="text-lg font-bold text-primary flex items-center gap-2 uppercase tracking-widest">
                <TrendingUp className="w-5 h-5" /> Power Gained This Week
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="flex justify-between items-end mb-6">
                <div>
                  <p className="text-3xl font-bold text-foreground">+{thisWeekXp} <span className="text-lg text-primary">XP</span></p>
                  <p className="text-sm text-muted-foreground mt-1">{history.length} Workouts Logged</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-green-400">+{Math.floor(thisWeekXp / 200)} STR</p>
                  <p className="text-sm font-medium text-blue-400">+{Math.floor(history.length / 2)} END</p>
                </div>
              </div>
              <div className="h-[200px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorXp" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#00d4ff" stopOpacity={0.6}/>
                        <stop offset="95%" stopColor="#00d4ff" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="name" stroke="#52525b" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="#52525b" fontSize={12} tickLine={false} axisLine={false} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#0a0a0f', borderColor: '#00d4ff', borderRadius: '8px' }}
                      itemStyle={{ color: '#00d4ff', fontWeight: 'bold' }}
                    />
                    <Area type="monotone" dataKey="xp" stroke="#00d4ff" strokeWidth={3} fillOpacity={1} fill="url(#colorXp)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* ─── RIGHT COLUMN ─── */}
        <div className="space-y-6">
          
          {/* SECTION 6: SURVIVAL STREAK */}
          <Card className="border-orange-500/30 bg-card/50 backdrop-blur-sm relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-br from-orange-500/10 to-transparent pointer-events-none group-hover:from-orange-500/20 transition-all duration-500" />
            <CardContent className="p-6 text-center relative z-10">
              <Flame className="w-12 h-12 text-orange-500 mx-auto mb-2 drop-shadow-[0_0_15px_rgba(249,115,22,0.8)] animate-pulse" />
              <h3 className="text-lg font-bold text-orange-400 uppercase tracking-widest mb-4">Survival Streak</h3>
              
              <div className="text-5xl font-black text-foreground mb-2">
                {streak} <span className="text-2xl text-muted-foreground font-medium">Days</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Longest Streak: <span className="text-foreground font-bold">{Math.max(streak, 12)} Days</span>
              </p>
              
              <div className="mt-4 pt-4 border-t border-orange-500/20">
                <p className="text-xs text-orange-400/80 font-medium uppercase tracking-wider">Reward: Bonus XP every 7 days</p>
              </div>
            </CardContent>
          </Card>
          
          {/* QUICK STATS */}
          <Card className="border-primary/20 bg-card/50 backdrop-blur-sm">
            <CardHeader className="border-b border-border/30 bg-background/30 pb-3">
              <CardTitle className="text-sm font-bold text-primary uppercase tracking-widest">Player Details</CardTitle>
            </CardHeader>
            <CardContent className="p-4 space-y-3">
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground">Class</span>
                <span className="font-bold text-foreground capitalize">{safeProfile.target?.replace('-', ' ') || 'None'}</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground">Mana Reserves</span>
                <span className="font-bold text-primary">{safeProfile.mana} / {safeProfile.maxMana}</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground">Workouts Cleared</span>
                <span className="font-bold text-foreground">{history.length}</span>
              </div>
            </CardContent>
          </Card>

        </div>
      </div>
    </div>
  );
}
