/** With a video, `src` is its poster; `from` is the second where the video starts. */
export type Shot = { src: string; caption: string; width: number; height: number; video?: string; from?: number };

/** How the project looks on the 3D phone: colours of the light and the screens that change while scrolling. */
export type Show = {
  base: string;
  glow: string;
  /** An app: its screen is swiped in, without turning the phone over. */
  app?: boolean;
  /** The phone lies on its side. */
  wide?: boolean;
  /** The picture fills the whole screen, cutting its sides. */
  fill?: boolean;
  /** Shorter title for the list. */
  label?: string;
  beats: { src: string; text: string; from?: number }[];
};

export type Project = {
  id: string;
  title: string;
  /** One line for the list of projects. */
  short: string;
  summary: string;
  kind: string;
  tech: string[];
  active?: boolean;
  /** Shown on the 3D phone; the others are in the grid below it. */
  featured?: boolean;
  url?: string;
  androidUrl?: string;
  /** The web version has its own icon and can be added to the iPhone Home Screen. */
  iphone?: boolean;
  features: { title: string; text: string }[];
  shots: Shot[];
  show: Show;
  video?: string;
};

export type ResumeEntry = { title: string; text: string };
export type ContactLink = { label: string; value: string; url: string };

export type Profile = {
  firstName: string;
  lastName: string;
  role: string;
  intro: string;
  resume: ResumeEntry[];
  contacts: ContactLink[];
};

/** `example` is a real project that shows the service. */
export type Service = { id: "app" | "site" | "game"; title: string; text: string; example: { project: string; title: string; shot: Shot } };
export type Step = { title: string; text: string };
export type Offer = { services: Service[]; steps: Step[] };
