import { newId } from "@/lib/resume-format";
import type { Education, Experience, ResumeData, SkillGroup } from "@/types/resume";

export const SAMPLE_RESUME: ResumeData = {
  personalInfo: {
    name: "Alex Johnson",
    title: "Senior Software Engineer",
    email: "alex.johnson@email.com",
    phone: "+1 (555) 123-4567",
    location: "San Francisco, CA",
    website: "alexjohnson.dev",
    linkedin: "linkedin.com/in/alexjohnson",
    github: "github.com/alexjohnson",
  },
  summary:
    "Passionate software engineer with 6+ years of experience building scalable web applications. Proven track record of delivering high-quality products in fast-paced environments. Strong expertise in React, Node.js, and cloud technologies.",
  experience: [
    {
      id: "sample-exp-1",
      company: "TechCorp Inc.",
      position: "Senior Software Engineer",
      startDate: "2021-03",
      endDate: "",
      current: true,
      description:
        "- Led development of a microservices architecture serving 2M+ users.\n- Mentored a team of 5 engineers.\n- Reduced API response time by 40% through performance optimizations.",
    },
    {
      id: "sample-exp-2",
      company: "StartupXYZ",
      position: "Software Engineer",
      startDate: "2018-06",
      endDate: "2021-02",
      current: false,
      description:
        "Built and maintained full-stack features using React and Node.js. Implemented CI/CD pipelines that reduced deployment time by 60%.",
    },
  ],
  education: [
    {
      id: "sample-edu-1",
      school: "University of California, Berkeley",
      degree: "Bachelor of Science",
      field: "Computer Science",
      startDate: "2014-09",
      endDate: "2018-05",
      gpa: "3.8",
    },
  ],
  skills: [
    {
      id: "sample-skill-1",
      category: "Languages",
      items: "TypeScript, JavaScript, Python, Go, SQL",
    },
    {
      id: "sample-skill-2",
      category: "Frameworks",
      items: "React, Next.js, Node.js, Express, Tailwind CSS",
    },
    {
      id: "sample-skill-3",
      category: "Tools & Cloud",
      items: "AWS, Docker, Kubernetes, PostgreSQL, Redis, Git",
    },
  ],
};

export const EMPTY_RESUME: ResumeData = {
  personalInfo: {
    name: "",
    title: "",
    email: "",
    phone: "",
    location: "",
    website: "",
    linkedin: "",
    github: "",
  },
  summary: "",
  experience: [],
  education: [],
  skills: [],
};

export type ResumeAction =
  | { type: "LOAD"; payload: ResumeData }
  | { type: "RESET_TO_SAMPLE" }
  | { type: "CLEAR_ALL" }
  | { type: "UPDATE_PERSONAL_INFO"; payload: Partial<ResumeData["personalInfo"]> }
  | { type: "UPDATE_SUMMARY"; payload: string }
  | { type: "ADD_EXPERIENCE" }
  | { type: "UPDATE_EXPERIENCE"; payload: { id: string; data: Partial<Experience> } }
  | { type: "REMOVE_EXPERIENCE"; payload: string }
  | { type: "ADD_EDUCATION" }
  | { type: "UPDATE_EDUCATION"; payload: { id: string; data: Partial<Education> } }
  | { type: "REMOVE_EDUCATION"; payload: string }
  | { type: "ADD_SKILL_GROUP" }
  | { type: "UPDATE_SKILL_GROUP"; payload: { id: string; data: Partial<SkillGroup> } }
  | { type: "REMOVE_SKILL_GROUP"; payload: string };

export function resumeReducer(state: ResumeData, action: ResumeAction): ResumeData {
  switch (action.type) {
    case "LOAD":
      return action.payload;
    case "RESET_TO_SAMPLE":
      return SAMPLE_RESUME;
    case "CLEAR_ALL":
      return EMPTY_RESUME;
    case "UPDATE_PERSONAL_INFO":
      return { ...state, personalInfo: { ...state.personalInfo, ...action.payload } };
    case "UPDATE_SUMMARY":
      return { ...state, summary: action.payload };
    case "ADD_EXPERIENCE":
      return {
        ...state,
        experience: [
          ...state.experience,
          {
            id: newId(),
            company: "",
            position: "",
            startDate: "",
            endDate: "",
            current: false,
            description: "",
          },
        ],
      };
    case "UPDATE_EXPERIENCE":
      return {
        ...state,
        experience: state.experience.map((exp) =>
          exp.id === action.payload.id ? { ...exp, ...action.payload.data } : exp
        ),
      };
    case "REMOVE_EXPERIENCE":
      return {
        ...state,
        experience: state.experience.filter((exp) => exp.id !== action.payload),
      };
    case "ADD_EDUCATION":
      return {
        ...state,
        education: [
          ...state.education,
          {
            id: newId(),
            school: "",
            degree: "",
            field: "",
            startDate: "",
            endDate: "",
            gpa: "",
          },
        ],
      };
    case "UPDATE_EDUCATION":
      return {
        ...state,
        education: state.education.map((edu) =>
          edu.id === action.payload.id ? { ...edu, ...action.payload.data } : edu
        ),
      };
    case "REMOVE_EDUCATION":
      return {
        ...state,
        education: state.education.filter((edu) => edu.id !== action.payload),
      };
    case "ADD_SKILL_GROUP":
      return {
        ...state,
        skills: [...state.skills, { id: newId(), category: "", items: "" }],
      };
    case "UPDATE_SKILL_GROUP":
      return {
        ...state,
        skills: state.skills.map((sg) =>
          sg.id === action.payload.id ? { ...sg, ...action.payload.data } : sg
        ),
      };
    case "REMOVE_SKILL_GROUP":
      return {
        ...state,
        skills: state.skills.filter((sg) => sg.id !== action.payload),
      };
    default:
      return state;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function str(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function list<T>(value: unknown, map: (item: Record<string, unknown>) => T): T[] {
  return Array.isArray(value) ? value.filter(isRecord).map(map) : [];
}

/**
 * Validates data read from storage. Returns null when it is not a resume;
 * otherwise fills any missing or mistyped fields with empty values, so data
 * saved by an older version of the app still loads.
 */
export function parseResume(raw: unknown): ResumeData | null {
  if (!isRecord(raw) || !isRecord(raw.personalInfo)) return null;
  const info = raw.personalInfo;
  return {
    personalInfo: {
      name: str(info.name),
      title: str(info.title),
      email: str(info.email),
      phone: str(info.phone),
      location: str(info.location),
      website: str(info.website),
      linkedin: str(info.linkedin),
      github: str(info.github),
    },
    summary: str(raw.summary),
    experience: list(raw.experience, (e) => ({
      id: str(e.id) || newId(),
      company: str(e.company),
      position: str(e.position),
      startDate: str(e.startDate),
      endDate: str(e.endDate),
      current: e.current === true,
      description: str(e.description),
    })),
    education: list(raw.education, (e) => ({
      id: str(e.id) || newId(),
      school: str(e.school),
      degree: str(e.degree),
      field: str(e.field),
      startDate: str(e.startDate),
      endDate: str(e.endDate),
      gpa: str(e.gpa),
    })),
    skills: list(raw.skills, (s) => ({
      id: str(s.id) || newId(),
      category: str(s.category),
      items: str(s.items),
    })),
  };
}
