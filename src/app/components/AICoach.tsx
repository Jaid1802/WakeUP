import { useEffect, useState, useMemo, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { projectId } from '../../../utils/supabase/info';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import {
  Bot, Sparkles, Dumbbell, Play, RefreshCw, ChevronRight,
  Target, Flame, Shield, Zap, Clock, TrendingUp, Filter,
  MessageSquare, Send, Terminal
} from 'lucide-react';
import {
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  Radar, ResponsiveContainer, Tooltip
} from 'recharts';
import {
  EXERCISES, MUSCLE_GROUP_INFO,
  type Exercise, type MuscleGroup, type Equipment, type Difficulty,
} from '../data/exerciseData';
import type { UserProfile } from './Profile';

// ─── Types ───────────────────────────────────────────────────────
interface WorkoutHistoryItem {
  exercise: string;
  reps: number;
  sets: number;
  duration: number;
  xpGained: number;
  timestamp: string;
}

interface RecommendedExercise {
  exercise: Exercise;
  suggestedReps: number;
  suggestedSets: number;
  suggestedDuration: number;
  reason: string;
}

interface CoachPlan {
  greeting: string;
  planName: string;
  focus: string;
  exercises: RecommendedExercise[];
  totalXP: number;
  estimatedMinutes: number;
  coachTip: string;
}

// ─── Coach Messages ──────────────────────────────────────────────
const GREETINGS_BY_LEVEL: Record<string, string[]> = {
  beginner: [
    "Welcome to WakeUP! Let's build your foundation today. 🏋️",
    "Every master started at Level 1. Let's get moving! 💪",
    "I've analyzed your stats — here's your training mission.",
  ],
  intermediate: [
    "You're making solid progress. Time to push harder! ⚡",
    "Your recent gains are impressive. Let's keep the momentum! 🔥",
    "I see potential in you. Today's plan will unlock it.",
  ],
  advanced: [
    "A true master in the making! Today's session will be intense. 💀",
    "Your power level is rising fast. Let's break your limits! ⚔️",
    "Elite training for an elite athlete. No mercy today.",
  ],
};

const COACH_TIPS = [
  "💧 Stay hydrated! Drink water between every set.",
  "🎯 Track every workout. Logging workouts earns you XP to level up!",
  "⚔️ Complete daily quests to earn bonus mana and XP.",
  "🛡️ Keep your muscle balance even to avoid injuries. Check the radar chart!",
  "⭐ Higher difficulty exercises award more XP. Challenge yourself!",
  "😴 Muscles grow during rest. Aim for 7-8 hours of sleep tonight.",
  "🍎 Protein within 30 minutes post-workout maximizes muscle synthesis.",
  "🔄 Switch up your routine every 4-6 weeks to keep progressing.",
  "📈 Progressive overload is key — increase reps, sets, or weight each week.",
  "🔥 Keep your streak alive by logging at least one workout every day.",
];

const PLAN_NAMES: Record<string, string[]> = {
  'weight-loss': ['Fat Burner Protocol', 'Lean Machine Circuit', 'Shred Session'],
  'muscle-gain': ['Mass Builder Plan', 'Hypertrophy Protocol', 'Gain Train Express'],
  'endurance': ['Endurance Forge', 'Stamina Surge', 'Iron Will Protocol'],
  'general': ['Balanced Warrior', 'Full System Check', 'WakeUP Daily Grind'],
};

// ─── Recommendation Engine ───────────────────────────────────────
function getDifficultyForLevel(level: number): Difficulty[] {
  if (level <= 5) return ['beginner'];
  if (level <= 15) return ['beginner', 'intermediate'];
  if (level <= 30) return ['intermediate'];
  if (level <= 50) return ['intermediate', 'advanced'];
  return ['advanced'];
}

function getLevelTier(level: number): 'beginner' | 'intermediate' | 'advanced' {
  if (level <= 10) return 'beginner';
  if (level <= 40) return 'intermediate';
  return 'advanced';
}

function getRecentlyWorkedMuscles(history: WorkoutHistoryItem[]): Map<string, number> {
  const muscleCount = new Map<string, number>();
  const last7Days = history.filter(w => {
    const d = new Date(w.timestamp);
    const now = new Date();
    return (now.getTime() - d.getTime()) < 7 * 24 * 60 * 60 * 1000;
  });

  last7Days.forEach(w => {
    const ex = EXERCISES.find(e => e.id === w.exercise);
    if (ex) {
      ex.primaryMuscles.forEach(m => {
        muscleCount.set(m, (muscleCount.get(m) || 0) + 2);
      });
      ex.secondaryMuscles.forEach(m => {
        muscleCount.set(m, (muscleCount.get(m) || 0) + 1);
      });
    }
  });

  return muscleCount;
}

function getMuscleBalanceData(history: WorkoutHistoryItem[]): { muscle: string; value: number; fullMark: number }[] {
  const muscleCount = getRecentlyWorkedMuscles(history);
  const mainMuscles: MuscleGroup[] = ['chest', 'back', 'shoulders', 'biceps', 'triceps', 'quadriceps', 'hamstrings', 'core'];

  const maxVal = Math.max(...Array.from(muscleCount.values()), 1);

  return mainMuscles.map(m => ({
    muscle: MUSCLE_GROUP_INFO[m].label,
    value: Math.round(((muscleCount.get(m) || 0) / maxVal) * 100),
    fullMark: 100,
  }));
}

function generateFallbackCoachPlan(
  profile: UserProfile,
  history: WorkoutHistoryItem[],
  equipmentFilter: Equipment[],
): CoachPlan {
  const tier = getLevelTier(profile.level);
  const difficulties = getDifficultyForLevel(profile.level);
  const recentMuscles = getRecentlyWorkedMuscles(history);
  const target = profile.target || 'general';

  // Determine which muscle groups are under-worked
  const allMuscles: MuscleGroup[] = ['chest', 'back', 'shoulders', 'biceps', 'triceps', 'quadriceps', 'hamstrings', 'glutes', 'core', 'calves'];
  const sortedByActivity = allMuscles.sort((a, b) =>
    (recentMuscles.get(a) || 0) - (recentMuscles.get(b) || 0)
  );

  // Prioritize under-worked muscles (first 4-5)
  const priorityMuscles = sortedByActivity.slice(0, 5);

  // Filter exercises by difficulty and equipment
  let candidates = EXERCISES.filter(ex =>
    difficulties.includes(ex.difficulty)
  );

  if (equipmentFilter.length > 0) {
    candidates = candidates.filter(ex =>
      equipmentFilter.includes(ex.equipment)
    );
  }

  // Target-specific adjustments
  let targetExercises: Exercise[] = [];

  if (target === 'weight-loss') {
    // Prefer cardio and full-body compound movements
    const cardioAndCompound = candidates.filter(ex =>
      ex.category === 'cardio' || ex.category === 'plyometric' ||
      ex.primaryMuscles.includes('full-body') ||
      ex.primaryMuscles.length >= 2
    );
    targetExercises = cardioAndCompound.slice(0, 2);
  } else if (target === 'muscle-gain') {
    // Prefer high-XP compound lifts
    const compounds = [...candidates].sort((a, b) => b.baseXP - a.baseXP);
    targetExercises = compounds.slice(0, 2);
  } else if (target === 'endurance') {
    // Prefer bodyweight and cardio
    const endurance = candidates.filter(ex =>
      ex.equipment === 'bodyweight' || ex.category === 'cardio'
    );
    targetExercises = endurance.slice(0, 2);
  }

  // Fill remaining slots with under-worked muscle exercises
  const selectedIds = new Set(targetExercises.map(e => e.id));
  const muscleExercises: Exercise[] = [];

  for (const muscle of priorityMuscles) {
    if (selectedIds.size + muscleExercises.length >= 6) break;
    const match = candidates.find(ex =>
      !selectedIds.has(ex.id) &&
      !muscleExercises.includes(ex) &&
      ex.primaryMuscles.includes(muscle)
    );
    if (match) {
      muscleExercises.push(match);
    }
  }

  const allSelected = [...targetExercises, ...muscleExercises].slice(0, 6);

  // If we still have fewer than 4, fill with random candidates
  if (allSelected.length < 4) {
    const remaining = candidates.filter(ex =>
      !allSelected.find(s => s.id === ex.id)
    );
    const shuffled = remaining.sort(() => Math.random() - 0.5);
    while (allSelected.length < 4 && shuffled.length > 0) {
      allSelected.push(shuffled.pop()!);
    }
  }

  // Generate suggested reps/sets based on level and target
  const recommended: RecommendedExercise[] = allSelected.map(exercise => {
    let suggestedReps: number;
    let suggestedSets: number;
    let suggestedDuration: number;
    let reason: string;

    const isCardio = exercise.category === 'cardio' || exercise.category === 'plyometric';

    if (target === 'weight-loss') {
      suggestedReps = isCardio ? 1 : Math.min(15 + profile.level, 30);
      suggestedSets = isCardio ? 1 : 4;
      suggestedDuration = isCardio ? Math.min(15 + profile.level, 45) : 8;
      reason = 'High-rep fat burn';
    } else if (target === 'muscle-gain') {
      suggestedReps = isCardio ? 1 : Math.min(8 + Math.floor(profile.level / 5), 15);
      suggestedSets = isCardio ? 1 : Math.min(3 + Math.floor(profile.level / 10), 5);
      suggestedDuration = isCardio ? 10 : 10;
      reason = 'Hypertrophy range';
    } else if (target === 'endurance') {
      suggestedReps = isCardio ? 1 : Math.min(20 + profile.level, 40);
      suggestedSets = isCardio ? 1 : 3;
      suggestedDuration = isCardio ? Math.min(20 + profile.level, 60) : 12;
      reason = 'Endurance builder';
    } else {
      suggestedReps = isCardio ? 1 : Math.min(10 + Math.floor(profile.level / 3), 25);
      suggestedSets = isCardio ? 1 : Math.min(3 + Math.floor(profile.level / 15), 5);
      suggestedDuration = isCardio ? 15 : 10;
      reason = 'Balanced training';
    }

    // Add muscle-balance reasoning
    const primaryMuscle = exercise.primaryMuscles[0];
    const muscleActivity = recentMuscles.get(primaryMuscle) || 0;
    if (muscleActivity === 0) {
      reason += ' • Under-trained muscle';
    } else if (muscleActivity <= 2) {
      reason += ' • Needs attention';
    }

    return { exercise, suggestedReps, suggestedSets, suggestedDuration, reason };
  });

  // Calculate totals
  const totalXP = recommended.reduce((sum, r) => {
    const baseXP = r.exercise.baseXP;
    return sum + Math.floor(baseXP * r.suggestedReps * r.suggestedSets * (r.suggestedDuration / 60));
  }, 0);

  const estimatedMinutes = recommended.reduce((sum, r) => sum + r.suggestedDuration, 0);

  // Pick messages
  const greetings = GREETINGS_BY_LEVEL[tier];
  const greeting = greetings[Math.floor(Math.random() * greetings.length)];
  const coachTip = COACH_TIPS[Math.floor(Math.random() * COACH_TIPS.length)];
  const planNames = PLAN_NAMES[target] || PLAN_NAMES['general'];
  const planName = planNames[Math.floor(Math.random() * planNames.length)];

  const focusMap: Record<string, string> = {
    'weight-loss': '🔥 Fat Burn & Conditioning',
    'muscle-gain': '💪 Strength & Hypertrophy',
    'endurance': '🏃 Stamina & Endurance',
    'general': '⚖️ Balanced Training',
  };

  return {
    greeting,
    planName,
    focus: focusMap[target] || focusMap['general'],
    exercises: recommended,
    totalXP,
    estimatedMinutes,
    coachTip,
  };
}

async function generateCoachPlanWithGemini(
  profile: UserProfile,
  history: WorkoutHistoryItem[],
  equipmentFilter: Equipment[],
  accessToken: string
): Promise<CoachPlan> {
  const availableExercises = EXERCISES.map(e => ({
    id: e.id,
    name: e.name,
    difficulty: e.difficulty,
    equipment: e.equipment,
    primaryMuscles: e.primaryMuscles,
    baseXP: e.baseXP,
    category: e.category
  }));

  const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-fa0e873c/gemini/plan`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${accessToken}`
    },
    body: JSON.stringify({
      profile,
      history,
      equipmentFilter,
      availableExercises
    })
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || `Failed to fetch plan from edge function (HTTP ${response.status})`);
  }

  const parsed = await response.json();
  
  if (parsed.error) {
    throw new Error(parsed.error);
  }
  
  // Map back to our full CoachPlan structure
  const exercises: RecommendedExercise[] = [];
  let totalXP = 0;
  let estimatedMinutes = 0;

  for (const rec of (parsed.exercises || [])) {
    const ex = EXERCISES.find(e => e.id === rec.exerciseId);
    if (ex) {
      exercises.push({
        exercise: ex,
        suggestedReps: rec.suggestedReps,
        suggestedSets: rec.suggestedSets,
        suggestedDuration: rec.suggestedDuration,
        reason: rec.reason
      });
      totalXP += Math.floor(ex.baseXP * rec.suggestedReps * rec.suggestedSets * ((rec.suggestedDuration || 10) / 60));
      estimatedMinutes += rec.suggestedDuration;
    }
  }

  if (exercises.length === 0) {
    throw new Error("Gemini returned no valid exercises.");
  }

  return {
    greeting: parsed.greeting || "Welcome! Here is your plan.",
    planName: parsed.planName || "AI Generated Plan",
    focus: parsed.focus || "Balanced Training",
    exercises,
    totalXP,
    estimatedMinutes,
    coachTip: parsed.coachTip || "Stay consistent and hydrated!"
  };
}

