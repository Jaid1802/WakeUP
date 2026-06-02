import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { projectId } from '../../../utils/supabase/info';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Dumbbell, Target, Scale, Ruler } from 'lucide-react';
import { toast } from 'sonner';

interface OnboardingModalProps {
  open: boolean;
  onComplete: () => void;
}

const TARGETS = [
  { id: 'lose_weight', label: 'Lose Weight', desc: 'Burn fat and lean out' },
  { id: 'build_muscle', label: 'Build Muscle', desc: 'Increase strength and mass' },
  { id: 'maintain', label: 'Maintain', desc: 'Stay active and healthy' },
];

export function OnboardingModal({ open, onComplete }: OnboardingModalProps) {
  const { accessToken } = useAuth();
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [target, setTarget] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!height || !weight || !target) {
      toast.error('Please fill in all fields');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-fa0e873c/profile/onboard`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`
        },
        body: JSON.stringify({
          height: parseFloat(height),
          weight: parseFloat(weight),
          target
        })
      });

      if (!response.ok) throw new Error('Failed to save data');
      
      toast.success('Welcome, Hunter! Profile initialized.');
      onComplete();
    } catch (error) {
      console.error(error);
      toast.error('Failed to save profile. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={() => {}}>
      <DialogContent className="sm:max-w-md [&>button]:hidden">
        <DialogHeader>
          <div className="flex items-center justify-center mb-4">
            <div className="w-12 h-12 bg-primary/20 rounded-xl flex items-center justify-center border border-primary/30">
              <Dumbbell className="w-7 h-7 text-primary" />
            </div>
          </div>
          <DialogTitle className="text-center text-2xl">Hunter Assessment</DialogTitle>
          <DialogDescription className="text-center">
            The System requires your physical metrics to calibrate your journey.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6 mt-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="height" className="flex items-center gap-2">
                <Ruler className="w-4 h-4 text-cyan-400" />
                Height (cm)
              </Label>
              <Input
                id="height"
                type="number"
                min="50"
                max="300"
                step="0.1"
                placeholder="175"
                value={height}
                onChange={(e) => setHeight(e.target.value)}
                required
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="weight" className="flex items-center gap-2">
                <Scale className="w-4 h-4 text-purple-400" />
                Weight (kg)
              </Label>
              <Input
                id="weight"
                type="number"
                min="20"
                max="500"
                step="0.1"
                placeholder="70"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="space-y-3">
            <Label className="flex items-center gap-2">
              <Target className="w-4 h-4 text-orange-400" />
              Primary Objective
            </Label>
            <div className="grid gap-2">
              {TARGETS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTarget(t.id)}
                  className={`flex flex-col items-start p-3 rounded-lg border transition-all duration-200 text-left ${
                    target === t.id
                      ? 'bg-primary/20 border-primary shadow-[0_0_10px_rgba(var(--primary),0.2)]'
                      : 'bg-card border-border hover:border-primary/50 hover:bg-card/80'
                  }`}
                >
                  <span className="font-semibold">{t.label}</span>
                  <span className="text-xs text-muted-foreground">{t.desc}</span>
                </button>
              ))}
            </div>
          </div>

          <Button type="submit" className="w-full h-12 text-lg font-bold tracking-wider" disabled={loading || !height || !weight || !target}>
            {loading ? 'CALIBRATING...' : 'AWAKEN'}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
