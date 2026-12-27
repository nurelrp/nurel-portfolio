/** With a video, `src` is its poster. */
export type Shot = { src: string; caption: string; width: number; height: number; video?: string };

export type Project = {
  id: string;
  title: string;
  /** One line for the list of projects. */
  short: string;
  summary: string;
  kind: string;
  tech: string[];
  active?: boolean;
  url?: string;
  androidUrl?: string;
  /** The web version has its own icon and can be added to the iPhone Home Screen. */
  iphone?: boolean;
  features: { title: string; text: string }[];
  shots: Shot[];
  video?: string;
};

export type ResumeEntry = { title: string; text: string };
export type ContactLink = { label: string; value: string; url: string };

export type Profile = {
  firstName: string;
  lastName: string;
  intro: string;
  resume: ResumeEntry[];
  contacts: ContactLink[];
};

export type Service = { id: "app" | "site" | "game"; title: string; text: string };
export type Step = { title: string; text: string };
export type Offer = { services: Service[]; steps: Step[] };
