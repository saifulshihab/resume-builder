"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useResume } from "@/context/resume-context";

export function PersonalInfoSection() {
  const { resume, dispatch } = useResume();
  const { personalInfo } = resume;

  const handleChange =
    (field: keyof typeof personalInfo) => (e: React.ChangeEvent<HTMLInputElement>) => {
      dispatch({ type: "UPDATE_PERSONAL_INFO", payload: { [field]: e.target.value } });
    };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="personal-name">Full Name</Label>
          <Input
            id="personal-name"
            value={personalInfo.name}
            onChange={handleChange("name")}
            placeholder="Alex Johnson"
          />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="personal-title">Professional Title</Label>
          <Input
            id="personal-title"
            value={personalInfo.title}
            onChange={handleChange("title")}
            placeholder="Senior Software Engineer"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="personal-email">Email</Label>
          <Input
            id="personal-email"
            type="email"
            value={personalInfo.email}
            onChange={handleChange("email")}
            placeholder="you@email.com"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="personal-phone">Phone</Label>
          <Input
            id="personal-phone"
            value={personalInfo.phone}
            onChange={handleChange("phone")}
            placeholder="+1 (555) 000-0000"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="personal-location">Location</Label>
          <Input
            id="personal-location"
            value={personalInfo.location}
            onChange={handleChange("location")}
            placeholder="City, State"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="personal-website">Website</Label>
          <Input
            id="personal-website"
            value={personalInfo.website}
            onChange={handleChange("website")}
            placeholder="yoursite.com"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="personal-linkedin">LinkedIn</Label>
          <Input
            id="personal-linkedin"
            value={personalInfo.linkedin}
            onChange={handleChange("linkedin")}
            placeholder="linkedin.com/in/you"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="personal-github">GitHub</Label>
          <Input
            id="personal-github"
            value={personalInfo.github}
            onChange={handleChange("github")}
            placeholder="github.com/you"
          />
        </div>
      </div>
    </div>
  );
}
