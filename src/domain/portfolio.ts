export type Project = {
  id: string;
  title: string;
  summary: string;
  tech: string[];
  active?: boolean;
  url?: string;
  androidUrl?: string;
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
