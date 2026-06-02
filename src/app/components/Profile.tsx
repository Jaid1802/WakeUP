import { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { projectId, publicAnonKey } from '../../../utils/supabase/info';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Progress } from './ui/progress';
import { Badge } from './ui/badge';
import { Zap, Heart, Swords, TrendingUp, Award } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Label } from './ui/label';
import { Slider } from './ui/slider';

import { Activity, Trophy, Calendar } from 'lucide-react';
import type { ProfileDTO, WorkoutDTO } from '../data/schema';
import { getXPRequiredForLevel, calculateRank } from '../data/schema';

const RANK_COLORS: Record<string, string> = {
  F: 'bg-gray-500',
  E: 'bg-lime-500',
  D: 'bg-green-500',
  C: 'bg-cyan-500',
  B: 'bg-blue-500',
  A: 'bg-purple-500',
  S: 'bg-fuchsia-500',
  SS: 'bg-amber-500'
};

export function Profile() {
  const { accessToken, user } = useAuth();
  const [profile, setProfile] = useState<ProfileDTO | null>(null);
  const [history, setHistory] = useState<WorkoutDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [allocating, setAllocating] = useState(false);
  const [manaBoost, setManaBoost] = useState(0);
  const [strengthBoost, setStrengthBoost] = useState(0);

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
    fetchProfile();
    // Refresh every 30 seconds
    const interval = setInterval(fetchProfile, 30000);
    return () => clearInterval(interval);
  }, [accessToken]);

  const handleAllocateStats = async () => {
    if (!profile || manaBoost + strengthBoost === 0) return;
    setAllocating(true);
    try {
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-fa0e873c/profile/stats`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`
        },
        body: JSON.stringify({ manaBoost, strengthBoost })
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

  const handleRegenMana = async () => {
    try {
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-fa0e873c/mana/regen`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`
        }
      });
      const data = await response.json();
      if (profile) {
        setProfile({ ...profile, mana: data.mana });
      }
    } catch (error) {
      console.error('Failed to regenerate mana:', error);
    }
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
    mana: profile?.mana || 0,
    maxMana: profile?.maxMana || 100,
  } as ProfileDTO;

  const xpRequired = getXPRequiredForLevel(safeProfile.level);
  const xpProgress = Math.min(100, (safeProfile.xp / xpRequired) * 100) || 0;
  const manaProgress = Math.min(100, (safeProfile.mana / safeProfile.maxMana) * 100) || 0;
  const currentRank = calculateRank(safeProfile.level);
  const availablePoints = profile.statPoints - manaBoost - strengthBoost;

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
      <Card className="border-primary/30 bg-gradient-to-br from-card to-primary/5">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-3xl font-bold">{safeProfile.username}</CardTitle>
              <div className="flex items-center gap-2 mt-2">
                <Badge variant="outline" className={`${RANK_COLORS[currentRank] || 'bg-gray-500'} text-white border-none`}>
                  {currentRank}-Class
                </Badge>
                <Badge variant="outline" className="border-primary text-primary">
                  Level {safeProfile.level}
                </Badge>
              </div>
            </div>
            <Award className="w-16 h-16 text-primary" />
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          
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

          {/* Mana */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-cyan-400" />
                <span>Mana</span>
              </div>
              <span>{safeProfile.mana} / {safeProfile.maxMana}</span>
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
                    <p className="text-2xl font-bold">{safeProfile.maxMana}</p>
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
                      <span className="text-sm text-muted-foreground">{manaBoost} points</span>
                    </div>
                    <Slider
                      value={[manaBoost]}
                      onValueChange={([value]) => setManaBoost(Math.min(value, availablePoints + manaBoost))}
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
                      disabled={allocating || manaBoost + strengthBoost === 0}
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
    </div>
  );
}
