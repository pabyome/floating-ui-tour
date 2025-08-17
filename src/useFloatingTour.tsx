
// useFloatingTour.ts
import React, { useState, useCallback, useRef, useEffect } from "react";
import {
  computePosition,
  offset,
  flip,
  shift,
  arrow,
  autoUpdate,
} from "@floating-ui/dom";

// ✅ Tour step interface
export interface TourStepDefinition {
  target: string | HTMLElement;
  title?: string;
  content: React.ReactNode | (() => React.ReactNode);
  placement?: any;
  offsetValue?: number;
  onBeforeShow?: (step: TourStepDefinition, index: number) => void;
  onAfterShow?: (step: TourStepDefinition, index: number) => void;
}

// Hooks to manage tour state
export function useFloatingTour(initialSteps: TourStepDefinition[] = []) {
  const [steps, setSteps] = useState(initialSteps);
  const [currentStepIndex, setCurrentStepIndex] = useState(-1);
  const [isActive, setIsActive] = useState(false);

  const start = useCallback((startIndex = 0) => {
    if (!steps.length) return;
    setCurrentStepIndex(startIndex);
    setIsActive(true);
  }, [steps]);

  const next = useCallback(() => {
    setCurrentStepIndex((i) => {
      if (i < steps.length - 1) return i + 1;
      setIsActive(false);
      return -1;
    });
  }, [steps.length]);

  const prev = useCallback(() => {
    setCurrentStepIndex((i) => (i > 0 ? i - 1 : i));
  }, []);

  const end = useCallback(() => {
    setCurrentStepIndex(-1);
    setIsActive(false);
  }, []);

  return {
    state: {
      steps,
      currentStepIndex,
      currentStep: steps[currentStepIndex] || null,
      totalSteps: steps.length,
      isActive,
    },
    setSteps,
    start,
    next,
    prev,
    end,
  };
}

// floating ui component that renders popover to the next target
export function FloatingTourPopover({
  step,
  onNext,
  onPrev,
  onClose,
}: {
  step: TourStepDefinition | null;
  onNext: () => void;
  onPrev: () => void;
  onClose: () => void;
}) {
  // reference to the popover and arrow dom elements
  const popoverRef = useRef<HTMLDivElement>(null);
  const arrowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!step) return;

    const targetEl =
      typeof step.target === "string"
        ? document.querySelector(step.target)
        : step.target;

    if (!targetEl || !popoverRef.current) return;

    // update position function: using composite position to cxalculate exact popover coordinates.

    const updatePosition = () => {
      computePosition(targetEl, popoverRef.current!, {
        placement: step.placement || "bottom",
        middleware: [
          offset(step.offsetValue ?? 10),
          flip(),
          shift({ padding: 5 }),
          arrow({ element: arrowRef.current! }),
        ],
      }).then(({ x, y, placement, middlewareData }) => {
        Object.assign(popoverRef.current!.style, {
          left: `${x}px`,
          top: `${y}px`,
          position: "absolute",
        });

        //arrow position: position the small arrow to point at the target

        const { x: arrowX, y: arrowY } = middlewareData.arrow || {};
        if (arrowRef.current) {
          Object.assign(arrowRef.current.style, {
            left: arrowX != null ? `${arrowX}px` : "",
            top: arrowY != null ? `${arrowY}px` : "",
            position: "absolute",
            width: "12px",
            height: "12px",
            background: "white",
            transform: "rotate(45deg)",
            boxShadow: "0 0 2px rgba(0,0,0,0.1)",
          });

          // ✅ Handle staticSide safely
          const staticSide = {
            top: "bottom",
            right: "left",
            bottom: "top",
            left: "right",
          }[placement.split("-")[0]];

          if (staticSide) {
            (arrowRef.current.style as any)[staticSide] = "-6px";
          }
        }
      });
    };

    // to automatically update ppsition on scroll, rezise and DOM changes

    const cleanup = autoUpdate(targetEl, popoverRef.current!, updatePosition);
    return () => cleanup();
  }, [step]);

  if (!step) return null;

  return (
    <div
      ref={popoverRef}
      style={{
        background: "white",
        padding: "1rem",
        borderRadius: "6px",
        boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
        zIndex: 9999,
        maxWidth: 300,
      }}
    >
      {step.title && <h3 style={{ margin: 0 }}>{step.title}</h3>}
      <div style={{ marginBottom: "1rem" }}>
        {typeof step.content === "function" ? step.content() : step.content}
      </div>
      <div style={{ display: "flex", gap: "0.5rem" }}>
        <button onClick={onPrev}>Prev</button>
        <button onClick={onNext}>Next</button>
        <button onClick={onClose}>Close</button>
      </div>
      <div ref={arrowRef} />
    </div>
  );
}



