import { useState, useMemo } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { projectId } from '../../../utils/supabase/info';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from './ui/accordion';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Slider } from './ui/slider';
import { Dumbbell, Zap, TrendingUp, Flame, Search, X, ChevronLeft, Filter, Star, Target, Info } from 'lucide-react';
import { toast } from 'sonner';
import confetti from 'canvas-confetti';
import {
  EXERCISES,
  EQUIPMENT_INFO,
  MUSCLE_GROUP_INFO,
  CATEGORY_INFO,
  type DungeonType,
  filterExercises,
  type Exercise,
  type Equipment,
  type MuscleGroup,
  type Difficulty,
} from '../data/exerciseData';

const DIFFICULTY_COLORS: Record<Difficulty, string> = {
  beginner: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
  intermediate: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
  advanced: 'bg-red-500/20 text-red-400 border-red-500/30',
  elite: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
};

const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  beginner: '★',
  intermediate: '★★',
  advanced: '★★★',
  elite: '★★★★',
};

export function WorkoutLogger({ onWorkoutComplete }: { onWorkoutComplete?: () => void }) {
  const { accessToken } = useAuth();
  
  // Exercise selection state
  const [selectedExercise, setSelectedExercise] = useState<Exercise | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [homeOnly, setHomeOnly] = useState(false);
  const [noEquipment, setNoEquipment] = useState(false);
  const [bandsOnly, setBandsOnly] = useState(false);
  const [pullupBar, setPullupBar] = useState(false);
  const [ringsRequired, setRingsRequired] = useState(false);
  const [gymRequired, setGymRequired] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [showInstructions, setShowInstructions] = useState(false);
  
  // Workout params state
  const [reps, setReps] = useState('10');
  const [sets, setSets] = useState('3');
  const [duration, setDuration] = useState('10');
  const [intensity, setIntensity] = useState([1]);
  const [loading, setLoading] = useState(false);

  // Filter exercises
  const filteredExercises = useMemo(() => {
    return filterExercises({
      homeOnly,
      noEquipment,
      bandsOnly,
      pullupBar,
      ringsRequired,
      gymRequired,
      search: searchQuery || undefined,
    });
  }, [searchQuery, homeOnly, noEquipment, bandsOnly, pullupBar, ringsRequired, gymRequired]);

  // Group exercises by category
  const groupedExercises = useMemo(() => {
    const groups: Partial<Record<DungeonType, Exercise[]>> = {};
    filteredExercises.forEach(ex => {
      if (!groups[ex.category]) groups[ex.category] = [];
      groups[ex.category].push(ex);
    });
    // Sort categories by predefined order
    const orderedKeys = Object.keys(CATEGORY_INFO) as DungeonType[];
    return orderedKeys
      .filter(key => groups[key] && groups[key].length > 0)
      .map(key => ({ category: key, exercises: groups[key]! }));
  }, [filteredExercises]);

  const activeFilterCount = (homeOnly ? 1 : 0) + (noEquipment ? 1 : 0) + (bandsOnly ? 1 : 0) + (pullupBar ? 1 : 0) + (ringsRequired ? 1 : 0) + (gymRequired ? 1 : 0);

  const clearFilters = () => {
    setHomeOnly(false);
    setNoEquipment(false);
    setBandsOnly(false);
    setPullupBar(false);
    setRingsRequired(false);
    setGymRequired(false);
    setSearchQuery('');
  };

  const calculateCalorieCost = () => {
    if (!selectedExercise || !duration) return 0;
    return Math.floor(
      selectedExercise.caloriesPerMinute * parseInt(duration) * intensity[0]
    );
  };

  const calculateEstimatedXP = () => {
    if (!selectedExercise) return 0;
    const calories = calculateCalorieCost();
    return Math.floor(calories * selectedExercise.xpMultiplier);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedExercise) return;
    setLoading(true);

    try {
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-fa0e873c/workouts`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`
        },
        body: JSON.stringify({
          exercise: selectedExercise.id,
          reps: parseInt(reps),
          sets: parseInt(sets),
          duration: parseInt(duration),
          intensity: intensity[0]
        })
      });

      const data = await response.json();

      if (!response.ok) {
        toast.error(data.error || 'Failed to log workout', {
          description: data.required ? `You need ${data.required} calories (you have ${data.current})` : undefined
        });
      } else {
        confetti({
          particleCount: 50,
          angle: 90,
          spread: 45,
          origin: { y: 0.7 }
        });

        if (data.leveledUp) {
          toast.success(`Workout Complete! Level Up!`, {
            description: `You reached Level ${data.levelsGained.join(', ')}! +${data.xpGained} XP`
          });
        } else {
          toast.success(`Workout Complete! +${data.xpGained} XP`, {
            description: `-${data.calorieCost} Calories`
          });
        }

        setSelectedExercise(null);
        setReps('10');
        setSets('3');
        setDuration('10');
        setIntensity([1]);

        onWorkoutComplete?.();
      }
    } catch (error) {
      console.error('Failed to log workout:', error);
      toast.error('Failed to log workout');
    }

    setLoading(false);
  };

  const estimatedXP = calculateEstimatedXP();
  const estimatedManaCost = calculateCalorieCost();

  // ─── EXERCISE FORM VIEW ───────────────────────────────────────────
  if (selectedExercise) {
    return (
      <Card className="border-orange-500/30 bg-gradient-to-br from-card to-orange-500/5">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSelectedExercise(null)}
              className="p-1 h-8 w-8"
            >
              <ChevronLeft className="w-5 h-5" />
            </Button>
            <div className="flex-1">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Dumbbell className="w-5 h-5 text-orange-500" />
                {selectedExercise.name}
              </CardTitle>
              <CardDescription className="mt-1 flex items-center gap-2 flex-wrap">
                <span className="inline-flex items-center gap-1 text-xs">
                  {EQUIPMENT_INFO[selectedExercise.equipment].emoji}
                  {EQUIPMENT_INFO[selectedExercise.equipment].label}
                </span>
                <span className={`text-xs px-1.5 py-0.5 rounded border ${DIFFICULTY_COLORS[selectedExercise.difficulty]}`}>
                  {selectedExercise.difficulty}
                </span>
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {/* Muscle badges */}
          <div className="flex flex-wrap gap-1.5 mb-4">
            {selectedExercise.primaryMuscles.map(m => (
              <span
                key={m}
                className="text-xs px-2 py-0.5 rounded-full font-medium"
                style={{
                  backgroundColor: `${MUSCLE_GROUP_INFO[m].color}22`,
                  color: MUSCLE_GROUP_INFO[m].color,
                  border: `1px solid ${MUSCLE_GROUP_INFO[m].color}44`,
                }}
              >
                ● {MUSCLE_GROUP_INFO[m].label}
              </span>
            ))}
            {selectedExercise.secondaryMuscles.map(m => (
              <span
                key={m}
                className="text-xs px-2 py-0.5 rounded-full text-muted-foreground border border-border/50"
              >
                {MUSCLE_GROUP_INFO[m].label}
              </span>
            ))}
          </div>

          {/* Description + Instructions toggle */}
          <p className="text-sm text-muted-foreground mb-3">{selectedExercise.description}</p>
          
          <button
            type="button"
            onClick={() => setShowInstructions(!showInstructions)}
            className="flex items-center gap-1.5 text-xs text-primary hover:text-primary/80 transition-colors mb-4"
          >
            <Info className="w-3.5 h-3.5" />
            {showInstructions ? 'Hide' : 'Show'} Instructions
          </button>
          
          {showInstructions && (
            <div className="mb-4 p-3 rounded-lg bg-background/50 border border-border/50 space-y-1.5">
              {selectedExercise.instructions.map((step, i) => (
                <div key={i} className="flex gap-2 text-xs text-muted-foreground">
                  <span className="text-primary font-mono font-bold shrink-0">{i + 1}.</span>
                  <span>{step}</span>
                </div>
              ))}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="reps">Reps</Label>
                <Input
                  id="reps"
                  type="number"
                  min="1"
                  value={reps}
                  onChange={(e) => setReps(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="sets">Sets</Label>
                <Input
                  id="sets"
                  type="number"
                  min="1"
                  value={sets}
                  onChange={(e) => setSets(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="duration">Duration (minutes)</Label>
              <Input
                id="duration"
                type="number"
                min="1"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between">
                <Label>Intensity Multiplier</Label>
                <span className="text-sm font-medium">{intensity[0].toFixed(1)}x</span>
              </div>
              <Slider
                value={intensity}
                onValueChange={setIntensity}
                min={0.5}
                max={2}
                step={0.1}
                className="py-4"
              />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Light</span>
                <span>Moderate</span>
                <span>Intense</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-lg bg-background/50 border border-border/50">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-purple-400" />
                <div>
                  <p className="text-xs text-muted-foreground">Estimated XP</p>
                  <p className="text-lg font-bold text-purple-400">+{estimatedXP}</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Flame className="w-5 h-5 text-orange-400" />
                <div>
                  <p className="text-xs text-muted-foreground">Mana Cost</p>
                  <p className="text-lg font-bold text-orange-400">-{estimatedManaCost}</p>
                </div>
              </div>
            </div>

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Logging Workout...' : 'Complete Workout'}
            </Button>
          </form>
        </CardContent>
      </Card>
    );
  }

  // ─── EXERCISE SELECTION VIEW ──────────────────────────────────────
  return (
    <Card className="border-orange-500/30 bg-gradient-to-br from-card to-orange-500/5">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2">
          <Dumbbell className="w-6 h-6 text-orange-500" />
          Log Dungeon Run
        </CardTitle>
        <CardDescription>Choose an exercise to begin your training</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            id="exercise-search"
            placeholder="Search exercises..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 pr-20"
          />
          <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="p-1 hover:bg-muted rounded-sm transition-colors"
              >
                <X className="w-3.5 h-3.5 text-muted-foreground" />
              </button>
            )}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`p-1.5 rounded-md transition-colors relative ${
                showFilters || activeFilterCount > 0
                  ? 'bg-primary/20 text-primary'
                  : 'hover:bg-muted text-muted-foreground'
              }`}
            >
              <Filter className="w-4 h-4" />
              {activeFilterCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-primary text-primary-foreground text-[10px] font-bold rounded-full flex items-center justify-center">
                  {activeFilterCount}
                </span>
              )}
            </button>
          </div>
        </div>

                {/* Filters Panel */}
        {showFilters && (
          <div className="space-y-3 p-3 mb-4 rounded-lg bg-background/50 border border-border/50 animate-in slide-in-from-top-2 duration-200">
            <div>
              <Label className="text-xs text-muted-foreground mb-2 block">Location</Label>
              <div className="flex flex-wrap gap-1.5">
                <button
                  onClick={() => setHomeOnly(!homeOnly)}
                  className={`text-[11px] px-2.5 py-1.5 rounded-full border transition-all ${
                    homeOnly ? 'bg-primary/20 text-primary border-primary/40 shadow-sm' : 'bg-card hover:bg-muted border-border/50 text-muted-foreground'
                  }`}
                >
                  ✓ Home Only
                </button>
                <button
                  onClick={() => setGymRequired(!gymRequired)}
                  className={`text-[11px] px-2.5 py-1.5 rounded-full border transition-all ${
                    gymRequired ? 'bg-primary/20 text-primary border-primary/40 shadow-sm' : 'bg-card hover:bg-muted border-border/50 text-muted-foreground'
                  }`}
                >
                  ✓ Gym Required
                </button>
              </div>
            </div>

            <div>
              <Label className="text-xs text-muted-foreground mb-2 block">Equipment Constraints</Label>
              <div className="flex flex-wrap gap-1.5">
                <button
                  onClick={() => setNoEquipment(!noEquipment)}
                  className={`text-[11px] px-2.5 py-1.5 rounded-full border transition-all ${
                    noEquipment ? 'bg-primary/20 text-primary border-primary/40 shadow-sm' : 'bg-card hover:bg-muted border-border/50 text-muted-foreground'
                  }`}
                >
                  ✓ No Equipment
                </button>
                <button
                  onClick={() => setBandsOnly(!bandsOnly)}
                  className={`text-[11px] px-2.5 py-1.5 rounded-full border transition-all ${
                    bandsOnly ? 'bg-primary/20 text-primary border-primary/40 shadow-sm' : 'bg-card hover:bg-muted border-border/50 text-muted-foreground'
                  }`}
                >
                  ✓ Resistance Bands
                </button>
                <button
                  onClick={() => setPullupBar(!pullupBar)}
                  className={`text-[11px] px-2.5 py-1.5 rounded-full border transition-all ${
                    pullupBar ? 'bg-primary/20 text-primary border-primary/40 shadow-sm' : 'bg-card hover:bg-muted border-border/50 text-muted-foreground'
                  }`}
                >
                  ✓ Pull-Up Bar Required
                </button>
                <button
                  onClick={() => setRingsRequired(!ringsRequired)}
                  className={`text-[11px] px-2.5 py-1.5 rounded-full border transition-all ${
                    ringsRequired ? 'bg-primary/20 text-primary border-primary/40 shadow-sm' : 'bg-card hover:bg-muted border-border/50 text-muted-foreground'
                  }`}
                >
                  ✓ Rings Required
                </button>
              </div>
            </div>

            {activeFilterCount > 0 && (
              <button
                onClick={clearFilters}
                className="text-xs text-muted-foreground hover:text-foreground transition-colors underline mt-2"
              >
                Clear all filters
              </button>
            )}
          </div>
        )}

        {/* Results count */}
        <div className="flex items-center justify-between">
          <p className="text-xs text-muted-foreground">
            {filteredExercises.length} exercise{filteredExercises.length !== 1 ? 's' : ''} found
          </p>
        </div>

                {/* Exercise List */}
        <div className="space-y-4 max-h-[420px] overflow-y-auto pr-2 custom-scrollbar">
          {filteredExercises.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Dumbbell className="w-10 h-10 mx-auto mb-2 opacity-30" />
              <p className="text-sm">No exercises match your filters</p>
              <button
                onClick={clearFilters}
                className="text-xs text-primary hover:text-primary/80 mt-1 underline"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <Accordion type="multiple" className="w-full">
              {groupedExercises.map(({ category, exercises }) => {
                const info = CATEGORY_INFO[category];
                return (
                  <AccordionItem value={category} key={category} className="border-border/50 bg-card/30 rounded-lg mb-2 overflow-hidden px-1">
                    <AccordionTrigger className="hover:no-underline py-3 px-3 rounded-md hover:bg-card/50 transition-colors">
                      <div className="flex items-center gap-3 text-left">
                        <div 
                          className="w-2 h-2 rounded-full" 
                          style={{ backgroundColor: info?.color || '#ef4444' }} 
                        />
                        <span className="font-semibold">{info?.label || category}</span>
                        <span className="text-xs text-muted-foreground bg-background/50 px-2 py-0.5 rounded-full">
                          {exercises.length}
                        </span>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className="px-1 pt-1 pb-3 space-y-2">
                      {exercises.map(exercise => (
                        <button
                          key={exercise.id}
                          onClick={() => setSelectedExercise(exercise)}
                          className="w-full text-left p-3 rounded-lg border border-border/50 bg-card/50 hover:bg-card hover:border-primary/30 hover:shadow-md hover:shadow-primary/5 transition-all duration-200 group"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1">
                                <span className="font-medium text-sm group-hover:text-primary transition-colors truncate">
                                  {exercise.name}
                                </span>
                                <span className={`text-[10px] px-1.5 py-0.5 rounded border shrink-0 ${DIFFICULTY_COLORS[exercise.difficulty]}`}>
                                  {DIFFICULTY_LABELS[exercise.difficulty]}
                                </span>
                              </div>
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-[11px] text-muted-foreground">
                                  {EQUIPMENT_INFO[exercise.equipment].emoji} {EQUIPMENT_INFO[exercise.equipment].label}
                                </span>
                                <span className="text-[11px] text-muted-foreground">•</span>
                                {exercise.primaryMuscles.slice(0, 3).map(m => (
                                  <span
                                    key={m}
                                    className="text-[10px] px-1.5 py-0.5 rounded-full"
                                    style={{
                                      backgroundColor: `${MUSCLE_GROUP_INFO[m].color}18`,
                                      color: MUSCLE_GROUP_INFO[m].color,
                                    }}
                                  >
                                    {MUSCLE_GROUP_INFO[m].label}
                                  </span>
                                ))}
                              </div>
                            </div>
                            <div className="text-right shrink-0">
                              <span className="text-xs font-bold text-purple-400">+{exercise.baseXP} XP</span>
                            </div>
                          </div>
                        </button>
                      ))}
                    </AccordionContent>
                  </AccordionItem>
                );
              })}
            </Accordion>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
