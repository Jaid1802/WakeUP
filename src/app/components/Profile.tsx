import { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { projectId, publicAnonKey } from '../../../utils/supabase/info';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Progress } from './ui/progress';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Zap, Heart, Swords, TrendingUp, Award, LogOut, KeyRound, Mail, User as UserIcon, Flame, Clock } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Slider } from './ui/slider';
import { Separator } from './ui/separator';

import { Activity, Trophy, Calendar } from 'lucide-react';
import type { ProfileDTO, WorkoutDTO } from '../data/schema';
import { getXPRequiredForLevel, calculateStreak, getNextRankRequirements, getJobEvolution, JOB_EVOLUTION_TREE } from '../data/schema';
import { EXERCISES } from '../data/exerciseData';
import { toast } from 'sonner';

const RANK_COLORS: Record<string, string> = {
  E: 'bg-gray-500',
  D: 'bg-green-500',
  C: 'bg-cyan-500',
  B: 'bg-blue-500',
  A: 'bg-purple-500',
  S: 'bg-fuchsia-500',
  'National Level': 'bg-red-600'
};

interface ProfileProps {
  onRetakeAssessment?: () => void;
  onDataUpdate?: () => void;
}

export function Profile({ onRetakeAssessment, onDataUpdate }: ProfileProps) {
  const { accessToken, user, signOut, changePassword } = useAuth();
  const [profile, setProfile] = useState<ProfileDTO | null>(null);
  const [history, setHistory] = useState<WorkoutDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [allocating, setAllocating] = useState(false);
  const [calorieBoost, setManaBoost] = useState(0);
  const [jobDialogOpen, setJobDialogOpen] = useState(false);
  const [selectedJob, setSelectedJob] = useState('');
  const [strengthBoost, setStrengthBoost] = useState(0);

  // Change password state
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [changingPassword, setChangingPassword] = useState(false);
  const [passwordDialogOpen, setPasswordDialogOpen] = useState(false);

  const fetchProfile = async (retryCount = 0) => {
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

      const data = await profileRes.json();
      const historyData = await historyRes.json();

      if (data.error) throw new Error(data.error);

      setProfile(data);
      setHistory(Array.isArray(historyData) ? historyData : []);
    } catch (error) {
      console.error('Failed to fetch profile:', error);
      if (retryCount < 1) {
        console.log('Retrying profile fetch...');
        setTimeout(() => fetchProfile(retryCount + 1), 1000);
        return;
      }
      
      // Fallback profile to prevent loading screen lock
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
        }
      }
    } catch (_) {}

    fetchProfile();
    // Refresh every 30 seconds
    const interval = setInterval(fetchProfile, 30000);
    return () => clearInterval(interval);
  }, [accessToken]);

  const handleAllocateStats = async () => {
    if (!profile || calorieBoost + strengthBoost === 0) return;
    setAllocating(true);
    try {
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-fa0e873c/profile/stats`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`
        },
        body: JSON.stringify({ calorieBoost, strengthBoost })
      });
      const data = await response.json();
      setProfile(data);
      setManaBoost(0);
      setStrengthBoost(0);
    } catch (error) {
      console.error('Failed to allocate stats:', error);
    }
    setAllocating(false);
  };

  
  const handleJobEvolution = async (action: string, jobClass?: string) => {
    try {
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-fa0e873c/profile/job`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`
        },
        body: JSON.stringify({ action, jobClass })
      });
      const data = await response.json();
      if (data.error) {
        toast.error(data.error);
        return;
      }
      setProfile(data.profile);
      setJobDialogOpen(false);
      toast.success(data.message);
      if (data.leveledUp) toast.success("You leveled up!");
    } catch (e) {
      toast.error("Failed to awaken job class");
    }
  };


  const handleRegenMana = async () => {
    try {
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-fa0e873c/calories/regen`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`
        }
      });
      const data = await response.json();
      if (profile) {
        setProfile({ ...profile, calories: data.calories });
      }
    } catch (error) {
      console.error('Failed to regenerate calories:', error);
    }
  };

  const handleChangePassword = async () => {
    if (newPassword.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    setChangingPassword(true);
    try {
      await changePassword(newPassword);
      toast.success('Password updated successfully');
      setNewPassword('');
      setConfirmPassword('');
      setPasswordDialogOpen(false);
    } catch (error: any) {
      toast.error(error.message || 'Failed to change password');
    }
    setChangingPassword(false);
  };

  if (loading) {
    return <div className="flex items-center justify-center h-64">Loading profile...</div>;
  }

  if (!profile) {
    return <div className="flex items-center justify-center h-64">Failed to load profile</div>;
  }

  const safeProfile = {
    ...profile,
    level: profile?.level || 1,
    xp: profile?.xp || 0,
    calories: profile?.calories || 0,
    maxCalories: profile?.maxCalories || 100,
  } as ProfileDTO;

  const xpRequired = getXPRequiredForLevel(safeProfile.level);
  const xpProgress = Math.min(100, (safeProfile.xp / xpRequired) * 100) || 0;
  const manaProgress = Math.min(100, (safeProfile.calories / safeProfile.maxCalories) * 100) || 0;
  const currentRank = safeProfile.rank || 'E';
  const availablePoints = profile.statPoints - calorieBoost - strengthBoost;
  const streak = calculateStreak(history);

  const nextRankReqs = getNextRankRequirements(currentRank);
  const workoutCount = history.length;
  const currentStreak = streak;
  const prsCount = safeProfile.personalRecordsCount || 0;

  const jobInfo = safeProfile.jobClass ? getJobEvolution(safeProfile.jobClass, safeProfile.level) : null;
  const canFirstJob = !safeProfile.jobClass && safeProfile.level >= 25 && currentRank !== 'E' && currentRank !== 'D' && workoutCount >= 150;
  const canEliteJob = jobInfo && jobInfo.current === JOB_EVOLUTION_TREE[safeProfile.jobClass || '']?.base && safeProfile.level >= 60 && ['B', 'A', 'S', 'National Level'].includes(currentRank) && workoutCount >= 600;
  const canFinalJob = jobInfo && jobInfo.current === JOB_EVOLUTION_TREE[safeProfile.jobClass || '']?.elite && safeProfile.level >= 100 && ['S', 'National Level'].includes(currentRank) && workoutCount >= 2500;
  const hasJobTrial = canFirstJob || canEliteJob || canFinalJob;

  const questRate = (safeProfile.lifetimeQuestsAssigned || 0) > 0 ? (safeProfile.lifetimeQuestsCompleted || 0) / (safeProfile.lifetimeQuestsAssigned || 1) : 0;


  // Calculate BMI if height and weight exist
  const bmi = profile.height && profile.weight 
    ? (profile.weight / Math.pow(profile.height / 100, 2)).toFixed(1)
    : null;
    
  const targetLabels: Record<string, string> = {
    'lose_weight': 'Lose Weight',
    'build_muscle': 'Build Muscle',
    'maintain': 'Maintain',
  };

  const computedAchievements = [];
  if (history.length > 0) {
    computedAchievements.push({
      id: 'a1',
      title: 'First Workout',
      description: 'The journey of a thousand miles begins with a single step.',
      date: history[history.length - 1]?.timestamp?.split('T')[0] || 'Recently'
    });
    
    if (history.length >= 7) {
      computedAchievements.push({
        id: 'a2',
        title: '7 Day Streak',
        description: 'Consistency is the weapon of the strong.',
        date: history[history.length - 7]?.timestamp?.split('T')[0] || 'Recently'
      });
    }
  }

  if (safeProfile.level >= 5) {
    computedAchievements.push({
      id: 'a3',
      title: 'Iron Body',
      description: 'Reached Level 5 and survived the initial trials of the System.',
      date: 'Recently'
    });
  }

  return (
    <div className="space-y-6">
      {/* ─── PROFILE HEADER ─── */}
      <Card className="border-primary/30 bg-gradient-to-br from-card to-primary/5 relative overflow-hidden">
        {/* Holographic background effects */}
        <div className="absolute inset-0 opacity-15 pointer-events-none">
          <div className="absolute top-0 right-0 w-64 h-64 bg-primary/30 rounded-full blur-[100px] animate-pulse" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-purple-600/20 rounded-full blur-[80px] animate-pulse" style={{ animationDelay: '1s' }} />
        </div>
        <CardHeader className="relative z-10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              {/* Avatar */}
              <div className="relative">
                <div className="w-20 h-20 rounded-full border-2 border-primary/50 shadow-[0_0_20px_rgba(0,212,255,0.3)] flex items-center justify-center bg-background/50 overflow-hidden">
                  <UserIcon className="w-10 h-10 text-primary/80" />
                </div>
                <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-background border border-primary/50 px-3 py-0.5 rounded-full text-primary font-bold text-xs whitespace-nowrap shadow-[0_0_8px_rgba(0,212,255,0.4)]">
                  Lv. {safeProfile.level}
                </div>
              </div>
              <div>
                <CardTitle className="text-3xl font-bold">{safeProfile.username}</CardTitle>
                <div className="flex items-center gap-2 mt-2">
                  <Badge variant="outline" className={`${RANK_COLORS[currentRank] || 'bg-gray-500'} text-white border-none`}>
                    {currentRank === 'National Level' ? 'National Level Hunter' : `${currentRank}-Class`}
                  </Badge>
                  <Badge variant="outline" className="border-primary text-primary">
                    Level {safeProfile.level}
                  </Badge>

                  {safeProfile.jobClass && jobInfo && (
                    <Badge variant="outline" className="border-fuchsia-500 text-fuchsia-400">
                      {JOB_EVOLUTION_TREE[safeProfile.jobClass]?.icon} {jobInfo.current}
                    </Badge>
                  )}

                </div>
              </div>
            </div>
            <Award className="w-16 h-16 text-primary" />
          </div>
        </CardHeader>
        <CardContent className="space-y-6 relative z-10">
          
          
          {/* Job System */}
          {(safeProfile.jobClass || hasJobTrial) && (
            <div className="p-4 rounded-lg bg-card/40 border border-fuchsia-500/20 space-y-3">
              <h4 className="text-sm font-bold text-fuchsia-400 flex items-center justify-between tracking-widest uppercase">
                <span className="flex items-center gap-2"><Swords className="w-4 h-4" /> Class Evolution</span>
                {hasJobTrial && (
                  <Button size="sm" className="h-7 text-xs bg-fuchsia-600 hover:bg-fuchsia-500 text-white animate-pulse" onClick={() => setJobDialogOpen(true)}>
                    Take Trial
                  </Button>
                )}
              </h4>
              
              {safeProfile.jobClass && jobInfo && (
                <div className="space-y-2">
                  <div className="grid grid-cols-2 gap-4 text-xs">
                    <div>
                      <p className="text-muted-foreground mb-1">Current Job</p>
                      <p className="font-bold text-white flex items-center gap-1">
                        {JOB_EVOLUTION_TREE[safeProfile.jobClass]?.icon} {jobInfo.current}
                      </p>
                    </div>
                    {jobInfo.next && (
                      <div>
                        <p className="text-muted-foreground mb-1">Next Evolution</p>
                        <p className="font-bold text-fuchsia-300">{jobInfo.next}</p>
                      </div>
                    )}
                  </div>
                  {jobInfo.next && (
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs text-muted-foreground">
                        <span>Progress to Evolution</span>
                        <span>{jobInfo.progress}%</span>
                      </div>
                      <Progress value={jobInfo.progress} className="h-1.5 [&>div]:bg-fuchsia-500" />
                    </div>
                  )}
                </div>
              )}
            </div>
          )}


          {/* Demographics Summary */}
          {safeProfile.onboarded && (
            <div className="flex gap-4 p-4 rounded-lg bg-background/50 border border-border/50 text-sm">
              <div className="flex-1">
                <p className="text-muted-foreground text-xs mb-1">Height & Weight</p>
                <p className="font-semibold">{safeProfile.height} cm / {safeProfile.weight} kg</p>
              </div>
              <div className="flex-1 border-l border-border/50 pl-4">
                <p className="text-muted-foreground text-xs mb-1">BMI</p>
                <p className="font-semibold text-cyan-400">{bmi}</p>
              </div>
              <div className="flex-1 border-l border-border/50 pl-4">
                <p className="text-muted-foreground text-xs mb-1 flex items-center gap-1">
                  <Activity className="w-3 h-3" /> Target
                </p>
                <p className="font-semibold text-orange-400">{safeProfile.target ? targetLabels[safeProfile.target] : 'Unknown'}</p>
              </div>
            </div>
          )}

          {/* XP Progress */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-purple-400" />
                <span>Experience</span>
              </div>
              <span>{safeProfile.xp} / {xpRequired} XP</span>
            </div>
            <Progress value={xpProgress} className="h-3" />
          </div>

          
          {/* Achievements */}
          {(safeProfile.achievements && safeProfile.achievements.length > 0) && (
            <div className="space-y-3 p-4 rounded-lg bg-card/40 border border-primary/20">
              <h4 className="text-sm font-bold text-primary flex items-center gap-2 tracking-widest uppercase">
                <Award className="w-4 h-4" /> Hunter Achievements
              </h4>
              <div className="flex flex-wrap gap-2">
                {safeProfile.achievements.map((ach) => (
                  <Badge key={ach} variant="outline" className="bg-primary/10 border-primary/50 text-primary-foreground text-xs">
                    {ach}
                  </Badge>
                ))}
              </div>
            </div>
          )}


          {/* Rank Progress */}
          {nextRankReqs && (
            <div className="space-y-3 p-4 rounded-lg bg-card/40 border border-primary/20">
              <h4 className="text-sm font-bold text-primary flex items-center gap-2 tracking-widest uppercase">
                <Swords className="w-4 h-4" /> Next Rank Requirements
              </h4>
              <div className="grid grid-cols-2 gap-3 text-xs">
                {/* Level Req */}
                <div className={`flex justify-between items-center p-2 rounded ${safeProfile.level >= nextRankReqs.level ? 'bg-green-500/10 text-green-400' : 'bg-background/50'}`}>
                  <span>Level</span>
                  <span>{safeProfile.level} / {nextRankReqs.level}</span>
                </div>
                {/* Workouts Req */}
                <div className={`flex justify-between items-center p-2 rounded ${workoutCount >= nextRankReqs.workouts ? 'bg-green-500/10 text-green-400' : 'bg-background/50'}`}>
                  <span>Dungeons Cleared</span>
                  <span>{workoutCount} / {nextRankReqs.workouts}</span>
                </div>
                {/* Streak Req */}
                {nextRankReqs.streak && (
                  <div className={`flex justify-between items-center p-2 rounded ${currentStreak >= nextRankReqs.streak ? 'bg-green-500/10 text-green-400' : 'bg-background/50'}`}>
                    <span>Current Streak</span>
                    <span>{currentStreak} / {nextRankReqs.streak} days</span>
                  </div>
                )}
                {/* PRs Req */}
                {nextRankReqs.prs && (
                  <div className={`flex justify-between items-center p-2 rounded ${prsCount >= nextRankReqs.prs ? 'bg-green-500/10 text-green-400' : 'bg-background/50'}`}>
                    <span>Hunter Records</span>
                    <span>{prsCount} / {nextRankReqs.prs}</span>
                  </div>
                )}
                
                {/* Trial Req */}
                {nextRankReqs.trial && (
                  <div className={`flex justify-between items-center p-2 rounded ${(safeProfile.trialsCleared || []).includes(nextRankReqs.trial) ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}>
                    <span>Trial Requirement</span>
                    <span className="flex items-center gap-1">{(safeProfile.trialsCleared || []).includes(nextRankReqs.trial) ? 'Cleared' : 'Locked'}</span>
                  </div>
                )}
                {nextRankReqs.prs && (
                  <div className={`flex justify-between items-center p-2 rounded ${prsCount >= nextRankReqs.prs ? 'bg-green-500/10 text-green-400' : 'bg-background/50'}`}>
                    <span>Hunter Records</span>
                    <span>{prsCount} / {nextRankReqs.prs}</span>
                  </div>
                )}
              </div>
            </div>
          )}


          {/* Streak */}
          <div className="flex items-center gap-3 p-3 rounded-lg bg-orange-500/10 border border-orange-500/20">
            <Flame className="w-6 h-6 text-orange-500 drop-shadow-[0_0_8px_rgba(249,115,22,0.6)]" />
            <div>
              <p className="text-sm font-bold text-orange-400 uppercase tracking-wider">Survival Streak</p>
              <p className="text-2xl font-black text-foreground">{streak} <span className="text-sm text-muted-foreground font-medium">Days</span></p>
            </div>
          </div>

          {/* Mana */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-cyan-400" />
                <span>Mana</span>
              </div>
              <span>{safeProfile.calories} / {safeProfile.maxCalories}</span>
            </div>
            <Progress value={manaProgress} className="h-3 [&>div]:bg-cyan-500" />
            <Button size="sm" variant="outline" onClick={handleRegenMana} className="w-full">
              Rest & Regenerate (+20 Mana)
            </Button>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 gap-4">
            <Card className="bg-background/50">
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <Heart className="w-8 h-8 text-red-400" />
                  <div>
                    <p className="text-sm text-muted-foreground">Max Mana</p>
                    <p className="text-2xl font-bold">{safeProfile.maxCalories}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-background/50">
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <Swords className="w-8 h-8 text-orange-400" />
                  <div>
                    <p className="text-sm text-muted-foreground">Strength</p>
                    <p className="text-2xl font-bold">{safeProfile.strength}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Stat Points */}
          {safeProfile.statPoints > 0 && (
            <Dialog>
              <DialogTrigger asChild>
                <Button className="w-full" variant="default">
                  Allocate Stat Points ({safeProfile.statPoints} available)
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Allocate Stat Points</DialogTitle>
                </DialogHeader>
                <div className="space-y-6 py-4">
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <Label>Mana Boost (+10 Max Mana per point)</Label>
                      <span className="text-sm text-muted-foreground">{calorieBoost} points</span>
                    </div>
                    <Slider
                      value={[calorieBoost]}
                      onValueChange={([value]) => setManaBoost(Math.min(value, availablePoints + calorieBoost))}
                      max={safeProfile.statPoints}
                      step={1}
                    />
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <Label>Strength Boost (+1 Strength per point)</Label>
                      <span className="text-sm text-muted-foreground">{strengthBoost} points</span>
                    </div>
                    <Slider
                      value={[strengthBoost]}
                      onValueChange={([value]) => setStrengthBoost(Math.min(value, availablePoints + strengthBoost))}
                      max={safeProfile.statPoints}
                      step={1}
                    />
                  </div>

                  <div className="pt-4 border-t">
                    <p className="text-sm text-muted-foreground mb-2">
                      Points remaining: {availablePoints}
                    </p>
                    <Button
                      onClick={handleAllocateStats}
                      disabled={allocating || calorieBoost + strengthBoost === 0}
                      className="w-full"
                    >
                      {allocating ? 'Allocating...' : 'Confirm Allocation'}
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          )}
        </CardContent>
      </Card>

      {/* ─── RETAKE ASSESSMENT ─── */}
      <Card className="border-cyan-500/30 bg-gradient-to-br from-card to-cyan-950/10 hover:border-cyan-500/50 transition-all group cursor-pointer shadow-[0_0_15px_rgba(0,212,255,0.05)] hover:shadow-[0_0_25px_rgba(0,212,255,0.15)]"
        onClick={onRetakeAssessment}
      >
        <CardContent className="p-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center group-hover:bg-cyan-500/20 transition-colors">
              <Zap className="w-7 h-7 text-cyan-400 group-hover:animate-pulse" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-bold text-cyan-400 uppercase tracking-wider">Retake Awakening Assessment</h3>
              <p className="text-sm text-muted-foreground mt-1">Re-evaluate your stats, goals, and training focus</p>
            </div>
            <div className="text-cyan-400/60 group-hover:text-cyan-400 transition-colors">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
              </svg>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* ─── ACCOUNT SECTION ─── */}
      <Card className="border-primary/20 bg-card/50">
        <CardHeader>
          <div className="flex items-center gap-2">
            <UserIcon className="w-5 h-5 text-primary" />
            <CardTitle className="text-lg uppercase tracking-widest">Account</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-1">
          {/* Email / Account Info */}
          <div className="flex items-center justify-between p-4 rounded-lg hover:bg-background/50 transition-colors">
            <div className="flex items-center gap-3">
              <Mail className="w-5 h-5 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium">Email</p>
                <p className="text-xs text-muted-foreground">{user?.email}</p>
              </div>
            </div>
          </div>

          <Separator className="opacity-50" />

          {/* Change Password */}
          <Dialog open={passwordDialogOpen} onOpenChange={setPasswordDialogOpen}>
            <DialogTrigger asChild>
              <div className="flex items-center justify-between p-4 rounded-lg hover:bg-background/50 transition-colors cursor-pointer group">
                <div className="flex items-center gap-3">
                  <KeyRound className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
                  <div>
                    <p className="text-sm font-medium group-hover:text-primary transition-colors">Change Password</p>
                    <p className="text-xs text-muted-foreground">Update your account password</p>
                  </div>
                </div>
                <svg className="w-5 h-5 text-muted-foreground/50 group-hover:text-primary transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Change Password</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="new-password">New Password</Label>
                  <Input
                    id="new-password"
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Enter new password (min 6 characters)"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirm-password">Confirm Password</Label>
                  <Input
                    id="confirm-password"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm new password"
                  />
                </div>
                <Button
                  onClick={handleChangePassword}
                  disabled={changingPassword || !newPassword || !confirmPassword}
                  className="w-full"
                >
                  {changingPassword ? 'Updating...' : 'Update Password'}
                </Button>
              </div>
            </DialogContent>
          </Dialog>

          <Separator className="opacity-50" />

          {/* Logout */}
          <div
            className="flex items-center gap-3 p-4 rounded-lg hover:bg-red-500/10 transition-colors cursor-pointer group"
            onClick={signOut}
          >
            <LogOut className="w-5 h-5 text-red-400 group-hover:text-red-300 transition-colors" />
            <p className="text-sm font-medium text-red-400 group-hover:text-red-300 transition-colors">Log Out</p>
          </div>
        </CardContent>
      </Card>

      {/* ─── ACHIEVEMENTS SECTION ─── */}
      <Card className="border-secondary/30 bg-gradient-to-br from-card to-secondary/5">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Trophy className="w-6 h-6 text-secondary" />
            <CardTitle className="text-xl">Achievements</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          {computedAchievements.length === 0 ? (
            <div className="text-center py-6 text-muted-foreground italic text-sm">
              Complete workouts to unlock achievements.
            </div>
          ) : (
            <div className="grid gap-4">
              {computedAchievements.map((achievement) => (
                <div key={achievement.id} className="flex items-start gap-4 p-4 rounded-lg border border-border/50 bg-background/50 hover:bg-secondary/5 transition-colors">
                  <div className="w-12 h-12 rounded-full bg-secondary/20 flex items-center justify-center flex-shrink-0">
                    <Award className="w-6 h-6 text-secondary" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-foreground">{achievement.title}</h4>
                    <p className="text-sm text-muted-foreground mt-1">{achievement.description}</p>
                  </div>
                  <Badge variant="outline" className="flex items-center gap-1 text-xs text-muted-foreground whitespace-nowrap">
                    <Calendar className="w-3 h-3" />
                    {achievement.date}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* ─── WORKOUT HISTORY SECTION ─── */}
      <Card className="border-primary/20 bg-card/50">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-primary" />
            <CardTitle className="text-lg uppercase tracking-widest">Dungeon Records</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {history.length === 0 ? (
            <div className="p-6 text-center text-muted-foreground italic text-sm">
              No workouts logged yet. Start training to build your history!
            </div>
          ) : (
            <div className="divide-y divide-border/30">
              {history.slice(0, 15).map((workout, idx) => {
                const ex = EXERCISES.find(e => e.id === workout.exercise) || { name: workout.exercise.replace(/-/g, ' ') };
                const d = new Date(workout.timestamp);
                const dateStr = `${d.getMonth() + 1}/${d.getDate()}/${d.getFullYear()}`;
                const timeStr = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                return (
                  <div key={idx} className="p-4 hover:bg-card/40 transition-colors">
                    <div className="flex justify-between items-start mb-1">
                      <span className="font-bold text-sm text-foreground capitalize truncate max-w-[200px]">
                        {ex.name}
                      </span>
                      <span className="text-xs font-bold text-cyan-400 shrink-0">+{workout.xpGained} XP</span>
                    </div>
                    <div className="flex justify-between items-center text-xs text-muted-foreground">
                      <span>{workout.sets && workout.reps ? `${workout.sets} x ${workout.reps}` : `${workout.duration} min`}</span>
                      <span>{dateStr} · {timeStr}</span>
                    </div>
                  </div>
                );
              })}
              {history.length > 15 && (
                <div className="p-4 text-center text-xs text-muted-foreground">
                  Showing 15 of {history.length} workouts
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
