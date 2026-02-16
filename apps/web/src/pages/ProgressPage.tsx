import { Card, CardContent } from '@/components/ui/card';
import { useSessions } from '@/api';

/**
 * Placeholder page for progress tracking.
 * Full list/calendar views coming in Phase 4.
 */
export function ProgressPage() {
  const { data: sessions = [], isLoading } = useSessions();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-center animate-fade-in">
          <div className="text-4xl mb-3">📊</div>
          <p className="text-[var(--paws-text-secondary)]">Loading progress...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in-up">
      <h2 className="text-xl font-bold text-[var(--paws-text-primary)]">
        Progress
      </h2>

      {sessions.length === 0 ? (
        <Card className="hover:-translate-y-0">
          <CardContent className="p-6 text-center">
            <p className="text-3xl mb-3">📊</p>
            <p className="font-semibold text-[var(--paws-text-primary)] mb-1">
              No sessions yet
            </p>
            <p className="text-sm text-[var(--paws-text-secondary)]">
              Complete your first training session to see progress
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {sessions.map((session) => (
            <Card key={session.id} className="hover:-translate-y-0">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-[var(--paws-text-primary)]">
                      {session.soundName}
                    </p>
                    <p className="text-sm text-[var(--paws-text-secondary)]">
                      Session {session.sessionNumber} • {session.actualVolume}% vol • {session.durationCompleted} min
                    </p>
                    <p className="text-xs text-[var(--paws-text-secondary)] mt-0.5">
                      📅 {new Date(session.timestamp).toLocaleDateString()}
                    </p>
                    {session.behavioralNotes && (
                      <p className="text-xs text-[var(--paws-text-secondary)] mt-1 italic truncate max-w-[250px]">
                        "{session.behavioralNotes}"
                      </p>
                    )}
                  </div>
                  <span className="text-xl">
                    {session.fullSessionCompleted ? '✅' : '⚠️'}
                  </span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
