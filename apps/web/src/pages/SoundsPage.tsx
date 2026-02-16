import { useState, useMemo } from 'react';
import { Link } from 'react-router';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useSounds } from '@/api';
import { SOUND_CATEGORIES, CATEGORY_EMOJI_DEFAULTS, type SoundCategory } from '@/lib/types';

export function SoundsPage() {
  const { data: sounds = [], isLoading } = useSounds();

  // Filters
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<SoundCategory | 'All'>('All');

  const filteredSounds = useMemo(() => {
    let list = sounds;

    // Category filter
    if (selectedCategory !== 'All') {
      list = list.filter((s) => s.category === selectedCategory);
    }

    // Search filter
    const q = search.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.category.toLowerCase().includes(q)
      );
    }

    return list;
  }, [sounds, selectedCategory, search]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-center animate-fade-in">
          <div className="text-4xl mb-3">🔊</div>
          <p className="text-[var(--paws-text-secondary)]">Loading sounds...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5 animate-fade-in-up">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-[var(--paws-text-primary)]">
          Sound Library
        </h2>
        <Link to="/sounds/new">
          <Button size="sm">+ Add Sound</Button>
        </Link>
      </div>

      {/* Search + filter (only show when sounds exist) */}
      {sounds.length > 0 && (
        <div className="space-y-3">
          {/* Search */}
          <Input
            placeholder="🔍 Search sounds…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          {/* Category pills */}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedCategory('All')}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-all duration-150 border-2 ${
                selectedCategory === 'All'
                  ? 'bg-[var(--paws-purple)] text-white border-[var(--paws-purple)]'
                  : 'bg-white text-[var(--paws-text-secondary)] border-[var(--paws-border)] hover:border-[var(--paws-purple)]'
              }`}
            >
              All
            </button>
            {SOUND_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-all duration-150 border-2 ${
                  selectedCategory === cat
                    ? 'bg-[var(--paws-purple)] text-white border-[var(--paws-purple)]'
                    : 'bg-white text-[var(--paws-text-secondary)] border-[var(--paws-border)] hover:border-[var(--paws-purple)]'
                }`}
              >
                {CATEGORY_EMOJI_DEFAULTS[cat]} {cat}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Empty state — no sounds yet */}
      {sounds.length === 0 ? (
        <Card className="hover:-translate-y-0">
          <CardContent className="p-6 text-center">
            <p className="text-3xl mb-3">🎵</p>
            <p className="font-semibold text-[var(--paws-text-primary)] mb-1">
              No sounds yet
            </p>
            <p className="text-sm text-[var(--paws-text-secondary)] mb-4">
              Record your first trigger sound to begin training
            </p>
            <Link to="/sounds/new">
              <Button>🎙️ Record a Sound</Button>
            </Link>
          </CardContent>
        </Card>
      ) : filteredSounds.length === 0 ? (
        /* Filters matched nothing */
        <Card className="hover:-translate-y-0">
          <CardContent className="p-6 text-center">
            <p className="text-3xl mb-3">🔍</p>
            <p className="font-semibold text-[var(--paws-text-primary)] mb-1">
              No matches
            </p>
            <p className="text-sm text-[var(--paws-text-secondary)]">
              Try a different search or category
            </p>
          </CardContent>
        </Card>
      ) : (
        /* Sound list */
        <div className="space-y-3">
          {filteredSounds.map((sound) => (
            <Link key={sound.id} to={`/sounds/${sound.id}`}>
              <Card className="cursor-pointer">
                <CardContent className="p-4 flex items-center gap-3">
                  <span className="text-2xl">{sound.emoji}</span>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-[var(--paws-text-primary)] truncate">
                      {sound.name}
                    </p>
                    <p className="text-sm text-[var(--paws-text-secondary)]">
                      {sound.category} • {Math.round(sound.duration)}s
                    </p>
                  </div>
                  <span className="text-[var(--paws-text-secondary)]">→</span>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
