export const YEAR_OF_STUDY_OPTIONS = [
  "1st Year",
  "2nd Year",
  "3rd Year",
  "4th Year",
  "Final Year / Recent Grad",
] as const;

export type YearOfStudy = (typeof YEAR_OF_STUDY_OPTIONS)[number];

export interface StudentProfile {
  yearOfStudy: YearOfStudy;
  department: string;
  interests: string;
  skills: string;
}

export interface CareerPath {
  rank: number;
  title: string;
  reason: string;
  isBestMatch: boolean;
}

export interface SkillMatrixRow {
  careerTitle: string;
  coreSkills: string[];
  toolsAndTech: string[];
  beginnerProject: string;
}

export interface RoadmapWeek {
  weekNumber: number;
  title: string;
  goal: string;
  tasks: string[];
}

export interface CareerPlanResponse {
  profileSummary: {
    yearOfStudy: string;
    department: string;
  };
  topPaths: CareerPath[];
  skillsMatrix: SkillMatrixRow[];
  thirtyDayPlan: {
    targetCareer: string;
    overview: string;
    weeks: RoadmapWeek[];
  };
  resumeTip: {
    headline: string;
    advice: string;
  };
}

export interface ComparisonRow {
  criterion: string;
  careerAValue: string;
  careerBValue: string;
}

export interface CompareCareersResponse {
  careerA: string;
  careerB: string;
  summary: string;
  rows: ComparisonRow[];
}
