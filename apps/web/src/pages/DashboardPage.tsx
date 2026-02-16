import { Link } from 'react-router';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useSounds, useRecentSessions, useDashboardStats } from '@/api';

export function DashboardPage() {
  const { data: sounds = [], isLoading: soundsLoading } = useSounds();
  const { data: recentSessions = [], isLoading: sessionsLoading } = useRecentSessions(3);
  const { data: stats } = useDashboardStats();

  const streak = stats?.streak ?? 0;
  const isLoading = soundsLoading || sessionsLoading;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-center animate-fade-in">
          <div className="text-4xl mb-3">🐾</div>
          <p className="text-[var(--paws-text-secondary)]">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in-up">
      {/* Streak Card */}
      <Card className="bg-gradient-to-r from-[var(--paws-purple)]/10 to-[var(--paws-orange)]/10 border-[var(--paws-purple-light)]">
        <CardContent className="p-5 text-center">
          <p className="text-sm text-[var(--paws-text-secondary)] mb-1">
            Training Streak 🔥
          </p>
          <p className="text-4xl font-bold text-[var(--paws-text-primary)] animate-count-up">
            {streak} {streak === 1 ? 'day' : 'days'}
          </p>
          <p className="text-sm text-[var(--paws-text-secondary)] mt-1">
            {streak > 0 ? '⭐ Keep it up!' : 'Start training to build your streak!'}
          </p>
        </CardContent>
      </Card>

      {/* Recent Sessions */}
      {recentSessions.length > 0 && (
        <section>
          <h2 className="text-lg font-bold text-[var(--paws-text-primary)] mb-3">
            Recent Sessions
          </h2>
          <div className="space-y-3">
            {recentSessions.map((session) => (
              <Card key={session.id} className="hover:-translate-y-0">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-[var(--paws-text-primary)]">
                        {session.soundName}
                      </p>
                      <p className="text-sm text-[var(--paws-text-secondary)]">
                        Session {session.sessionNumber} • {session.actualVolume}% vol
                      </p>
                      <p className="text-xs text-[var(--paws-text-secondary)] mt-0.5">
                        📅 {new Date(session.timestamp).toLocaleDateString()}
                      </p>
                    </div>
                    <span className="text-xl">
                      {session.fullSessionCompleted ? '✅' : '⚠️'}
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      )}

      {/* Empty state */}
      {sounds.length === 0 && (
        <Card className="hover:-translate-y-0">
          <CardContent className="p-6 text-center">
            <p className="text-3xl mb-3">🐶</p>
            <p className="font-semibold text-[var(--paws-text-primary)] mb-1">
              Welcome to PawsCalm!
            </p>
            <p className="text-sm text-[var(--paws-text-secondary)] mb-4">
              Add your first sound to start training your pup
            </p>
            <Link to="/sounds/new">
              <Button>🔊 Add Your First Sound</Button>
            </Link>
          </CardContent>
        </Card>
      )}

      {/* Quick actions */}
      {sounds.length > 0 && (
        <div className="space-y-3">
          <Link to="/sounds" className="block">
            <Button className="w-full" size="lg">
              ▶️ Start New Session
            </Button>
          </Link>
          <div className="flex gap-3">
            <Link to="/progress" className="flex-1">
              <Button variant="secondary" className="w-full">
                📊 View Progress
              </Button>
            </Link>
            <Link to="/sounds" className="flex-1">
              <Button variant="secondary" className="w-full">
                🔊 Manage Sounds
              </Button>
            </Link>
          </div>
        </div>
      )}

      {/* Decorative element */}
      <div className="text-right text-4xl opacity-30 select-none" aria-hidden="true">
        🐶
      </div>
    </div>
  );
}
