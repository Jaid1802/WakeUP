import { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { projectId } from '../../../utils/supabase/info';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { Activity, Flame, TrendingUp, Target, Dumbbell, Shield, Swords, Zap, Heart, Brain, Crown, User as UserIcon } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import type { ProfileDTO, WorkoutDTO } from '../data/schema';
import { getXPRequiredForLevel, computeAttributes, calculatePowerLevel, calculateStreak } from '../data/schema';
import { EXERCISES, CATEGORY_INFO } from '../data/exerciseData';
import { Bot } from 'lucide-react';

interface OverviewDashboardProps {
  refreshKey: number;
}

export function OverviewDashboard({ refreshKey }: OverviewDashboardProps) {
  const { accessToken, user } = useAuth();
  const [profile, setProfile] = useState<ProfileDTO | null>(null);
  const [history, setHistory] = useState<WorkoutDTO[]>([]);
  const [loading, setLoading] = useState(true);
  // Show quest popup max 3 times per day, tracked via localStorage
  const [showWelcome, setShowWelcome] = useState(() => {
    try {
      const today = new Date().toISOString().split('T')[0];
      const raw = localStorage.getItem('wakeup_quest_popup');
      if (raw) {
        const data = JSON.parse(raw);
        if (data.date === today && data.count >= 3) return false;
      }
      return true;
    } catch { return true; }
  });
  const [showMiniReminder, setShowMiniReminder] = useState(false);

  // Track popup display count
  useEffect(() => {
    if (showWelcome) {
      try {
        const today = new Date().toISOString().split('T')[0];
        const raw = localStorage.getItem('wakeup_quest_popup');
        let data = raw ? JSON.parse(raw) : { date: today, count: 0 };
        if (data.date !== today) data = { date: today, count: 0 };
        data.count += 1;
        localStorage.setItem('wakeup_quest_popup', JSON.stringify(data));
      } catch {}
    } else {
      setShowMiniReminder(true);
    }
  }, [showWelcome]);

  const fetchData = async (retryCount = 0) => {
    const t0 = performance.now();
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
      const t1 = performance.now();
      console.log(`[PERF] Overview fetch: ${Math.round(t1 - t0)}ms`);

      if (profileData.error) throw new Error(profileData.error);

      setProfile(profileData);
      setHistory(Array.isArray(historyData) ? historyData : []);

      // Cache for instant render on next visit
      try {
        localStorage.setItem('wakeup_profile_cache', JSON.stringify(profileData));
        localStorage.setItem('wakeup_history_cache', JSON.stringify(Array.isArray(historyData) ? historyData : []));
        localStorage.setItem('wakeup_cache_ts', Date.now().toString());
      } catch (_) { /* localStorage full or unavailable */ }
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
        calories: 100,
        maxCalories: 100,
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
      setLoading(false);
    }
  };

  useEffect(() => {
    // Try loading from cache for instant render
    try {
      const cachedProfile = localStorage.getItem('wakeup_profile_cache');
      const cachedHistory = localStorage.getItem('wakeup_history_cache');
      const cacheTs = localStorage.getItem('wakeup_cache_ts');
      if (cachedProfile && cacheTs) {
        const age = Date.now() - parseInt(cacheTs);
        if (age < 5 * 60 * 1000) { // Cache valid for 5 minutes
          setProfile(JSON.parse(cachedProfile));
          setHistory(cachedHistory ? JSON.parse(cachedHistory) : []);
          setLoading(false);
          console.log(`[PERF] Loaded from cache (${Math.round(age / 1000)}s old)`);
        }
      }
    } catch (_) { /* cache read failed */ }
    
    // Always fetch fresh data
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
  const currentRank = safeProfile.rank || 'E';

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

  const todayStr = new Date().toISOString().split('T')[0];
  let todayXp = 0;
  let caloriesBurned = 0;
  
  history.forEach(workout => {
    if (workout.timestamp.startsWith(todayStr)) {
      todayXp += workout.xpGained;
      caloriesBurned += workout.calorieCost || 0;
    }
  });

  // CATEGORY STATS
  const categoryStats: Record<string, { count: number, xp: number, calories: number }> = {};
  
  history.forEach(workout => {
    let ex = EXERCISES.find(e => e.id === workout.exercise);
    // Legacy fallback map
    if (!ex) {
      const legacyMap: Record<string, string> = {
        'pushups': 'bw_pushups', 'diamond-pushups': 'bw_pushups', 'wide-pushups': 'bw_pushups',
        'squats': 'bw_squats', 'barbell-squat': 'st_squat', 'front-squat': 'st_squat',
        'running': 'ca_running', 'jumping-jacks': 'bw_jumping_jacks', 'dips': 'bw_dips',
        'plank': 'bw_plank', 'burpees': 'bw_burpees', 'deadlift': 'st_deadlift',
        'pullups': 'bw_pullups', 'bench-press': 'st_bench_press', 'barbell-bench-press': 'st_bench_press'
      };
      const mappedId = legacyMap[workout.exercise] || 'ca_walking';
      ex = EXERCISES.find(e => e.id === mappedId);
    }

    const cat = ex?.category || 'bodyweight';
    if (!categoryStats[cat]) {
      categoryStats[cat] = { count: 0, xp: 0, calories: 0 };
    }
    categoryStats[cat].count += 1;
    categoryStats[cat].xp += workout.xpGained;
    categoryStats[cat].calories += (workout.calorieCost || 0);
  });

  const categoriesArray = Object.entries(categoryStats).map(([cat, stats]) => ({
    key: cat,
    name: CATEGORY_INFO[cat as keyof typeof CATEGORY_INFO]?.label || cat,
    color: CATEGORY_INFO[cat as keyof typeof CATEGORY_INFO]?.color || '#888',
    count: stats.count,
    xp: stats.xp,
    calories: stats.calories
  })).sort((a, b) => b.count - a.count);

  const mostUsedCategory = categoriesArray.length > 0 ? categoriesArray[0] : null;

  return (
    <div className="space-y-6 font-sans">

      {/* ─── Daily Quest Reminder Popup (max 3x per day) ─── */}
      {showWelcome && (
        <div
          style={{
            position: 'fixed', inset: 0, zIndex: 99999,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: 'rgba(0,0,0,0.6)',
            backdropFilter: 'blur(4px)',
          }}
          onClick={() => setShowWelcome(false)}
        >
          <style>{`
            @keyframes questPanelIn {
              0%  { opacity: 0; transform: scale(0.88) translateY(30px); }
              70% { opacity: 1; transform: scale(1.02) translateY(-4px); }
              100%{ opacity: 1; transform: scale(1) translateY(0); }
            }
            @keyframes cornerGlow {
              0%,100% { opacity: 0.6; } 50% { opacity: 1; }
            }
          `}</style>
          <div
            onClick={e => e.stopPropagation()}
            style={{
              animation: 'questPanelIn 0.5s cubic-bezier(0.34,1.2,0.64,1) forwards',
              width: 'min(480px, 92vw)',
              background: 'linear-gradient(180deg, #0a1628 0%, #0d1f42 40%, #0a1832 100%)',
              border: '2px solid rgba(0,200,220,0.6)',
              borderRadius: '8px',
              boxShadow: '0 0 0 1px rgba(0,200,220,0.15), 0 0 60px rgba(0,200,220,0.2), 0 20px 60px rgba(0,0,0,0.7)',
              position: 'relative', overflow: 'hidden',
            }}
          >
            {['top-0 left-0','top-0 right-0','bottom-0 left-0','bottom-0 right-0'].map((pos,i)=>(
              <div key={i} style={{position:'absolute',top:pos.includes('top')?0:'auto',bottom:pos.includes('bottom')?0:'auto',left:pos.includes('left')?0:'auto',right:pos.includes('right')?0:'auto',width:52,height:52,animation:'cornerGlow 2s ease-in-out infinite',animationDelay:`${i*.3}s`,pointerEvents:'none'}}>
                <svg viewBox="0 0 52 52" style={{width:'100%',height:'100%',transform:`rotate(${i*90}deg)`}}>
                  <path d="M2 2 L20 2 L20 6 L6 6 L6 20 L2 20 Z" fill="none" stroke="rgba(0,210,230,0.9)" strokeWidth="1.5"/>
                  <path d="M8 8 L16 8 L16 10 L10 10 L10 16 L8 16 Z" fill="rgba(0,210,230,0.3)" stroke="rgba(0,210,230,0.6)" strokeWidth="0.8"/>
                  <circle cx="4" cy="4" r="2" fill="rgba(0,210,230,0.8)"/>
                </svg>
              </div>
            ))}
            <div style={{display:'flex',justifyContent:'flex-end',padding:'10px 18px 0',position:'relative',zIndex:10}}>
              <span onClick={()=>setShowWelcome(false)} style={{color:'rgba(200,220,240,0.9)',fontSize:20,cursor:'pointer',fontFamily:'monospace',fontWeight:'bold',padding:'4px 8px',borderRadius:4,background:'rgba(255,255,255,0.05)',border:'1px solid rgba(255,255,255,0.1)'}}>✕</span>
            </div>
            <div style={{textAlign:'center',padding:'10px 32px 18px'}}>
              <div style={{display:'flex',alignItems:'center',justifyContent:'center',gap:10,marginBottom:8}}>
                <div style={{width:26,height:26,borderRadius:'50%',background:'rgba(255,60,60,0.15)',border:'2px solid rgba(255,80,80,0.8)',display:'flex',alignItems:'center',justifyContent:'center',boxShadow:'0 0 10px rgba(255,60,60,0.4)'}}>
                  <span style={{fontSize:14,fontWeight:900,color:'#ff5050',lineHeight:1}}>!</span>
                </div>
                <h2 style={{fontSize:22,fontWeight:900,letterSpacing:'0.15em',color:'white',textTransform:'uppercase',margin:0,textShadow:'0 0 20px rgba(0,200,220,0.4)',fontFamily:'monospace'}}>QUEST INFO</h2>
              </div>
              <div style={{height:1,background:'linear-gradient(90deg, transparent, rgba(0,200,220,0.6), transparent)',margin:'0 -8px 18px'}}/>
              <p style={{fontSize:13,fontWeight:700,letterSpacing:'0.08em',color:'rgba(200,220,240,0.9)',textTransform:'uppercase',lineHeight:1.5,margin:'0 0 22px',fontFamily:'monospace'}}>DAILY QUEST – TRAIN TO BECOME<br/>A FORMIDABLE HUNTER</p>
              <p style={{fontSize:16,fontWeight:800,letterSpacing:'0.2em',color:'#22c55e',textTransform:'uppercase',margin:'0 0 18px',textShadow:'0 0 12px rgba(34,197,94,0.5)',fontFamily:'monospace'}}>GOALS</p>
              <div style={{display:'flex',flexDirection:'column',gap:12,marginBottom:24}}>
                {[{name:'STRENGTH WORKOUT',bracket:'[0/1]',reward:'+300 XP'},{name:'PUSH-UP SETS',bracket:'[0/3 sets]',reward:'+350 XP'},{name:'RUN',bracket:'[0/2KM]',reward:'+250 XP'}].map((q,i)=>(
                  <div key={i} style={{display:'flex',alignItems:'center',justifyContent:'space-between',padding:'0 8px'}}>
                    <span style={{fontSize:15,fontWeight:700,color:'rgba(200,225,255,0.9)',letterSpacing:'0.08em',fontFamily:'monospace'}}>-{q.name}</span>
                    <div style={{display:'flex',gap:12,alignItems:'center'}}>
                      <span style={{fontSize:15,fontWeight:700,color:'rgba(200,225,255,0.7)',fontFamily:'monospace'}}>{q.bracket}</span>
                      <span style={{fontSize:12,fontWeight:700,fontFamily:'monospace',color:'#4ade80'}}>{q.reward}</span>
                    </div>
                  </div>
                ))}
              </div>
              <div style={{height:1,background:'linear-gradient(90deg, transparent, rgba(0,200,220,0.4), transparent)',margin:'0 -8px 20px'}}/>
              <p style={{fontSize:14,fontWeight:700,letterSpacing:'0.05em',color:'rgba(200,220,240,0.85)',lineHeight:1.6,margin:'0 0 4px',fontFamily:'monospace',textTransform:'uppercase'}}>
                <span style={{color:'#ef4444',fontWeight:900}}>CAUTION!</span> – CLEAR ALL QUESTS FOR<br/>
                <span style={{color:'#a855f7',fontWeight:900}}>+1000 BONUS XP</span> + STREAK PROGRESS
              </p>
              <div style={{marginTop:22,marginBottom:10,display:'flex',justifyContent:'center'}}>
                <svg width="44" height="44" viewBox="0 0 44 44" fill="none" style={{opacity:.7}}>
                  <circle cx="22" cy="24" r="15" stroke="rgba(200,225,255,0.8)" strokeWidth="2"/>
                  <path d="M22 24 L22 16" stroke="rgba(200,225,255,0.9)" strokeWidth="2.5" strokeLinecap="round"/>
                  <path d="M22 24 L27 28" stroke="rgba(200,225,255,0.9)" strokeWidth="2.5" strokeLinecap="round"/>
                  <path d="M15 6 L18 9" stroke="rgba(200,225,255,0.8)" strokeWidth="2" strokeLinecap="round"/>
                  <path d="M29 6 L26 9" stroke="rgba(200,225,255,0.8)" strokeWidth="2" strokeLinecap="round"/>
                  <circle cx="22" cy="24" r="2" fill="rgba(200,225,255,0.9)"/>
                </svg>
              </div>
              <p style={{fontSize:10,color:'rgba(100,130,160,0.6)',margin:0,fontFamily:'monospace',letterSpacing:'0.1em'}}>CLICK ✕ TO CLOSE</p>
            </div>
          </div>
        </div>
      )}

      {/* ─── Mini Quest Reminder Icon (top-right corner) ─── */}
      {!showWelcome && showMiniReminder && (
        <>
          <style>{`
            @keyframes reminderPulse {
              0%,100% { box-shadow: 0 0 0 0 rgba(0,212,255,0.4); }
              50% { box-shadow: 0 0 0 8px rgba(0,212,255,0); }
            }
            @keyframes reminderFloat {
              0%,100% { transform: translateY(0); }
              50% { transform: translateY(-3px); }
            }
          `}</style>
          <button
            onClick={() => setShowWelcome(true)}
            style={{
              position: 'fixed', top: 16, right: 16, zIndex: 9999,
              width: 44, height: 44, borderRadius: '50%',
              background: 'linear-gradient(135deg, rgba(10,20,42,0.95), rgba(15,30,60,0.95))',
              border: '1.5px solid rgba(0,212,255,0.4)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer',
              backdropFilter: 'blur(8px)',
              animation: 'reminderPulse 2.5s ease-in-out infinite, reminderFloat 3s ease-in-out infinite',
              boxShadow: '0 0 20px rgba(0,212,255,0.15), 0 4px 12px rgba(0,0,0,0.4)',
            }}
            title="View Daily Quests"
          >
            <span style={{ fontSize: 18 }}>⚔️</span>
            {/* Red dot badge */}
            <div style={{
              position: 'absolute', top: -2, right: -2,
              width: 12, height: 12, borderRadius: '50%',
              background: '#ef4444',
              border: '2px solid rgba(10,20,42,0.95)',
              boxShadow: '0 0 6px rgba(239,68,68,0.6)',
            }} />
          </button>
        </>
      )}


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

          {/* SECTION: WORKOUTS BY CATEGORY */}
          <Card className="border-primary/20 bg-card/50 backdrop-blur-sm">
            <CardHeader className="border-b border-border/30 bg-background/30 pb-4">
              <CardTitle className="text-lg font-bold text-primary flex items-center gap-2 uppercase tracking-widest">
                <Dumbbell className="w-5 h-5" /> Category Distribution
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              {categoriesArray.length === 0 ? (
                <div className="text-center py-6 text-muted-foreground">
                  <Dumbbell className="w-8 h-8 mx-auto mb-2 opacity-30" />
                  <p className="text-sm">Log some workouts to see your analytics!</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {categoriesArray.map(cat => (
                    <div key={cat.key} className="space-y-1.5">
                      <div className="flex justify-between items-center text-sm">
                        <span className="flex items-center gap-2 text-foreground font-medium">
                          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: cat.color }}></span>
                          {cat.name}
                        </span>
                        <div className="text-right">
                          <span className="font-bold text-foreground">{cat.count}</span>
                          <span className="text-xs text-muted-foreground ml-1">workouts</span>
                        </div>
                      </div>
                      <div className="flex justify-between items-center text-xs text-muted-foreground mb-1">
                        <span>{cat.calories} kcal burned</span>
                        <span>+{cat.xp} XP</span>
                      </div>
                      <div className="h-1.5 bg-background rounded-full overflow-hidden">
                        <div 
                          className="h-full shadow-[0_0_8px_currentColor] opacity-80"
                          style={{ width: `${Math.min(100, (cat.count / categoriesArray[0].count) * 100)}%`, backgroundColor: cat.color }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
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
                <span className="text-muted-foreground">Hunter Rank</span>
                <span className="font-bold text-foreground capitalize">{safeProfile.target?.replace('-', ' ') || 'None'}</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground">Mana Reserves</span>
                <span className="font-bold text-primary">{safeProfile.calories} / {safeProfile.maxCalories}</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground">Today's XP Earned</span>
                <span className="font-bold text-cyan-400">+{todayXp} XP</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground">Mana Used Today</span>
                <span className="font-bold text-orange-400">{caloriesBurned} kcal</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground">Total Workouts Cleared</span>
                <span className="font-bold text-foreground">{history.length}</span>
              </div>
            </CardContent>
          </Card>

          {/* MOST USED CATEGORY WIDGET */}
          {mostUsedCategory && (
            <Card className="border-primary/20 bg-card/50 backdrop-blur-sm relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-10" style={{ color: mostUsedCategory.color }}>
                <Target className="w-24 h-24" />
              </div>
              <CardContent className="p-6 relative z-10">
                <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-widest mb-1">Most Used Category</h3>
                <div className="text-2xl font-black mb-2" style={{ color: mostUsedCategory.color }}>
                  {mostUsedCategory.name}
                </div>
                <div className="flex gap-4 text-sm font-medium">
                  <div>
                    <span className="text-foreground">{mostUsedCategory.count}</span>
                    <span className="text-muted-foreground ml-1">Sessions</span>
                  </div>
                  <div>
                    <span className="text-foreground">+{mostUsedCategory.xp}</span>
                    <span className="text-muted-foreground ml-1">XP</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* RECENT WORKOUTS HISTORY */}
          <Card className="border-primary/20 bg-card/50 backdrop-blur-sm">
            <CardHeader className="border-b border-border/30 bg-background/30 pb-3">
              <CardTitle className="text-sm font-bold text-primary uppercase tracking-widest">Recent Activity</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {history.length === 0 ? (
                <div className="p-4 text-center text-sm text-muted-foreground">No recent activity</div>
              ) : (
                <div className="divide-y divide-border/30">
                  {history.slice(0, 5).map((workout, idx) => {
                    const ex = EXERCISES.find(e => e.id === workout.exercise) || { name: workout.exercise.replace(/-/g, ' ') };
                    const d = new Date(workout.timestamp);
                    return (
                      <div key={idx} className="p-4 hover:bg-card/40 transition-colors">
                        <div className="flex justify-between items-start mb-1">
                          <span className="font-bold text-sm text-foreground capitalize truncate max-w-[180px]">
                            {ex.name}
                          </span>
                          <span className="text-xs font-bold text-cyan-400 shrink-0">+{workout.xpGained} XP</span>
                        </div>
                        <div className="flex justify-between items-center text-xs text-muted-foreground">
                          <span>{workout.sets && workout.reps ? `${workout.sets} x ${workout.reps}` : `${workout.duration} min`}</span>
                          <span>{d.getMonth()+1}/{d.getDate()}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>

        </div>
      </div>
    </div>
  );
}