// export interface TourStepDefinition{
//   target: string | HTMLElement;
//   title?: string;
//   content: React.ReactNode | (() => React.ReactNode)
//   placement?: any;
//   onBeforeShow?: (step: TourStepDefinition, index: number) => void;
//   onAfterShow?: (step: TourStepDefinition, index: number) => void;
// }

// // hooks

// export function useFloatingTour(initialSteps: TourStepDefinition[] = []) {
//   const [steps, setSteps] = React.useState(initialSteps)
//   const [currentStepIndex, setCurrentStepIndex] = React.useState(-1) // -1 means its non active
//   const [isActive, setIsActive] = React.useState(flase);

//   const start = useCallback((startIndex = 0) => {
//     if (!steps.length) {
//       setCurrentStepIndex(startIndex)
//       setIsActive(true)
//     }
//   }, [steps])


//   const next = useCallback(() => {
//     setCurrentStepIndex((i) => {
//       if (i < steps.length - 1) return i + 1;
//       setIsActive(false)
//       return -1
//     })
//   }, [steps.length])


//   const prev = useCallback(() => {
//     setCurrentStepIndex((i) => (i > 0 ? i -1 : i))
//   }, [])


//   const end = useCallback(() => {
//     setCurrentStepIndex(-1);
//     setIsActive(false)
//   }, [])


//   // in the same function: Return objects
//   return {
//     state: {
//       steps,
//       currentStepIndex,
//       currentStep: steps[currentStepIndex] || null,
//       totalSteps: steps.length,
//       isActive,
//     },
//     setSteps, // to change toursteps if needed
//     start,
//     next,
//     prev,
//     end,
//   }

// }


// // floating ui component that renders popover to the next target

// export function FloatingTourPopover({
//   step,
//   onNext,
//   onPrev,
//   onClose,
// }: {
//   step: TourStepDefinition | null;
//   onNext: () => void;
//   onPrev: () => void;
//   onClose: () => void;
//   }) { }


// // reference to the popover and arrow dom elements

// const popoverRef = useRef<HTMLDivElement>(null);
// const arrowRef = useRef<HTMLDivElement>(null);

// // positioning effect: to find target element returns early is step is non or dosent retyrn anything

// useEffect(() => {
//   if (!step) return;

//   const targetEl =
//     typeof step.target === "string"
//       ? document.querySelector(step.target)
//       : step.target;
  
//   if (!targetEl || !popoverRef.current) return;
  
// })

// // update position function: using composite position to cxalculate exact popover coordinates.

// const updatePosition = () => {
//   computePosition(targetEl, popoverRef.current, {
//     placement: step.placement || "bottom",
//     middleware: [
//       offset(step.offsetValue ?? 10),
//       flip(),
//       shift({ padding: 5 }),
//       arrow({element:arrowRef.current!})
      
//     ]
//   }).then(({ x, y, placement, middlewareData }) => {
//     object.assign(popoverRef.current!.style, {
//       left: `${x}px`,
//       top: `${y}px`,
//       position: "absolute"
//     })
//   })


//   //arrow position: position the small arrow to point at the target

//   const { x: arrowX, y: arrowY } = middlewareData.arrow || {};
//   if (arrowRef.current) {
//     object.assign(arrowRef.current!.style, {
//       left: arrowX = null ? `${arrowX}px` : "",
//       top: arrowY = null ? `${arrowY}px` : "",
//       position: "absolute",
//       width: "12px"
//       height: "12px"
//       background: "white",
//       transform: "rotate(45deg)",
//       boxshadow: "0 0 2px rgba(0,0,0,0.1)",
//     })

//     const staticSide = {
//       top: "bottom"
//       right: "left",
//       left: "right",
//       bottom: "top",
//     }[autoPlacement.split("_")[0]]

//     if (staticSide) {
//       (arrowRef.current.style as any)[staticSide] = "-6px"
//     }
//   }

//   const cleanUp = autoUpdate(targetEl, popoverRef.current!, updatePosition);
// return () => cleanUp()

// },

// to automatically update ppsition on scroll, rezise and DOM changes


