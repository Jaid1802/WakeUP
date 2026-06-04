import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { projectId } from '../../../utils/supabase/info';
import { motion, AnimatePresence } from 'motion/react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { toast } from 'sonner';
import { Zap, Activity, ChevronRight, Check } from 'lucide-react';

interface AwakeningAssessmentProps {
  onComplete: () => void;
}

interface AssessmentData {
  age: string;
  height: string;
  weight: string;
  objective: string;
  activityLevel: string;
  obstacle: string;
  days: string;
  fitnessLevel: string;
  injuries: string;
  injuryDetails: string;
}

const OBJECTIVES = [
  'Lose Fat', 'Gain Muscle', 'Increase Strength', 'Improve Endurance', 'General Fitness'
];

const ACTIVITY_LEVELS = [
  'Sedentary', 'Occasionally Active', 'Moderately Active', 'Very Active'
];

const OBSTACLES = [
  'Lack of Motivation', 'Lack of Time', 'Don\'t Know What to Do', 'Staying Consistent', 'Building Strength', 'Losing Weight'
];

const DAYS = ['1–2', '3–4', '5–6', 'Daily'];

const FITNESS_LEVELS = ['Beginner', 'Intermediate', 'Advanced'];

export function AwakeningAssessment({ onComplete }: AwakeningAssessmentProps) {
  const { accessToken } = useAuth();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [calculating, setCalculating] = useState(false);
  
  const [data, setData] = useState<AssessmentData>({
    age: '', height: '', weight: '', objective: '', activityLevel: '', obstacle: '', days: '', fitnessLevel: '', injuries: '', injuryDetails: ''
  });

  const [result, setResult] = useState<any>(null);

  const calculateResults = () => {
    // ─── HUNTER SCORE CALCULATION ───
    // Score based ONLY on fitness capability — NOT age, height, or weight
    let hunterScore = 0;

    // Fitness Level (0–30 points)
    switch (data.fitnessLevel) {
      case 'Beginner':     hunterScore += 5;  break;
      case 'Intermediate': hunterScore += 18; break;
      case 'Advanced':     hunterScore += 30; break;
    }

    // Activity Level (0–25 points)
    switch (data.activityLevel) {
      case 'Sedentary':           hunterScore += 0;  break;
      case 'Occasionally Active': hunterScore += 8;  break;
      case 'Moderately Active':   hunterScore += 18; break;
      case 'Very Active':         hunterScore += 25; break;
    }

    // Training Frequency (0–20 points)
    switch (data.days) {
      case '1–2':   hunterScore += 3;  break;
      case '3–4':   hunterScore += 10; break;
      case '5–6':   hunterScore += 17; break;
      case 'Daily': hunterScore += 20; break;
    }

    // Goal Commitment (0–15 points) — ambitious goals show drive
    switch (data.objective) {
      case 'General Fitness':     hunterScore += 8;  break;
      case 'Improve Endurance':   hunterScore += 10; break;
      case 'Lose Fat':            hunterScore += 10; break;
      case 'Gain Muscle':         hunterScore += 12; break;
      case 'Increase Strength':   hunterScore += 15; break;
    }

    // Injury Deduction (minor only, -5 max)
    if (data.injuries === 'Yes') {
      hunterScore = Math.max(0, hunterScore - 5);
    }

    // Max possible score: 30 + 25 + 20 + 15 = 90 (or 85 with injury)

    // ─── STARTING LEVEL (1–15) ───
    let level: number;
    if (hunterScore >= 75) level = 15;
    else if (hunterScore >= 68) level = 14;
    else if (hunterScore >= 62) level = 13;
    else if (hunterScore >= 56) level = 12;
    else if (hunterScore >= 50) level = 11;
    else if (hunterScore >= 44) level = 10;
    else if (hunterScore >= 39) level = 9;
    else if (hunterScore >= 34) level = 8;
    else if (hunterScore >= 28) level = 7;
    else if (hunterScore >= 22) level = 6;
    else if (hunterScore >= 17) level = 5;
    else if (hunterScore >= 13) level = 4;
    else if (hunterScore >= 9) level = 3;
    else if (hunterScore >= 5) level = 2;
    else level = 1;

    // ─── RANK (based on assessment score, not level) ───
    let rank: string;
    if (hunterScore >= 75)      rank = 'S';
    else if (hunterScore >= 58) rank = 'A';
    else if (hunterScore >= 42) rank = 'B';
    else if (hunterScore >= 28) rank = 'C';
    else if (hunterScore >= 15) rank = 'D';
    else                        rank = 'E';

    // ─── TITLE (based on rank + objective) ───
    let title = 'Rising Hunter';
    if (rank === 'S') {
      title = 'Elite Hunter';
    } else if (rank === 'A') {
      if (data.objective === 'Increase Strength') title = 'Power Awakened';
      else if (data.objective === 'Gain Muscle') title = 'Iron Will';
      else if (data.objective === 'Lose Fat') title = 'Shadow Predator';
      else if (data.objective === 'Improve Endurance') title = 'Relentless Hunter';
      else title = 'Battle-Ready Hunter';
    } else if (rank === 'B') {
      if (data.objective === 'Increase Strength') title = 'Strength Seeker';
      else if (data.objective === 'Gain Muscle') title = 'Iron Apprentice';
      else if (data.objective === 'Lose Fat') title = 'Shadow Runner';
      else if (data.objective === 'Improve Endurance') title = 'Endurance Forged';
      else title = 'Proven Hunter';
    } else if (rank === 'C') {
      title = 'Awakened Hunter';
    } else if (rank === 'D') {
      title = 'Shadow Trainee';
    } else {
      title = 'Newly Awakened';
    }

    // ─── STRENGTH ANALYSIS ───
    const strengthParts: string[] = [];
    if (data.fitnessLevel === 'Advanced') strengthParts.push('Strong fitness foundation detected.');
    else if (data.fitnessLevel === 'Intermediate') strengthParts.push('Solid fitness base with room to grow.');
    else strengthParts.push('Starting from the ground up — maximum growth potential.');

    if (data.activityLevel === 'Very Active') strengthParts.push('High daily activity fuels rapid progression.');
    else if (data.activityLevel === 'Moderately Active') strengthParts.push('Good activity habits to build upon.');
    else if (data.activityLevel === 'Occasionally Active') strengthParts.push('Consistency will unlock your true potential.');
    else strengthParts.push('Building an active lifestyle will be your first breakthrough.');

    if (data.injuries === 'Yes') strengthParts.push('Adaptive training path recommended to work around limitations.');

    const strengthAnalysis = strengthParts.join(' ');

    // ─── RECOMMENDED TRAINING PATH ───
    let trainingPath: string;
    const daysLabel = data.days === 'Daily' ? '6-7' : data.days;

    if (data.objective === 'Gain Muscle' || data.objective === 'Increase Strength') {
      if (data.fitnessLevel === 'Advanced') {
        trainingPath = `Progressive overload split — ${daysLabel} days/week. Focus on compound lifts with periodized intensity.`;
      } else if (data.fitnessLevel === 'Intermediate') {
        trainingPath = `Upper/Lower split — ${daysLabel} days/week. Build strength through compound movements before isolation work.`;
      } else {
        trainingPath = `Full body foundation — ${daysLabel} days/week. Master bodyweight fundamentals before adding resistance.`;
      }
    } else if (data.objective === 'Lose Fat') {
      if (data.fitnessLevel === 'Advanced') {
        trainingPath = `HIIT + strength hybrid — ${daysLabel} days/week. Maximize caloric burn while preserving muscle mass.`;
      } else {
        trainingPath = `Cardio-strength circuit training — ${daysLabel} days/week. Build work capacity while accelerating fat loss.`;
      }
    } else if (data.objective === 'Improve Endurance') {
      trainingPath = `Endurance-focused conditioning — ${daysLabel} days/week. Progressive distance and intensity with recovery protocols.`;
    } else {
      trainingPath = `Balanced fitness program — ${daysLabel} days/week. Mix of strength, cardio, and mobility for well-rounded development.`;
    }

    // ─── WORKOUT PLAN ───
    let workoutPlan = [
      { day: 'Day 1', focus: 'Full Body Awakening', exercises: 'Pushups, Squats, Planks' },
      { day: 'Day 2', focus: 'Active Recovery', exercises: 'Light Jogging, Stretching' },
      { day: 'Day 3', focus: 'Core & Conditioning', exercises: 'Burpees, Crunches, Lunges' }
    ];

    if (data.objective === 'Gain Muscle' || data.objective === 'Increase Strength') {
      workoutPlan = [
        { day: 'Day 1', focus: 'Upper Body Power', exercises: 'Pushups, Pull-ups, Dips' },
        { day: 'Day 2', focus: 'Lower Body Strength', exercises: 'Squats, Lunges, Calf Raises' },
        { day: 'Day 3', focus: 'Core Fortification', exercises: 'Planks, Leg Raises' }
      ];
    } else if (data.objective === 'Lose Fat') {
      workoutPlan = [
        { day: 'Day 1', focus: 'High-Intensity Burn', exercises: 'Burpees, Mountain Climbers' },
        { day: 'Day 2', focus: 'Endurance Run', exercises: '30 Min Jogging' },
        { day: 'Day 3', focus: 'Metabolic Conditioning', exercises: 'Jump Squats, Jumping Jacks' }
      ];
    }

    // Power score — derived from hunter score and level for display
    const powerScore = Math.floor(hunterScore * 2 + level * 8);

    return {
      score: hunterScore,
      rank,
      level,
      powerScore,
      title,
      strengthAnalysis,
      trainingPath,
      workoutPlan
    };
  };

  const submitAssessment = async (finalData: any) => {
    setCalculating(true);
    try {
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-fa0e873c/profile/onboard`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`
        },
        body: JSON.stringify(finalData)
      });

      if (!response.ok) throw new Error('System error during Awakening.');
      
      setResult(finalData);
    } catch (error) {
      console.error(error);
      toast.error('The System failed to process your awakening. Try again.');
      setStep(9); // go back to last step
    } finally {
      setCalculating(false);
    }
  };

  const nextStep = () => {
    if (step === 9) {
      // Finish
      const computed = calculateResults();
      submitAssessment({ ...data, ...computed });
    } else {
      setStep(step + 1);
    }
  };

  const handleInput = (key: keyof AssessmentData, value: string) => {
    setData({ ...data, [key]: value });
  };

  const renderQuestion = () => {
    switch (step) {
      case 0:
        return (
          <div className="space-y-4">
            <h2 className="text-2xl font-bold text-center text-cyan-400 font-mono tracking-widest">[SYSTEM] What is your age?</h2>
            <Input type="number" placeholder="Enter age" value={data.age} onChange={e => handleInput('age', e.target.value)} className="text-center text-2xl h-14 bg-background/50 border-cyan-900/50 focus:border-cyan-400 font-mono" autoFocus />
            <Button onClick={nextStep} disabled={!data.age} className="w-full h-12 bg-cyan-600 hover:bg-cyan-500 font-mono tracking-widest">NEXT</Button>
          </div>
        );
      case 1:
        return (
          <div className="space-y-4">
            <h2 className="text-2xl font-bold text-center text-cyan-400 font-mono tracking-widest">[SYSTEM] What is your height (cm)?</h2>
            <Input type="number" placeholder="e.g. 175" value={data.height} onChange={e => handleInput('height', e.target.value)} className="text-center text-2xl h-14 bg-background/50 border-cyan-900/50 focus:border-cyan-400 font-mono" autoFocus />
            <Button onClick={nextStep} disabled={!data.height} className="w-full h-12 bg-cyan-600 hover:bg-cyan-500 font-mono tracking-widest">NEXT</Button>
          </div>
        );
      case 2:
        return (
          <div className="space-y-4">
            <h2 className="text-2xl font-bold text-center text-cyan-400 font-mono tracking-widest">[SYSTEM] What is your current weight (kg)?</h2>
            <Input type="number" placeholder="e.g. 70" value={data.weight} onChange={e => handleInput('weight', e.target.value)} className="text-center text-2xl h-14 bg-background/50 border-cyan-900/50 focus:border-cyan-400 font-mono" autoFocus />
            <Button onClick={nextStep} disabled={!data.weight} className="w-full h-12 bg-cyan-600 hover:bg-cyan-500 font-mono tracking-widest">NEXT</Button>
          </div>
        );
      case 3:
        return (
          <div className="space-y-4">
            <h2 className="text-2xl font-bold text-center text-cyan-400 font-mono tracking-widest">[SYSTEM] What is your primary objective?</h2>
            <div className="grid gap-3">
              {OBJECTIVES.map(obj => (
                <Button key={obj} variant={data.objective === obj ? 'default' : 'outline'} className={`h-14 font-mono text-lg border-cyan-900/50 ${data.objective === obj ? 'bg-cyan-600 hover:bg-cyan-500' : 'hover:bg-cyan-900/30 text-cyan-100'}`} onClick={() => { handleInput('objective', obj); setTimeout(nextStep, 300); }}>
                  {obj}
                </Button>
              ))}
            </div>
          </div>
        );
      case 4:
        return (
          <div className="space-y-4">
            <h2 className="text-2xl font-bold text-center text-cyan-400 font-mono tracking-widest">[SYSTEM] What is your current activity level?</h2>
            <div className="grid gap-3">
              {ACTIVITY_LEVELS.map(lvl => (
                <Button key={lvl} variant={data.activityLevel === lvl ? 'default' : 'outline'} className={`h-14 font-mono text-lg border-cyan-900/50 ${data.activityLevel === lvl ? 'bg-cyan-600 hover:bg-cyan-500' : 'hover:bg-cyan-900/30 text-cyan-100'}`} onClick={() => { handleInput('activityLevel', lvl); setTimeout(nextStep, 300); }}>
                  {lvl}
                </Button>
              ))}
            </div>
          </div>
        );
      case 5:
        return (
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-center text-cyan-400 font-mono tracking-widest">[SYSTEM] What is your biggest obstacle right now?</h2>
            <div className="grid grid-cols-2 gap-3">
              {OBSTACLES.map(obs => (
                <Button key={obs} variant={data.obstacle === obs ? 'default' : 'outline'} className={`h-16 whitespace-normal font-mono text-sm border-cyan-900/50 ${data.obstacle === obs ? 'bg-cyan-600 hover:bg-cyan-500' : 'hover:bg-cyan-900/30 text-cyan-100'}`} onClick={() => { handleInput('obstacle', obs); setTimeout(nextStep, 300); }}>
                  {obs}
                </Button>
              ))}
            </div>
          </div>
        );
      case 6:
        return (
          <div className="space-y-4">
            <h2 className="text-2xl font-bold text-center text-cyan-400 font-mono tracking-widest">[SYSTEM] How many days per week can you train?</h2>
            <div className="grid gap-3">
              {DAYS.map(d => (
                <Button key={d} variant={data.days === d ? 'default' : 'outline'} className={`h-14 font-mono text-lg border-cyan-900/50 ${data.days === d ? 'bg-cyan-600 hover:bg-cyan-500' : 'hover:bg-cyan-900/30 text-cyan-100'}`} onClick={() => { handleInput('days', d); setTimeout(nextStep, 300); }}>
                  {d}
                </Button>
              ))}
            </div>
          </div>
        );
      case 7:
        return (
          <div className="space-y-4">
            <h2 className="text-2xl font-bold text-center text-cyan-400 font-mono tracking-widest">[SYSTEM] How would you rate your fitness level?</h2>
            <div className="grid gap-3">
              {FITNESS_LEVELS.map(f => (
                <Button key={f} variant={data.fitnessLevel === f ? 'default' : 'outline'} className={`h-14 font-mono text-lg border-cyan-900/50 ${data.fitnessLevel === f ? 'bg-cyan-600 hover:bg-cyan-500' : 'hover:bg-cyan-900/30 text-cyan-100'}`} onClick={() => { handleInput('fitnessLevel', f); setTimeout(nextStep, 300); }}>
                  {f}
                </Button>
              ))}
            </div>
          </div>
        );
      case 8:
        return (
          <div className="space-y-4">
            <h2 className="text-2xl font-bold text-center text-cyan-400 font-mono tracking-widest">[SYSTEM] Any injuries or limitations?</h2>
            <div className="grid grid-cols-2 gap-3">
              <Button variant={data.injuries === 'Yes' ? 'default' : 'outline'} className={`h-14 font-mono text-lg border-cyan-900/50 ${data.injuries === 'Yes' ? 'bg-cyan-600 hover:bg-cyan-500' : 'hover:bg-cyan-900/30 text-cyan-100'}`} onClick={() => handleInput('injuries', 'Yes')}>Yes</Button>
              <Button variant={data.injuries === 'No' ? 'default' : 'outline'} className={`h-14 font-mono text-lg border-cyan-900/50 ${data.injuries === 'No' ? 'bg-cyan-600 hover:bg-cyan-500' : 'hover:bg-cyan-900/30 text-cyan-100'}`} onClick={() => { handleInput('injuries', 'No'); handleInput('injuryDetails', ''); setTimeout(nextStep, 300); }}>No</Button>
            </div>
            {data.injuries === 'Yes' && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="space-y-3">
                <Input placeholder="Please specify..." value={data.injuryDetails} onChange={e => handleInput('injuryDetails', e.target.value)} className="bg-background/50 border-cyan-900/50 font-mono text-cyan-100" autoFocus />
                <Button onClick={nextStep} disabled={!data.injuryDetails} className="w-full h-12 bg-cyan-600 hover:bg-cyan-500 font-mono tracking-widest">NEXT</Button>
              </motion.div>
            )}
          </div>
        );
      case 9:
        return (
          <div className="space-y-6">
            <h2 className="text-3xl font-bold text-center text-purple-400 font-mono tracking-widest uppercase drop-shadow-[0_0_10px_rgba(192,132,252,0.5)]">[SYSTEM] Are you ready to AWAKEN YOUR POTENTIAL?</h2>
            <div className="flex flex-col gap-4">
              <Button onClick={() => nextStep()} className="h-16 bg-purple-600 hover:bg-purple-500 text-white font-mono text-xl tracking-widest shadow-[0_0_15px_rgba(147,51,234,0.5)]">
                YES, SYSTEM.
              </Button>
              <Button variant="ghost" onClick={() => toast("You cannot refuse the system.")} className="h-12 font-mono text-muted-foreground hover:text-white">
                Not Yet.
              </Button>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  if (calculating) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/95">
        <div className="flex flex-col items-center space-y-6">
          <motion.div
            animate={{ rotate: 360, scale: [1, 1.2, 1] }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          >
            <Zap className="w-16 h-16 text-cyan-400 drop-shadow-[0_0_20px_rgba(34,211,238,0.8)]" />
          </motion.div>
          <motion.h2 
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="text-2xl font-mono text-cyan-400 tracking-widest"
          >
            [SYSTEM] CALCULATING POTENTIAL...
          </motion.h2>
        </div>
      </div>
    );
  }

  if (result) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 px-4 overflow-y-auto py-8">
        <motion.div 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="w-full max-w-md p-8 rounded-2xl border border-cyan-500/30 bg-black/50 backdrop-blur-xl shadow-[0_0_50px_rgba(34,211,238,0.15)] flex flex-col items-center text-center relative overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-t from-cyan-900/20 to-transparent pointer-events-none" />
          
          {/* Decorative separator */}
          <motion.div 
            initial={{ scaleX: 0 }} 
            animate={{ scaleX: 1 }} 
            transition={{ delay: 0.2, duration: 0.6 }}
            className="w-full h-px bg-gradient-to-r from-transparent via-cyan-500/80 to-transparent mb-6"
          />

          <h1 className="text-3xl sm:text-4xl font-bold font-mono text-white mb-2 tracking-widest drop-shadow-[0_0_10px_rgba(255,255,255,0.5)]">
            AWAKENING COMPLETE
          </h1>
          
          <motion.div 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="mt-6 space-y-3 w-full"
          >
            <div className="flex justify-between items-center border-b border-cyan-900/50 pb-2">
              <span className="font-mono text-cyan-400/70">Hunter Rank</span>
              <span className="font-mono text-2xl font-bold text-cyan-300 drop-shadow-[0_0_5px_rgba(34,211,238,0.8)]">{result.rank}</span>
            </div>
            <div className="flex justify-between items-center border-b border-cyan-900/50 pb-2">
              <span className="font-mono text-cyan-400/70">Starting Level</span>
              <span className="font-mono text-xl text-white">{result.level}</span>
            </div>
            <div className="flex justify-between items-center border-b border-cyan-900/50 pb-2">
              <span className="font-mono text-cyan-400/70">Title</span>
              <span className="font-mono text-lg text-amber-400">{result.title}</span>
            </div>
          </motion.div>

          {/* Strength Analysis */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.2 }}
            className="mt-6 w-full text-left"
          >
            <h3 className="font-mono text-cyan-400 text-sm uppercase tracking-widest border-b border-cyan-900/50 pb-1 mb-3">Strength Analysis</h3>
            <p className="text-sm text-cyan-100/80 font-mono leading-relaxed">{result.strengthAnalysis}</p>
          </motion.div>

          {/* Recommended Training Path */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.8 }}
            className="mt-5 w-full text-left"
          >
            <h3 className="font-mono text-cyan-400 text-sm uppercase tracking-widest border-b border-cyan-900/50 pb-1 mb-3">Recommended Training Path</h3>
            <div className="bg-cyan-950/30 p-3 rounded border border-cyan-900/30">
              <p className="text-sm text-cyan-100 font-mono leading-relaxed">{result.trainingPath}</p>
            </div>
          </motion.div>

          {/* Separator */}
          <motion.div 
            initial={{ scaleX: 0 }} 
            animate={{ scaleX: 1 }} 
            transition={{ delay: 2.2, duration: 0.4 }}
            className="w-full h-px bg-gradient-to-r from-transparent via-cyan-500/50 to-transparent mt-6"
          />

          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 2.4 }}
            className="mt-5 font-mono text-cyan-100 italic"
          >
            "Your journey begins now."
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 2.8 }}
            className="w-full mt-5"
          >
            <Button onClick={onComplete} className="w-full h-14 bg-cyan-600 hover:bg-cyan-500 font-mono tracking-widest text-lg shadow-[0_0_15px_rgba(34,211,238,0.4)]">
              [ ENTER THE SYSTEM ]
            </Button>
          </motion.div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 px-4">
      <div className="w-full max-w-lg">
        <div className="mb-8 flex justify-between items-center">
          <span className="text-cyan-500/50 font-mono text-sm">ASSESSMENT_PROTOCOL_V1</span>
          <span className="text-cyan-500/50 font-mono text-sm">{step + 1} / 10</span>
        </div>
        
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            {renderQuestion()}
          </motion.div>
        </AnimatePresence>
        
        {/* Progress bar */}
        <div className="mt-12 h-1 w-full bg-cyan-950 rounded-full overflow-hidden">
          <motion.div 
            className="h-full bg-cyan-500 shadow-[0_0_10px_rgba(34,211,238,0.8)]"
            initial={{ width: `${(step / 10) * 100}%` }}
            animate={{ width: `${((step + 1) / 10) * 100}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
      </div>
    </div>
  );
}
