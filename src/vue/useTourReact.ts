import { useRef, useState, useCallback } from "react";
import { TourController } from "../core/TourController";

import type {
  TourStepDefinition,
  TourOptions,
  TourStep,
  TourControllerPublic,
} from "../core/types";

export interface TourReactiveState {
  isActive: boolean;
  currentStepIndex: number;
  currentStep: TourStep | null;
  totalSteps: number;
}

export interface UseTourReturnType {
  state: TourReactiveState;
  defineSteps: (steps: TourStepDefinition[]) => void;
  start: (index?: number) => void;
  next: () => void;
  prev: () => void;
  jumpTo: (stepIdOrIndex: string | number) => void;
  end: () => void;
}

export function useTour(
  initialSteps: TourStepDefinition[] = [],
  options: TourOptions = {}
): UseTourReturnType {
  const tourInstanceRef = useRef<TourController | null>(null);

  const [state, setState] = useState<TourReactiveState>({
    isActive: false,
    currentStepIndex: -1,
    currentStep: null,
    totalSteps: 0,
  });

  if (!tourInstanceRef.current) {
    const mergedOptions: TourOptions = {
      ...options,
      onTourStart: (tour: TourControllerPublic) => {
        setState((prev) => ({
          ...prev,
          isActive: true,
          totalSteps: tour.steps.length,
        }));
        options.onTourStart?.(tour);
      },
      onTourEnd: (tour: TourControllerPublic) => {
        setState({
          isActive: false,
          currentStepIndex: -1,
          currentStep: null,
          totalSteps: 0,
        });
        options.onTourEnd?.(tour);
      },
      onStepChange: (newStep, oldStep, tour: TourControllerPublic) => {
        setState((prev) => ({
          ...prev,
          currentStepIndex: tour.currentStepIndex,
          currentStep: newStep,
          totalSteps: tour.steps.length,
        }));
        options.onStepChange?.(newStep, oldStep, tour);
      },
    };

    tourInstanceRef.current = new TourController(initialSteps, mergedOptions);

    // initialize state
    setState({
      isActive: tourInstanceRef.current.isActive,
      currentStepIndex: tourInstanceRef.current.currentStepIndex,
      currentStep:
        tourInstanceRef.current.currentStepIndex !== -1
          ? tourInstanceRef.current.steps[
              tourInstanceRef.current.currentStepIndex
            ]
          : null,
      totalSteps: tourInstanceRef.current.steps.length,
    });
  } else {
    // update options if instance exists
    tourInstanceRef.current.updateOptions(options);
    if (
      initialSteps.length > 0 ||
      (initialSteps.length === 0 && tourInstanceRef.current.steps.length > 0)
    ) {
      tourInstanceRef.current.defineSteps(initialSteps);
      setState((prev) => ({
        ...prev,
        totalSteps: tourInstanceRef.current!.steps.length,
      }));
    }
  }

  // public API
  const defineSteps = useCallback(
    (steps: TourStepDefinition[]) =>
      tourInstanceRef.current?.defineSteps(steps),
    []
  );

  const start = useCallback(
    (index?: number) => tourInstanceRef.current?.start(index),
    []
  );
  const next = useCallback(() => tourInstanceRef.current?.next(), []);
  const prev = useCallback(() => tourInstanceRef.current?.prev(), []);
  const end = useCallback(() => tourInstanceRef.current?.end(), []);
  const jumpTo = useCallback(
    (stepIdOrIndex: string | number) =>
      tourInstanceRef.current?.jumpTo(stepIdOrIndex),
    []
  );

  return {
    state,
    defineSteps,
    start,
    next,
    prev,
    jumpTo,
    end,
  };
}
