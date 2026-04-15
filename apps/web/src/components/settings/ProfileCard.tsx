import { useEffect, useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import type { Player, TeeBoxPreference, DifficultyPreference } from '@golf-sim/shared';

import { useDashboardData } from '../../hooks/useDashboardData';
import { useUpdatePlayer } from '../../hooks/useUpdatePlayer';
import { Button } from '../primitives/Button';
import { Card } from '../primitives/Card';
import { HandicapSlider } from '../onboarding/HandicapSlider';
import { TeeBoxSegmented } from '../onboarding/TeeBoxSegmented';

const TEE_LABELS: Record<TeeBoxPreference, string> = {
  tips: 'Tips',
  championship: 'Championship',
  member: 'Member',
  forward: 'Forward',
};

const DIFFICULTY_LABELS: Record<DifficultyPreference, string> = {
  grinder: 'Grinder',
  contender: 'Contender',
  legend: 'Legend',
};

type RowProps = { label: string; value: string };

function Row({ label, value }: RowProps) {
  return (
    <div className="flex justify-between gap-4 py-2 border-b border-hairline last:border-b-0">
      <span className="text-xs uppercase tracking-[0.14em] text-ink-tertiary">
        {label}
      </span>
      <span className="text-sm text-ink-primary tabular">{value}</span>
    </div>
  );
}

type EditDialogProps = {
  player: Player;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

function EditDialog({ player, open, onOpenChange }: EditDialogProps) {
  const [name, setName] = useState(player.name);
  const [nationality, setNationality] = useState(player.nationality ?? '');
  const [handicap, setHandicap] = useState(player.handicapIndex);
  const [teeBox, setTeeBox] = useState<TeeBoxPreference>(player.preferredTeeBox);
  const [difficulty, setDifficulty] = useState<DifficultyPreference>(
    player.difficultyPreference,
  );
  const [homeCoursePar, setHomeCoursePar] = useState<number | null>(player.homeCoursePar);
  const [error, setError] = useState<string | null>(null);
  const mutation = useUpdatePlayer();

  // Re-sync if the upstream player data changes while the dialog is closed.
  useEffect(() => {
    if (!open) {
      setName(player.name);
      setNationality(player.nationality ?? '');
      setHandicap(player.handicapIndex);
      setTeeBox(player.preferredTeeBox);
      setDifficulty(player.difficultyPreference);
      setHomeCoursePar(player.homeCoursePar);
      setError(null);
    }
  }, [open, player]);

  async function handleSave() {
    setError(null);
    const trimmedName = name.trim();
    if (trimmedName.length < 1 || trimmedName.length > 60) {
      setError('Name must be 1–60 characters.');
      return;
    }
    const nat = nationality.trim();
    if (nat.length !== 0 && nat.length !== 3) {
      setError('Nationality must be a 3-letter code or blank.');
      return;
    }
    if (homeCoursePar !== null && (homeCoursePar < 60 || homeCoursePar > 80)) {
      setError('Home course par must be between 60 and 80.');
      return;
    }
    try {
      await mutation.mutateAsync({
        name: trimmedName,
        nationality: nat.length === 3 ? nat.toUpperCase() : null,
        handicapIndex: Math.round(handicap * 10) / 10,
        preferredTeeBox: teeBox,
        difficultyPreference: difficulty,
        homeCoursePar,
      });
      onOpenChange(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save.');
    }
  }

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-surface-0/75 backdrop-blur-sm z-40" />
        <Dialog.Content className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[92vw] max-w-lg max-h-[90vh] overflow-auto card-surface p-6 z-50 focus:outline-none">
          <Dialog.Title className="text-lg font-semibold text-ink-primary">
            Edit profile
          </Dialog.Title>
          <Dialog.Description className="text-sm text-ink-secondary mt-1">
            Changes save to your career immediately.
          </Dialog.Description>

          <div className="mt-5 grid gap-5">
            <label className="grid gap-1.5">
              <span className="text-xs uppercase tracking-[0.14em] text-ink-tertiary">
                Name
              </span>
              <input
                type="text"
                value={name}
                maxLength={60}
                onChange={(e) => setName(e.target.value)}
                className="focus-ring rounded-[10px] border border-hairline bg-surface-2 px-3 py-2.5 text-sm text-ink-primary"
              />
            </label>

            <label className="grid gap-1.5">
              <span className="text-xs uppercase tracking-[0.14em] text-ink-tertiary">
                Nationality
              </span>
              <input
                type="text"
                value={nationality}
                maxLength={3}
                onChange={(e) => setNationality(e.target.value.toUpperCase())}
                className="focus-ring tabular rounded-[10px] border border-hairline bg-surface-2 px-3 py-2.5 text-sm text-ink-primary w-28 uppercase"
                placeholder="USA"
              />
            </label>

            <div>
              <span className="text-xs uppercase tracking-[0.14em] text-ink-tertiary block mb-2">
                Handicap
              </span>
              <HandicapSlider value={handicap} onChange={setHandicap} />
            </div>

            <div>
              <span className="text-xs uppercase tracking-[0.14em] text-ink-tertiary block mb-2">
                Preferred tee box
              </span>
              <TeeBoxSegmented value={teeBox} onChange={setTeeBox} />
            </div>

            <div>
              <span className="text-xs uppercase tracking-[0.14em] text-ink-tertiary block mb-2">
                Difficulty
              </span>
              <div
                role="radiogroup"
                aria-label="Difficulty"
                className="inline-flex rounded-[10px] border border-hairline bg-surface-2 p-1"
              >
                {(Object.keys(DIFFICULTY_LABELS) as DifficultyPreference[]).map((d) => {
                  const selected = d === difficulty;
                  return (
                    <button
                      key={d}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => setDifficulty(d)}
                      className={`focus-ring px-3.5 py-2 text-xs font-medium rounded-[8px] transition-colors ${
                        selected
                          ? 'bg-brand-500 text-surface-0'
                          : 'text-ink-secondary hover:text-ink-primary'
                      }`}
                    >
                      {DIFFICULTY_LABELS[d]}
                    </button>
                  );
                })}
              </div>
            </div>

            <label className="grid gap-1.5">
              <span className="text-xs uppercase tracking-[0.14em] text-ink-tertiary">
                Home course par
              </span>
              <div className="flex items-center gap-3">
                <input
                  type="number"
                  min={60}
                  max={80}
                  disabled={homeCoursePar === null}
                  value={homeCoursePar ?? ''}
                  onChange={(e) =>
                    setHomeCoursePar(e.target.value === '' ? null : Number(e.target.value))
                  }
                  className="focus-ring tabular rounded-[10px] border border-hairline bg-surface-2 px-3 py-2.5 text-sm text-ink-primary w-24 disabled:opacity-50"
                />
                <label className="inline-flex items-center gap-2 text-sm text-ink-secondary cursor-pointer">
                  <input
                    type="checkbox"
                    checked={homeCoursePar === null}
                    onChange={(e) =>
                      setHomeCoursePar(e.target.checked ? null : 72)
                    }
                    className="focus-ring h-4 w-4 accent-brand-500"
                  />
                  None
                </label>
              </div>
            </label>
          </div>

          {error ? (
            <p className="text-sm text-signal-danger mt-4" role="alert">
              {error}
            </p>
          ) : null}

          <div className="mt-6 flex justify-end gap-2">
            <Dialog.Close asChild>
              <Button variant="ghost" disabled={mutation.isPending}>
                Cancel
              </Button>
            </Dialog.Close>
            <Button onClick={handleSave} disabled={mutation.isPending}>
              {mutation.isPending ? 'Saving…' : 'Save'}
            </Button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export function ProfileCard() {
  const { bootstrap } = useDashboardData();
  const player = bootstrap?.player ?? null;
  const [dialogOpen, setDialogOpen] = useState(false);

  return (
    <Card>
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-ink-primary">Your profile</h2>
          <p className="mt-1 text-sm text-ink-secondary">
            Handicap, tee box, and difficulty calibration.
          </p>
        </div>
        {player ? (
          <Button variant="secondary" onClick={() => setDialogOpen(true)}>
            Edit
          </Button>
        ) : null}
      </div>
      <div className="mt-4 grid gap-0">
        {player ? (
          <>
            <Row label="Name" value={player.name} />
            <Row label="Nationality" value={player.nationality ?? '—'} />
            <Row label="Handicap" value={player.handicapIndex.toFixed(1)} />
            <Row label="Preferred tee box" value={TEE_LABELS[player.preferredTeeBox]} />
            <Row label="Difficulty" value={DIFFICULTY_LABELS[player.difficultyPreference]} />
            <Row
              label="Home course par"
              value={player.homeCoursePar === null ? '—' : String(player.homeCoursePar)}
            />
          </>
        ) : (
          <p className="text-sm text-ink-tertiary py-2">Loading profile…</p>
        )}
      </div>
      {player ? (
        <EditDialog player={player} open={dialogOpen} onOpenChange={setDialogOpen} />
      ) : null}
    </Card>
  );
}
