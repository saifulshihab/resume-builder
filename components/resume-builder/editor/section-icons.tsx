import {
  AlignLeft,
  BadgeCheck,
  Briefcase,
  FolderGit2,
  GraduationCap,
  Languages,
  Shapes,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import type { SectionType } from "@/types/resume";

export const SECTION_ICONS: Record<SectionType, LucideIcon> = {
  summary: AlignLeft,
  experience: Briefcase,
  education: GraduationCap,
  skills: Wrench,
  projects: FolderGit2,
  certifications: BadgeCheck,
  languages: Languages,
  custom: Shapes,
};
