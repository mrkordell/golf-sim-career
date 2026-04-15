import type { Course } from '@golf-sim/shared';

import { Card } from '../../primitives/Card';

type CoursePanelProps = {
  course: Course;
};

export function CoursePanel({ course }: CoursePanelProps) {
  return (
    <Card>
      <p className="text-[11px] uppercase tracking-wider text-ink-tertiary">Course</p>
      <h2 className="text-xl font-semibold text-ink-primary mt-1">{course.name}</h2>
      <p className="text-sm text-ink-secondary tabular mt-1">
        Par {course.par}
        {course.yardage ? ` · ${course.yardage.toLocaleString()} yd` : ''}
        {' · '}
        Difficulty {course.difficultyRating.toFixed(1)}
      </p>
    </Card>
  );
}
