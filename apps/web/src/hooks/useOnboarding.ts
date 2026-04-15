import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  CreatePlayerInput,
  DifficultyPreference,
  TeeBoxPreference,
} from '@golf-sim/shared';

export type OnboardingPayload = {
  name: string;
  nationality: string;
  handicapIndex: number;
  preferredTeeBox: TeeBoxPreference;
  homeCoursePar: number | null;
  difficultyPreference: DifficultyPreference;
};

const STORAGE_KEY = 'golf-sim:onboarding:v1';
const TOTAL_STEPS = 5;

const defaultPayload: OnboardingPayload = {
  name: '',
  nationality: '',
  handicapIndex: 12.0,
  preferredTeeBox: 'championship',
  homeCoursePar: null,
  difficultyPreference: 'grinder',
};

function loadPersisted(): OnboardingPayload {
  if (typeof window === 'undefined') return defaultPayload;
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultPayload;
    const parsed = JSON.parse(raw) as Partial<OnboardingPayload>;
    return { ...defaultPayload, ...parsed };
  } catch {
    return defaultPayload;
  }
}

export function toCreateInput(p: OnboardingPayload): CreatePlayerInput {
  const nationality = p.nationality.trim();
  return {
    name: p.name.trim(),
    nationality: nationality.length === 3 ? nationality.toUpperCase() : undefined,
    handicapIndex: Math.round(p.handicapIndex * 10) / 10,
    preferredTeeBox: p.preferredTeeBox,
    difficultyPreference: p.difficultyPreference,
    homeCoursePar: p.homeCoursePar,
  };
}

export function useOnboarding() {
  const [step, setStep] = useState(1);
  const [payload, setPayloadState] = useState<OnboardingPayload>(() => loadPersisted());
  const firstRender = useRef(true);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    try {
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // sessionStorage can fail in private windows; ignore
    }
  }, [payload]);

  const setPayload = useCallback((patch: Partial<OnboardingPayload>) => {
    setPayloadState((prev) => ({ ...prev, ...patch }));
  }, []);

  const next = useCallback(() => {
    setStep((s) => Math.min(TOTAL_STEPS, s + 1));
  }, []);

  const back = useCallback(() => {
    setStep((s) => Math.max(1, s - 1));
  }, []);

  const reset = useCallback(() => {
    try {
      window.sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    setPayloadState(defaultPayload);
    setStep(1);
  }, []);

  return { step, setStep, payload, setPayload, next, back, reset, totalSteps: TOTAL_STEPS };
}
