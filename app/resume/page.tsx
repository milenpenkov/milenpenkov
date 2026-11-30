import type { Metadata } from "next";
import { ButtonLink, Container } from "@/components/ui";
import { PrintButton } from "@/features/resume/print-button";
import { ResumeDocument } from "@/features/resume/resume-document";
import { content, RESUME_VERSION, resumePdfName } from "@/lib/content";

export const metadata: Metadata = {
  title: "Résumé",
  description: `Résumé of ${content.profile.name}, ${content.profile.headline}.`,
  alternates: { canonical: "/resume" },
};

export default function ResumePage() {
  return (
    <div className="bg-sunk/60 py-10 print:bg-white print:py-0">
      <Container className="no-print mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-serif text-2xl font-semibold">Résumé</p>
          <p className="text-sm text-muted">Version {RESUME_VERSION} · US Letter or A4 · selectable text, single column</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <ButtonLink href={`/${resumePdfName}`} download prefetch={false}>Download PDF</ButtonLink>
          <ButtonLink href={`/${resumePdfName.replace(".pdf", "-A4.pdf")}`} variant="secondary" download prefetch={false}>A4 PDF</ButtonLink>
          <PrintButton />
        </div>
      </Container>
      <div className="px-3 sm:px-6 print:px-0">
        <ResumeDocument />
      </div>
    </div>
  );
}
