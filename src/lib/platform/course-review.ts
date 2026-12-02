import { previewEnabled } from "./preview-input";

export const NR601_REVIEW_PATH = "/app/courses/nr-601/review";

export function nr601ReviewEnabled() {
  return previewEnabled({
    ALMANAC_PLATFORM_PREVIEW: process.env.ALMANAC_NR601_REVIEW,
    CONTEXT: process.env.CONTEXT,
    NODE_ENV: process.env.NODE_ENV,
  });
}

type ReviewResource = {
  title: string;
  format: "Watch" | "Listen" | "Recall" | "Review";
  detail: string;
};

type ReviewSection = {
  id: string;
  label: string;
  topic: string;
  heading: string;
  description: string;
  action: string;
  outlineTitle: string;
  outline: readonly string[];
  resources: readonly ReviewResource[];
};

export type CourseReview = {
  title: string;
  code: string;
  cover: string;
  sections: readonly [ReviewSection, ...ReviewSection[]];
};

// Inventory metadata for design review. Keep source bytes, answer keys and private links in quarantine.
export const nr601Review: CourseReview = {
  title: "Geriatric primary care",
  code: "NR 601",
  cover: "/almanac-art/nr601-masthead.webp",
  sections: [
    {
      id: "midterm",
      label: "Midterm",
      topic: "Geriatric assessment",
      heading: "Start with geriatric assessment.",
      description: "Work through functional capacity, cognition and mood, and frailty.",
      action: "View assessment outline",
      outlineTitle: "Assessment outline",
      outline: ["Functional capacity", "Cognition and mood", "Physical resilience and frailty"],
      resources: [
        { format: "Watch", title: "Geriatric Assessment", detail: "Video" },
        { format: "Listen", title: "Comprehensive Assessment in Geriatric Primary Care", detail: "Audio" },
        { format: "Recall", title: "Midterm flashcards", detail: "60 cards" },
        { format: "Review", title: "Functional, cognitive and frailty screening", detail: "Visual guide" },
      ],
    },
    {
      id: "final",
      label: "Final",
      topic: "Clinical reasoning",
      heading: "Start with the Final orientation.",
      description: "Get oriented before moving into the clinical reasoning video series.",
      action: "View video outline",
      outlineTitle: "Final outline",
      outline: [
        "Orientation and therapeutic setup",
        "Risk–benefit and de-intensification",
        "Starting, stopping and shared decisions",
        "Delirium, dementia and depression",
        "Geriatric pharmacology",
        "Cardiopulmonary guidelines",
      ],
      resources: [
        { format: "Watch", title: "Orientation and therapeutic setup", detail: "Final video series · 4 min 15 sec" },
        { format: "Recall", title: "Final flashcards", detail: "50 cards across six units" },
        { format: "Review", title: "The Numbers That Get Tested", detail: "Quick reference" },
      ],
    },
  ],
};
