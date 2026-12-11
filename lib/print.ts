/**
 * Opens the browser's print dialog for the resume ("Save as PDF").
 * Browsers use the document title as the default PDF file name, so it is
 * set to the person's name for the duration of the print.
 */
export function printResume(name: string) {
  const previousTitle = document.title;
  const trimmed = name.trim();
  document.title = trimmed ? `${trimmed} - Resume` : "Resume";
  window.addEventListener("afterprint", () => (document.title = previousTitle), { once: true });
  window.print();
}
