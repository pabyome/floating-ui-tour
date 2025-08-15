// App.jsx
import React from "react";
import { useFloatingTour, FloatingTourPopover } from "./useFloatingTour";

export default function App() {
  const initialSteps = [
    {
      target: "#step1",
      title: "Step 1",
      content: "This is the first step of the tour",
      placement: "bottom",
    },
    {
      target: "#step2",
      title: "Step 2",
      content: "This is the second step",
      placement: "right",
    },
    {
      target: "#step3",
      title: "Step 3",
      content: () => <div>You can even render JSX here!</div>,
      placement: "top",
    },
  ];

  const tour = useFloatingTour(initialSteps);

  return (
    <div style={{ padding: "2rem" }}>
      <h1>React Floating Tour Example</h1>

      <button onClick={() => tour.start()}>Start Tour</button>

      <div
        id="step1"
        style={{ margin: "2rem 0", padding: "1rem", background: "#eee" }}
      >
        Step 1 Target
      </div>
      <div
        id="step2"
        style={{ margin: "2rem 0", padding: "1rem", background: "#ddd" }}
      >
        Step 2 Target
      </div>
      <div
        id="step3"
        style={{ margin: "2rem 0", padding: "1rem", background: "#ccc" }}
      >
        Step 3 Target
      </div>

      <FloatingTourPopover
        step={tour.state.currentStep}
        onNext={tour.next}
        onPrev={tour.prev}
        onClose={tour.end}
      />
    </div>
  );
}