// ─── Typing Animation Hook ──────────────────────────────────────
function useTypingEffect(text: string, speed: number = 30) {
  const [displayed, setDisplayed] = useState('');
  const [done, setDone] = useState(false);

  useEffect(() => {
    setDisplayed('');
    setDone(false);
    let i = 0;
    const interval = setInterval(() => {
      if (i < text.length) {
        setDisplayed(prev => prev + text[i]);
        i++;
      } else {
        setDone(true);
        clearInterval(interval);
      }
    }, speed);
    return () => clearInterval(interval);
  }, [text, speed]);

  return { displayed, done };
}

// ─── Difficulty Badge ────────────────────────────────────────────
const DIFF_STYLE: Record<string, string> = {
  beginner: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
  intermediate: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
  advanced: 'bg-red-500/20 text-red-400 border-red-500/30',
};

// ─── Equipment Filter Options ────────────────────────────────────
const EQUIPMENT_OPTIONS: { value: Equipment; label: string; emoji: string }[] = [
  { value: 'bodyweight', label: 'Bodyweight', emoji: '🏋️' },
  { value: 'dumbbell', label: 'Dumbbell', emoji: '🏋️‍♂️' },
  { value: 'barbell', label: 'Barbell', emoji: '🪨' },
  { value: 'kettlebell', label: 'Kettlebell', emoji: '🔔' },
  { value: 'band', label: 'Band', emoji: '🔗' },
  { value: 'pull-up-bar', label: 'Pull-up Bar', emoji: '🔩' },
];

