import React from "react";
import { useTour } from "./src/vue/useTourReact"; 
import { TourStepDefinition } from "./src/core/types";





export const TourDemo: React.FC = () => {
  const tourSteps: TourStepDefinition[] = [
    {
      target: "#feature1-btn",
      title: "Feature One",
      content:
        "This button shows details for the first feature. Click it to learn more!",
      placement: "bottom-start",
    },
    {
      target: "#feature2-area",
      title: "The Second Feature Area",
      content: "Here you can find information and controls for Feature 2.",
      placement: "right",
      offsetValue: 15,
    },
    {
      target: "#feature3-btn",
      title: "Nested Feature Three",
      content: "This is a sub-feature within Feature 2. It is super important.",
      placement: "top-end",
      onBeforeShow: (step, index) => {
        console.log(`About to show step ${index + 1}: ${step.title}`);
      },
      onAfterShow: (step) => console.log(`${step.title} is now visible!`),
    },
    {
      target: "h1",
      title: "Application Title",
      content: "This is the main title of our awesome application.",
      placement: "bottom",
    },
  ];

  const {
    state: tourState,
    start,
    next,
    end,
  } = useTour(tourSteps, {
    defaultPlacement: "bottom",
  });

  const showDetails = (featureId: string) => {
    alert(`Showing details for ${featureId}`);
  };

  return (
    <div style={{ padding: "20px" }}>
      <h1>My Awesome App</h1>
      <p>
        <button id="feature1-btn" onClick={() => showDetails("feature1")}>
          Feature 1
        </button>{" "}
        Welcome to this application. We have some cool features.
      </p>

      <div
        id="feature2-area"
        style={{ marginTop: 20, padding: 10, border: "1px solid blue" }}
      >
        This is Feature 2. It does amazing things!
        <button id="feature3-btn" style={{ marginLeft: 50 }}>
          Inner Feature 3
        </button>
      </div>

      <div style={{ marginTop: 30 }}>
        <button onClick={() => start()}>Start Tour</button>
        {tourState.isActive && (
          <button onClick={() => next()}>Next Step</button>
        )}
        {tourState.isActive && <button onClick={() => end()}>Stop Tour</button>}
      </div>

      {tourState.isActive && (
        <p style={{ marginTop: 20 }}>
          Current Step:{" "}
          {tourState.currentStep?.title || tourState.currentStepIndex + 1} of{" "}
          {tourState.totalSteps}
        </p>
      )}
    </div>
  );
};
