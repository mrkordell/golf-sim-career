import type { Course } from '@golf-sim/shared';

import { Card } from '../../primitives/Card';
import { ScoreValue } from '../../primitives/ScoreValue';

type CourseTileProps = {
  course: Course;
  priorRounds: Array<number | null>;
};

export function CourseTile({ course, priorRounds }: CourseTileProps) {
  return (
    <Card>
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <p className="text-[11px] uppercase tracking-wider text-ink-tertiary">Course</p>
          <h3 className="text-lg font-semibold text-ink-primary mt-1">{course.name}</h3>
          <p className="text-sm text-ink-secondary tabular mt-1">
            Par {course.par}
            {course.yardage ? ` · ${course.yardage.toLocaleString()} yd` : ''}
          </p>
        </div>
        <div className="flex gap-2">
          {priorRounds.map((round, index) => (
            <div
              key={index}
              className="rounded-[10px] bg-surface-2 border border-hairline px-3 py-2 text-center"
            >
              <p className="text-[10px] uppercase tracking-wider text-ink-tertiary">
                R{index + 1}
              </p>
              <ScoreValue
                value={round === null ? null : round - course.par}
                className="text-sm"
              />
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}