// ─── Main Component ─────────────────────────────────────────────
interface AICoachProps {
  onStartWorkout?: (tab: string) => void;
}

type ChatMessage = { role: 'user' | 'model'; content: string };

export function AICoach({ onStartWorkout }: AICoachProps) {
  const { accessToken } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [history, setHistory] = useState<WorkoutHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [mode, setMode] = useState<'plan' | 'chat'>('plan');
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);

  const [generating, setGenerating] = useState(false);
  const [plan, setPlan] = useState<CoachPlan | null>(null);
  const [equipmentFilter, setEquipmentFilter] = useState<Equipment[]>([]);
  const [showEquipment, setShowEquipment] = useState(false);
  const [expandedExercise, setExpandedExercise] = useState<string | null>(null);

  // Fetch data
  useEffect(() => {
    // Check cache first for instant render
    try {
      const cachedProfile = localStorage.getItem('wakeup_profile_cache');
      const cachedHistory = localStorage.getItem('wakeup_history_cache');
      const cacheTs = localStorage.getItem('wakeup_cache_ts');
      if (cachedProfile && cacheTs) {
        const age = Date.now() - parseInt(cacheTs);
        if (age < 5 * 60 * 1000) { // Valid for 5 minutes
          setProfile(JSON.parse(cachedProfile));
          setHistory(cachedHistory ? JSON.parse(cachedHistory) : []);
          setLoading(false);
        }
      }
    } catch (_) {}

    const fetchData = async () => {
      try {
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

        setProfile(profileData);
        setHistory(Array.isArray(historyData) ? historyData : []);
      } catch (error) {
        console.error('Failed to fetch coach data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [accessToken]);

  // Generate plan once data is loaded
  useEffect(() => {
    if (profile && !plan) {
      handleGenerate();
    }
  }, [profile]);

  const handleGenerate = useCallback(async () => {
    if (!profile || !accessToken) return;
    setGenerating(true);
    setExpandedExercise(null);

    try {
      const newPlan = await generateCoachPlanWithGemini(profile, history, equipmentFilter, accessToken);
      setPlan(newPlan);
    } catch (error) {
      console.error('Failed to generate plan with backend Gemini endpoint:', error);
      // Fallback to local algorithm on error
      const fallbackPlan = generateFallbackCoachPlan(profile, history, equipmentFilter);
      setPlan(fallbackPlan);
    } finally {
      setGenerating(false);
    }
  }, [profile, history, equipmentFilter, accessToken]);

  const toggleEquipment = (eq: Equipment) => {
    setEquipmentFilter(prev =>
      prev.includes(eq) ? prev.filter(e => e !== eq) : [...prev, eq]
    );
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || !profile || !accessToken) return;

    const newMessage: ChatMessage = { role: 'user', content: chatInput.trim() };
    const updatedMessages = [...chatMessages, newMessage];
    
    setChatMessages(updatedMessages);
    setChatInput('');
    setChatLoading(true);

    try {
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-fa0e873c/gemini/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`
        },
        body: JSON.stringify({
          messages: updatedMessages.map(m => ({ role: m.role, parts: [{ text: m.content }] })),
          profile
        })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Failed to reach AI system (HTTP ${response.status})`);
      }

      const data = await response.json();
      
      if (data.error) {
        throw new Error(data.error);
      }

      setChatMessages(prev => [...prev, { role: 'model', content: data.text || "[SYSTEM ERROR] No response generated." }]);
    } catch (err: any) {
      console.error(err);
      const errorMessage = err.message || "Unknown Error";
      setChatMessages(prev => [...prev, { role: 'model', content: `[SYSTEM FAILURE] Connection to core processing unit lost. Details: ${errorMessage}` }]);
    } finally {
      setChatLoading(false);
    }
  };

  // Typing effect for the coach greeting
  const greetingText = plan?.greeting || '';
  const { displayed: typedGreeting, done: greetingDone } = useTypingEffect(
    generating ? '' : greetingText, 25
  );

  // Muscle balance data
  const muscleData = useMemo(() => getMuscleBalanceData(history), [history]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-4">
        <div className="relative">
          <div className="w-16 h-16 rounded-full border-4 border-primary/30 border-t-primary animate-spin" />
          <Bot className="w-8 h-8 text-primary absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
        </div>
        <p className="text-muted-foreground animate-pulse">AI Coach is analyzing your data...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500">

      {/* ─── The System Header Card ─── */}
      <Card className="relative overflow-hidden border-primary/40 bg-card/80 backdrop-blur-md shadow-[0_0_30px_rgba(0,212,255,0.15)]">
        {/* Animated glow background */}
        <div className="absolute inset-0 opacity-20 pointer-events-none">
          <div className="absolute top-0 right-0 w-64 h-64 bg-primary/40 rounded-full blur-[100px] animate-pulse" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-purple-500/30 rounded-full blur-[80px] animate-pulse" style={{ animationDelay: '1s' }} />
        </div>

        <CardHeader className="relative z-10">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-14 h-14 rounded-2xl bg-background flex items-center justify-center border-2 border-primary/50 shadow-[0_0_20px_rgba(0,212,255,0.4)] overflow-hidden">
                  <div className="absolute inset-0 bg-primary/20 animate-pulse" />
                  <Bot className="w-8 h-8 text-primary relative z-10" />
                </div>
                <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-background rounded-full border border-primary flex items-center justify-center shadow-[0_0_10px_rgba(0,212,255,0.8)]">
                  <Sparkles className="w-3 h-3 text-primary" />
                </div>
              </div>
              <div>
                <CardTitle className="text-xl font-bold text-primary tracking-widest uppercase" style={{ textShadow: '0 0 10px rgba(0,212,255,0.5)' }}>
                  The System
                </CardTitle>
                <CardDescription className="text-muted-foreground uppercase tracking-widest text-xs mt-1">
                  Level {profile?.level} • {profile?.rank} Rank Hunter
                </CardDescription>
              </div>
            </div>

            <div className="flex flex-col items-end gap-3">
              <div className="flex bg-card/50 rounded-lg p-1 border border-border/50">
                <Button
                  variant={mode === 'plan' ? 'secondary' : 'ghost'}
                  size="sm"
                  onClick={() => setMode('plan')}
                  className={mode === 'plan' ? 'bg-primary/20 text-primary hover:bg-primary/30' : ''}
                >
                  <Target className="w-4 h-4 mr-2" />
                  Daily Plan
                </Button>
                <Button
                  variant={mode === 'chat' ? 'secondary' : 'ghost'}
                  size="sm"
                  onClick={() => setMode('chat')}
                  className={mode === 'chat' ? 'bg-primary/20 text-primary hover:bg-primary/30' : ''}
                >
                  <MessageSquare className="w-4 h-4 mr-2" />
                  Chat
                </Button>
              </div>
              
              {mode === 'plan' && (
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowEquipment(!showEquipment)}
                    className="border-primary/30 hover:bg-primary/10"
                  >
                    <Filter className="w-4 h-4 mr-1" />
                    Equipment
                    {equipmentFilter.length > 0 && (
                      <Badge variant="secondary" className="ml-1 bg-primary/20 text-primary text-xs px-1.5">
                        {equipmentFilter.length}
                      </Badge>
                    )}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleGenerate}
                    disabled={generating}
                    className="border-primary/30 hover:bg-primary/10"
                  >
                    <RefreshCw className={`w-4 h-4 mr-1 ${generating ? 'animate-spin' : ''}`} />
                    New Plan
                  </Button>
                </div>
              )}
            </div>
          </div>
        </CardHeader>

        {/* Equipment Filter */}
        {mode === 'plan' && showEquipment && (
          <CardContent className="relative z-10 pt-0 pb-4">
            <div className="flex flex-wrap gap-2">
              {EQUIPMENT_OPTIONS.map(eq => (
                <button
                  key={eq.value}
                  onClick={() => toggleEquipment(eq.value)}
                  className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all duration-200 border ${
                    equipmentFilter.includes(eq.value)
                      ? 'bg-primary/20 border-primary/40 text-primary shadow-sm shadow-primary/10'
                      : 'bg-card/50 border-border/50 text-muted-foreground hover:border-primary/30'
                  }`}
                >
                  {eq.emoji} {eq.label}
                </button>
              ))}
            </div>
            {equipmentFilter.length > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setEquipmentFilter([])}
                className="mt-2 text-xs text-muted-foreground"
              >
                Clear filters
              </Button>
            )}
          </CardContent>
        )}

        {/* Coach Message */}
        {mode === 'plan' && (
          <CardContent className="relative z-10 pt-0">
            {generating ? (
              <div className="flex items-center gap-3 py-3">
                <div className="flex gap-1">
                  <div className="w-2.5 h-2.5 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <div className="w-2.5 h-2.5 bg-primary rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <div className="w-2.5 h-2.5 bg-primary rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
                <span className="text-muted-foreground text-sm animate-pulse">Analyzing your stats and generating plan...</span>
              </div>
            ) : (
              <div className="flex items-start gap-3 py-2">
                <div className="w-2 h-2 rounded-full bg-emerald-500 mt-2 flex-shrink-0 animate-pulse" />
                <p className="text-foreground leading-relaxed">
                  {typedGreeting}
                  {!greetingDone && <span className="inline-block w-0.5 h-4 bg-primary ml-0.5 animate-pulse" />}
                </p>
              </div>
            )}
          </CardContent>
        )}
      </Card>

      {/* ─── Main Content Grid ─── */}
      {mode === 'plan' ? (
        plan && !generating && (
          <div className="grid lg:grid-cols-[1fr_320px] gap-6 animate-in slide-in-from-bottom-4 duration-500">

          {/* ─── Workout Plan ─── */}
          <div className="space-y-4">
            {/* Plan Header */}
            <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
              <CardContent className="py-4">
                <div className="flex items-center justify-between flex-wrap gap-3">
                  <div>
                    <h3 className="text-lg font-bold text-foreground flex items-center gap-2">
                      <Target className="w-5 h-5 text-primary" />
                      {plan.planName}
                    </h3>
                    <p className="text-sm text-muted-foreground mt-0.5">{plan.focus}</p>
                  </div>
                  <div className="flex gap-3">
                    <div className="flex items-center gap-1.5 text-sm">
                      <Zap className="w-4 h-4 text-amber-400" />
                      <span className="font-semibold text-amber-400">{plan.totalXP}</span>
                      <span className="text-muted-foreground">XP</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-sm">
                      <Clock className="w-4 h-4 text-blue-400" />
                      <span className="font-semibold text-blue-400">~{plan.estimatedMinutes}</span>
                      <span className="text-muted-foreground">min</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Exercise Cards */}
            {plan.exercises.map((rec, index) => (
              <Card
                key={rec.exercise.id}
                className="border-border/30 bg-card/50 backdrop-blur-sm hover:border-primary/30 transition-all duration-300 group cursor-pointer"
                onClick={() => setExpandedExercise(
                  expandedExercise === rec.exercise.id ? null : rec.exercise.id
                )}
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <CardContent className="py-4">
                  <div className="flex items-start gap-4">
                    {/* Exercise Number */}
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary/20 to-purple-500/20 border border-primary/20 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
                      <span className="text-sm font-bold text-primary">{index + 1}</span>
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="font-semibold text-foreground">{rec.exercise.name}</h4>
                          <Badge variant="outline" className={`text-xs ${DIFF_STYLE[rec.exercise.difficulty]}`}>
                            {rec.exercise.difficulty}
                          </Badge>
                        </div>
                        <ChevronRight className={`w-4 h-4 text-muted-foreground transition-transform duration-200 ${expandedExercise === rec.exercise.id ? 'rotate-90' : ''}`} />
                      </div>

                      {/* Muscle Tags */}
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {rec.exercise.primaryMuscles.map(m => (
                          <span
                            key={m}
                            className="text-xs px-2 py-0.5 rounded-full font-medium"
                            style={{
                              backgroundColor: `${MUSCLE_GROUP_INFO[m]?.color}20`,
                              color: MUSCLE_GROUP_INFO[m]?.color,
                              border: `1px solid ${MUSCLE_GROUP_INFO[m]?.color}30`,
                            }}
                          >
                            {MUSCLE_GROUP_INFO[m]?.label}
                          </span>
                        ))}
                      </div>

                      {/* Suggested Parameters */}
                      <div className="flex items-center gap-4 mt-3 text-sm">
                        {rec.exercise.category !== 'cardio' ? (
                          <>
                            <span className="text-muted-foreground">
                              <span className="font-semibold text-foreground">{rec.suggestedReps}</span> reps
                            </span>
                            <span className="text-border">•</span>
                            <span className="text-muted-foreground">
                              <span className="font-semibold text-foreground">{rec.suggestedSets}</span> sets
                            </span>
                          </>
                        ) : null}
                        <span className="text-muted-foreground">
                          <span className="font-semibold text-foreground">{rec.suggestedDuration}</span> min
                        </span>
                        <Badge variant="secondary" className="bg-primary/10 text-primary text-xs ml-auto">
                          {rec.reason.split(' • ')[0]}
                        </Badge>
                      </div>

                      {/* Expanded Details */}
                      {expandedExercise === rec.exercise.id && (
                        <div className="mt-4 pt-3 border-t border-border/30 animate-in slide-in-from-top-2 duration-200">
                          <p className="text-sm text-muted-foreground mb-3">{rec.exercise.description}</p>
                          <div className="space-y-1.5">
                            {rec.exercise.instructions.map((step, i) => (
                              <div key={i} className="flex items-start gap-2 text-sm">
                                <span className="text-primary font-semibold mt-0.5">{i + 1}.</span>
                                <span className="text-muted-foreground">{step}</span>
                              </div>
                            ))}
                          </div>
                          {rec.reason.includes('•') && (
                            <div className="mt-3 flex items-center gap-2 text-xs text-amber-400">
                              <TrendingUp className="w-3.5 h-3.5" />
                              {rec.reason.split(' • ')[1]}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}

            {/* Start Workout Button */}
            {onStartWorkout && (
              <Button
                onClick={() => onStartWorkout('workout')}
                className="w-full h-14 text-lg font-bold bg-gradient-to-r from-primary via-purple-500 to-pink-500 hover:from-primary/90 hover:via-purple-500/90 hover:to-pink-500/90 shadow-lg shadow-primary/20 transition-all duration-300 hover:shadow-xl hover:shadow-primary/30 hover:scale-[1.01]"
              >
                <Play className="w-5 h-5 mr-2" />
                Start This Workout
              </Button>
            )}
          </div>

          {/* ─── Sidebar ─── */}
          <div className="space-y-4">

            {/* Muscle Balance Chart */}
            <Card className="border-border/30 bg-card/50 backdrop-blur-sm">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold flex items-center gap-2 text-muted-foreground">
                  <Shield className="w-4 h-4 text-primary" />
                  Muscle Balance (7 days)
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                {history.length > 0 ? (
                  <ResponsiveContainer width="100%" height={250}>
                    <RadarChart data={muscleData} cx="50%" cy="50%" outerRadius="70%">
                      <PolarGrid stroke="hsl(var(--border))" strokeOpacity={0.3} />
                      <PolarAngleAxis
                        dataKey="muscle"
                        tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }}
                      />
                      <PolarRadiusAxis
                        angle={90}
                        domain={[0, 100]}
                        tick={false}
                        axisLine={false}
                      />
                      <Radar
                        name="Activity"
                        dataKey="value"
                        stroke="hsl(var(--primary))"
                        fill="hsl(var(--primary))"
                        fillOpacity={0.2}
                        strokeWidth={2}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'hsl(var(--card))',
                          border: '1px solid hsl(var(--border))',
                          borderRadius: '8px',
                          fontSize: '12px',
                        }}
                      />
                    </RadarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-40 flex items-center justify-center text-sm text-muted-foreground">
                    <p className="text-center">Complete workouts to see<br />your muscle balance</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Coach Tip */}
            <Card className="border-amber-500/20 bg-gradient-to-br from-amber-500/5 to-card">
              <CardContent className="py-4">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-amber-500/20 flex items-center justify-center flex-shrink-0">
                    <Flame className="w-4 h-4 text-amber-400" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-amber-400 mb-1">COACH TIP</p>
                    <p className="text-sm text-muted-foreground leading-relaxed">{plan.coachTip}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Quick Stats */}
            <Card className="border-border/30 bg-card/50 backdrop-blur-sm">
              <CardContent className="py-4 space-y-3">
                <p className="text-xs font-semibold text-muted-foreground">YOUR STATS</p>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Total Workouts</span>
                    <span className="font-semibold text-foreground">{history.length}</span>
                  </div>
                  {profile?.height && (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Height</span>
                      <span className="font-semibold text-foreground">{profile.height} cm</span>
                    </div>
                  )}
                  {profile?.weight && (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Weight</span>
                      <span className="font-semibold text-foreground">{profile.weight} kg</span>
                    </div>
                  )}
                  {profile?.target && (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Goal</span>
                      <Badge variant="outline" className="bg-primary/10 text-primary border-primary/30 text-xs capitalize">
                        {profile.target.replace('-', ' ')}
                      </Badge>
                    </div>
                  )}
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Mana</span>
                    <div className="flex items-center gap-2">
                      <Progress value={profile ? (profile.calories / profile.maxCalories) * 100 : 0} className="w-20 h-2" />
                      <span className="font-semibold text-foreground text-xs">{profile?.calories}/{profile?.maxCalories}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
        )
      ) : (
        <Card className="flex flex-col h-[650px] border-primary/50 bg-background/90 backdrop-blur-md animate-in slide-in-from-bottom-4 duration-500 shadow-[0_0_30px_rgba(0,212,255,0.1)] relative overflow-hidden">
          
          {/* Holographic grid overlay */}
          <div className="absolute inset-0 pointer-events-none opacity-[0.03]" style={{ backgroundImage: 'linear-gradient(to right, #00d4ff 1px, transparent 1px), linear-gradient(to bottom, #00d4ff 1px, transparent 1px)', backgroundSize: '40px 40px' }} />

          <CardHeader className="border-b border-primary/30 pb-4 bg-primary/5 relative z-10">
            <CardTitle className="text-lg flex items-center gap-2 text-primary font-mono tracking-widest uppercase">
              <Terminal className="w-5 h-5 text-primary animate-pulse" />
              System Terminal
            </CardTitle>
          </CardHeader>
          <CardContent className="flex-1 overflow-y-auto p-4 space-y-4 flex flex-col font-mono relative z-10">
            {chatMessages.length === 0 && (
              <div className="flex-1 flex items-center justify-center text-primary/50 flex-col gap-4">
                <Terminal className="w-16 h-16 opacity-50" />
                <p className="tracking-widest uppercase text-sm">System is online. Awaiting Hunter input.</p>
              </div>
            )}
            {chatMessages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] rounded-lg p-4 flex gap-3 ${
                  msg.role === 'user' 
                    ? 'bg-primary/20 text-primary border border-primary/30 shadow-[0_0_10px_rgba(0,212,255,0.2)]' 
                    : 'bg-card/80 text-foreground border border-border/50 shadow-[0_0_15px_rgba(139,92,246,0.1)]'
                }`}>
                  {msg.role === 'model' && <Bot className="w-5 h-5 flex-shrink-0 mt-0.5 text-primary" />}
                  <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                </div>
              </div>
            ))}
            {chatLoading && (
              <div className="flex justify-start">
                <div className="bg-card/80 border border-border/50 rounded-lg p-4 flex items-center gap-3">
                  <Terminal className="w-5 h-5 text-primary animate-pulse" />
                  <span className="text-primary text-xs uppercase tracking-widest">Processing</span>
                  <div className="flex gap-1 ml-1">
                    <div className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce" />
                    <div className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <div className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              </div>
            )}
          </CardContent>
          <div className="p-4 border-t border-primary/30 bg-background/90 relative z-10">
            <form onSubmit={handleSendMessage} className="flex gap-3">
              <Input
                value={chatInput}
                onChange={e => setChatInput(e.target.value)}
                placeholder="INPUT COMMAND..."
                className="flex-1 bg-background/50 border-primary/30 text-primary font-mono placeholder:text-primary/30 focus-visible:ring-primary/50 uppercase"
                disabled={chatLoading}
              />
              <Button type="submit" disabled={chatLoading || !chatInput.trim()} className="bg-primary/20 text-primary border border-primary/50 hover:bg-primary/30 hover:shadow-[0_0_15px_rgba(0,212,255,0.4)]">
                <Send className="w-4 h-4" />
              </Button>
            </form>
          </div>
        </Card>
      )}
    </div>
  );
}
