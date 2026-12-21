/**
 * Shown on the landing page and published as FAQPage structured data, so the
 * visible text and the JSON-LD always match (search engines require that).
 */
export const FAQS: { question: string; answer: string }[] = [
  {
    question: "Is Resume Builder really free?",
    answer:
      "Yes. Every feature is free, with no watermarks, no limits on downloads and no premium tier. The project is open source.",
  },
  {
    question: "Do I need to create an account?",
    answer: "No. Open the builder and start typing. There is no sign-up, email or password.",
  },
  {
    question: "Where is my resume stored?",
    answer:
      "Only in your own browser, on your device. Its content is never uploaded to a server. Clearing your browser data removes it, and it won't appear in another browser or device. To keep a copy or move it, choose “Save as file” in the builder's menu and open that file later with “Open file”.",
  },
  {
    question: "Can I keep different versions of my resume for different jobs?",
    answer:
      "Yes. Use the resume menu at the top of the builder to create a new resume, duplicate one to tailor it for a job, rename it and switch between them. All of them stay in your browser.",
  },
  {
    question: "Can AI tailor my resume to a job posting?",
    answer:
      "Yes, with the AI you already use. In the builder, choose “Tailor to a job with AI…”: paste the job posting, copy the prompt into ChatGPT, Claude, Gemini or any AI chat, and paste its answer back. In Claude, ChatGPT and other assistants that support connectors, you can instead add Resume Builder as a custom connector (the address is shown in that dialog) and just ask it to tailor your resume. Either way the AI is told to use only facts from your resume, and the result opens as a new resume next to your original, or replaces a resume you pick. Your resume goes only to the AI you choose; Resume Builder doesn't store it or run any AI itself.",
  },
  {
    question: "I don't have a resume yet. Can an AI help me write one?",
    answer:
      "Yes, if your AI assistant supports connectors, as Claude and ChatGPT do. Add Resume Builder as a custom connector (the address is shown in the builder's “Tailor to a job with AI…” dialog) and ask it to build your resume. It asks about your jobs, education and skills, writes the resume only from your answers, and gives you a link that opens it in the builder, where you can change anything.",
  },
  {
    question: "How do I download my resume as a PDF?",
    answer:
      "Click “Download PDF” and choose “Save as PDF” in the print dialog. The PDF contains real, selectable text on A4 or US Letter pages (choose it in the Design tab).",
  },
  {
    question: "Will my resume pass applicant tracking systems (ATS)?",
    answer:
      "All three templates (Classic, Compact and Modern) are clean single-column layouts, and the PDF contains real text rather than an image, which is what applicant tracking systems need to read it.",
  },
  {
    question: "Can I add my own sections or change their order?",
    answer:
      "Yes. Add sections such as projects, certifications, languages or a custom section, rename or hide them, and drag sections and entries into any order.",
  },
];
