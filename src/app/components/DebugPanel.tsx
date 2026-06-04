import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { projectId } from '../../../utils/supabase/info';
import { Bug, X, RefreshCw, Database } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import type { ProfileDTO } from '../data/schema';
import { getXPRequiredForLevel } from '../data/schema';

export function DebugPanel({ refreshKey }: { refreshKey: number }) {
  const { user, accessToken } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [debugData, setDebugData] = useState<{
    profile: ProfileDTO | null;
    historyLength: number;
    questsLength: number;
    lastSync: string;
  } | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchDebugData = async () => {
    if (!accessToken || !user) return;
    setLoading(true);
    try {
      const [profileRes, historyRes, questsRes] = await Promise.all([
        fetch(`https://${projectId}.supabase.co/functions/v1/make-server-fa0e873c/profile`, {
          headers: { 'Authorization': `Bearer ${accessToken}` }
        }),
        fetch(`https://${projectId}.supabase.co/functions/v1/make-server-fa0e873c/workouts/history`, {
          headers: { 'Authorization': `Bearer ${accessToken}` }
        }),
        fetch(`https://${projectId}.supabase.co/functions/v1/make-server-fa0e873c/quests`, {
          headers: { 'Authorization': `Bearer ${accessToken}` }
        })
      ]);

      const profile = await profileRes.json();
      const history = await historyRes.json();
      const quests = await questsRes.json();

      setDebugData({
        profile: profile.error ? null : profile,
        historyLength: Array.isArray(history) ? history.length : 0,
        questsLength: Array.isArray(quests) ? quests.length : 0,
        lastSync: new Date().toLocaleTimeString(),
      });
    } catch (err) {
      console.error("Failed to fetch debug data:", err);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (isOpen) {
      fetchDebugData();
    }
  }, [isOpen, refreshKey, accessToken]);

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-4 right-4 bg-card/80 backdrop-blur border border-primary/50 text-primary p-3 rounded-full shadow-[0_0_15px_rgba(0,212,255,0.3)] hover:bg-primary/20 transition-all z-50"
        title="Open Developer Debug Panel"
      >
        <Bug className="w-5 h-5" />
      </button>
    );
  }

  return (
    <Card className="fixed bottom-4 right-4 w-80 bg-card/95 backdrop-blur border-primary/50 shadow-[0_0_30px_rgba(0,212,255,0.2)] z-50 overflow-hidden font-mono text-xs">
      <CardHeader className="p-3 border-b border-primary/20 bg-primary/10 flex flex-row items-center justify-between space-y-0">
        <CardTitle className="text-sm flex items-center gap-2 text-primary uppercase tracking-widest">
          <Database className="w-4 h-4" /> System Debug
        </CardTitle>
        <div className="flex gap-2">
          <button onClick={fetchDebugData} className={`${loading ? 'animate-spin' : ''} text-primary hover:text-cyan-400`}>
            <RefreshCw className="w-4 h-4" />
          </button>
          <button onClick={() => setIsOpen(false)} className="text-primary hover:text-red-400">
            <X className="w-4 h-4" />
          </button>
        </div>
      </CardHeader>
      <CardContent className="p-4 space-y-3 text-muted-foreground">
        <div className="flex justify-between border-b border-border/50 pb-1">
          <span className="text-primary/70">User ID</span>
          <span className="truncate max-w-[150px]">{user?.id}</span>
        </div>
        <div className="flex justify-between border-b border-border/50 pb-1">
          <span className="text-primary/70">Email</span>
          <span className="truncate max-w-[150px]">{user?.email}</span>
        </div>
        
        {debugData?.profile ? (
          <>
            <div className="flex justify-between border-b border-border/50 pb-1">
              <span className="text-primary/70">Onboarding Completed</span>
              <span className={debugData.profile.onboarded ? "text-green-400" : "text-red-400"}>
                {String(debugData.profile.onboarded)}
              </span>
            </div>
            <div className="flex justify-between border-b border-border/50 pb-1">
              <span className="text-primary/70">Current Route</span>
              <span className="text-cyan-400">{window.location.pathname}</span>
            </div>
            <div className="flex justify-between border-b border-border/50 pb-1">
              <span className="text-primary/70">Current Screen</span>
              <span className="text-cyan-400">
                {debugData.profile.onboarded ? 'Dashboard (Onboarding Hidden)' : 'Awakening Assessment (Should be visible)'}
              </span>
            </div>
            <div className="flex justify-between border-b border-border/50 pb-1">
              <span className="text-primary/70">Level</span>
              <span className="text-cyan-400">{debugData.profile.level}</span>
            </div>
            <div className="flex justify-between border-b border-border/50 pb-1">
              <span className="text-primary/70">XP</span>
              <span className="text-orange-400">{debugData.profile.xp} / {getXPRequiredForLevel(debugData.profile.level)}</span>
            </div>
          </>
        ) : (
          <div className="text-red-400 text-center py-1">Profile Not Initialized</div>
        )}

        <div className="flex justify-between border-b border-border/50 pb-1">
          <span className="text-primary/70">Workouts Logged</span>
          <span className="text-green-400">{debugData?.historyLength || 0}</span>
        </div>
        <div className="flex justify-between border-b border-border/50 pb-1">
          <span className="text-primary/70">Active Quests</span>
          <span className="text-purple-400">{debugData?.questsLength || 0}</span>
        </div>
        <div className="flex justify-between pt-1">
          <span className="text-primary/70">Last Sync</span>
          <span>{debugData?.lastSync || 'Never'}</span>
        </div>
      </CardContent>
    </Card>
  );
}
