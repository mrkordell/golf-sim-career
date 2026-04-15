import type { Course, RoundSetup } from '@golf-sim/shared';

import { SetupRow } from './SetupRow';

type GSProSetupTableProps = {
  course: Course;
  setup: RoundSetup;
};

function formatWind(setup: RoundSetup): string {
  const { windSpeedMin, windSpeedMax, windDirection } = setup;
  if (windSpeedMin === windSpeedMax) {
    return `${windSpeedMin} mph ${windDirection}`;
  }
  return `${windSpeedMin}-${windSpeedMax} mph ${windDirection}`;
}

function titleCase(value: string): string {
  return value
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export function GSProSetupTable({ course, setup }: GSProSetupTableProps) {
  const teeBoxLabel = course.yardage ? `${course.yardage.toLocaleString()} yd` : 'Championship';

  return (
    <dl className="flex flex-col divide-y divide-hairline/60">
      <SetupRow label="Course">{course.gsproCourseName ?? course.name}</SetupRow>
      <SetupRow label="Tee Box">{teeBoxLabel}</SetupRow>
      <SetupRow label="Wind">{formatWind(setup)}</SetupRow>
      <SetupRow label="Green Speed">
        {titleCase(setup.greenSpeed)} · {setup.greenSpeedStimp} stimp
      </SetupRow>
      <SetupRow label="Firmness">{titleCase(setup.firmness)}</SetupRow>
      <SetupRow label="Pin Position">{setup.pinPositionLabel}</SetupRow>
    </dl>
  );
}
