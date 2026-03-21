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
      <div className="grid grid-cols-2 gap-4">
        <div className="col-span-2 space-y-1.5">
          <Label htmlFor="name">Full Name</Label>
          <Input
            id="name"
            value={personalInfo.name}
            onChange={handleChange("name")}
            placeholder="Alex Johnson"
          />
        </div>
        <div className="col-span-2 space-y-1.5">
          <Label htmlFor="title">Professional Title</Label>
          <Input
            id="title"
            value={personalInfo.title}
            onChange={handleChange("title")}
            placeholder="Senior Software Engineer"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            value={personalInfo.email}
            onChange={handleChange("email")}
            placeholder="you@email.com"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="phone">Phone</Label>
          <Input
            id="phone"
            value={personalInfo.phone}
            onChange={handleChange("phone")}
            placeholder="+1 (555) 000-0000"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="location">Location</Label>
          <Input
            id="location"
            value={personalInfo.location}
            onChange={handleChange("location")}
            placeholder="City, State"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="website">Website</Label>
          <Input
            id="website"
            value={personalInfo.website}
            onChange={handleChange("website")}
            placeholder="yoursite.com"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="linkedin">LinkedIn</Label>
          <Input
            id="linkedin"
            value={personalInfo.linkedin}
            onChange={handleChange("linkedin")}
            placeholder="linkedin.com/in/you"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="github">GitHub</Label>
          <Input
            id="github"
            value={personalInfo.github}
            onChange={handleChange("github")}
            placeholder="github.com/you"
          />
        </div>
      </div>
    </div>
  );
}
