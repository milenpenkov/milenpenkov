import type { Metadata } from "next";
import { Container, PageHeader, TextLink } from "@/components/ui";
import { Chat } from "@/features/assistant/chat";

export const metadata: Metadata = { title: "Assistant", description: "Ask an AI assistant about Milen's documented experience, skills and projects.", alternates: { canonical: "/assistant" } };

export default function AssistantPage() {
  return (
    <>
      <PageHeader eyebrow="Assistant" title="Ask about my work" lede={<>An AI assistant grounded in this site&apos;s public content. You never need it to find information: everything is also on the <TextLink href="/projects">projects</TextLink>, <TextLink href="/experience">experience</TextLink> and <TextLink href="/resume">résumé</TextLink> pages.</>} />
      <Container className="py-10">
        <noscript>
          <p className="mb-4 rounded-lg border border-line p-4 text-sm">The assistant needs JavaScript. All information is available on the other pages of this site.</p>
        </noscript>
        <Chat />
        <p className="mt-6 text-sm text-muted">
          For agents: the same facts are available through a read-only MCP server at <code className="font-mono">/api/mcp</code>. See <TextLink href="/projects/portfolio-assistant">how it works</TextLink>.
        </p>
      </Container>
    </>
  );
}
