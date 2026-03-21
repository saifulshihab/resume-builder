"use client";

import { createContext, useContext, useReducer, type ReactNode } from "react";
import type { Education, Experience, ResumeData, SkillGroup } from "@/types/resume";

const DEFAULT_RESUME: ResumeData = {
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
      id: "1",
      company: "TechCorp Inc.",
      position: "Senior Software Engineer",
      startDate: "2021-03",
      endDate: "",
      current: true,
      description:
        "Led development of a microservices architecture serving 2M+ users. Mentored a team of 5 engineers. Reduced API response time by 40% through performance optimizations.",
    },
    {
      id: "2",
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
      id: "1",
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
      id: "1",
      category: "Languages",
      items: "TypeScript, JavaScript, Python, Go, SQL",
    },
    {
      id: "2",
      category: "Frameworks",
      items: "React, Next.js, Node.js, Express, Tailwind CSS",
    },
    {
      id: "3",
      category: "Tools & Cloud",
      items: "AWS, Docker, Kubernetes, PostgreSQL, Redis, Git",
    },
  ],
};

type Action =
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

function resumeReducer(state: ResumeData, action: Action): ResumeData {
  switch (action.type) {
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
            id: Date.now().toString(),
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
            id: Date.now().toString(),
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
        skills: [...state.skills, { id: Date.now().toString(), category: "", items: "" }],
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

interface ResumeContextValue {
  resume: ResumeData;
  dispatch: React.Dispatch<Action>;
}

const ResumeContext = createContext<ResumeContextValue | null>(null);

export function ResumeProvider({ children }: { children: ReactNode }) {
  const [resume, dispatch] = useReducer(resumeReducer, DEFAULT_RESUME);
  return <ResumeContext.Provider value={{ resume, dispatch }}>{children}</ResumeContext.Provider>;
}

export function useResume() {
  const ctx = useContext(ResumeContext);
  if (!ctx) throw new Error("useResume must be used within a ResumeProvider");
  return ctx;
}
