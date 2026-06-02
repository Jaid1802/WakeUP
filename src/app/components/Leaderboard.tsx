import { useEffect, useState } from 'react';
import { projectId, publicAnonKey } from '../../../utils/supabase/info';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Trophy, Medal, Award } from 'lucide-react';
import { Avatar, AvatarFallback } from './ui/avatar';

interface LeaderboardEntry {
  rank: number;
  username: string;
  level: number;
  xp: number;
  rankBadge: string;
}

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

const POSITION_ICONS: Record<number, any> = {
  1: Trophy,
  2: Medal,
  3: Award
};

export function Leaderboard() {
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchLeaderboard = async () => {
    try {
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-fa0e873c/leaderboard`, {
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`
        }
      });
      const data = await response.json();
      setLeaderboard(data);
    } catch (error) {
      console.error('Failed to fetch leaderboard:', error);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchLeaderboard();
    // Refresh every 30 seconds
    const interval = setInterval(fetchLeaderboard, 30000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return <div className="flex items-center justify-center h-64">Loading leaderboard...</div>;
  }

  return (
    <Card className="border-amber-500/30 bg-gradient-to-br from-card to-amber-500/5">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Trophy className="w-6 h-6 text-amber-500" />
          Hunter Rankings
        </CardTitle>
        <CardDescription>Top hunters across all levels</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {leaderboard.map((entry) => {
            const PositionIcon = POSITION_ICONS[entry.rank];
            const isTopThree = entry.rank <= 3;

            return (
              <div
                key={entry.rank}
                className={`flex items-center gap-4 p-4 rounded-lg transition-all ${
                  isTopThree
                    ? 'bg-gradient-to-r from-amber-500/20 to-transparent border border-amber-500/30'
                    : 'bg-background/50 hover:bg-background/80'
                }`}
              >
                <div className="flex items-center justify-center w-10 h-10">
                  {PositionIcon ? (
                    <PositionIcon
                      className={`w-6 h-6 ${
                        entry.rank === 1
                          ? 'text-amber-500'
                          : entry.rank === 2
                          ? 'text-gray-400'
                          : 'text-orange-600'
                      }`}
                    />
                  ) : (
                    <span className="text-xl font-bold text-muted-foreground">
                      #{entry.rank}
                    </span>
                  )}
                </div>

                <Avatar className="w-12 h-12 border-2 border-primary/30">
                  <AvatarFallback className="bg-primary/20 text-primary font-bold">
                    {entry.username.substring(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>

                <div className="flex-1 min-w-0">
                  <p className="font-semibold truncate">{entry.username}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge
                      className={`${RANK_COLORS[entry.rankBadge]} text-white text-xs`}
                      variant="default"
                    >
                      {entry.rankBadge}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      Level {entry.level}
                    </span>
                  </div>
                </div>

                <div className="text-right">
                  <p className="text-sm font-medium text-muted-foreground">Total XP</p>
                  <p className="text-lg font-bold text-primary">
                    {entry.xp.toLocaleString()}
                  </p>
                </div>
              </div>
            );
          })}

          {leaderboard.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              <Trophy className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No hunters yet. Be the first to awaken!</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
