/**
 * The prose on `/about` that isn't derived from `content/`.
 *
 * Two reasons it lives here rather than inline in the page. The FAQ answers are
 * rendered twice—once as visible text, once inside `FAQPage` markup—and a
 * question whose visible answer and marked-up answer disagree is worse than no
 * markup at all. And the specialization notes are keyed to `skills.json` group
 * names, so keeping them next to each other makes a renamed group obvious.
 *
 * A note is optional. A group with nothing worth saying renders its tags alone
 * rather than getting a sentence written to fill the slot.
 */

/** Keyed by `group` in `content/data/skills.json`. Unmatched keys render nothing. */
export const SKILL_GROUP_NOTES: Record<string, string> = {
  Languages:
    'TypeScript wherever it is allowed. C# came with the .NET work at the end of 2024, and I write it daily now.',
  Frontend:
    'Where most of my production work has been. React and Next.js on live client platforms, with Redux only where state genuinely earns it. The React 16 migration onto Next.js is the piece I would point at first.',
  Mobile:
    'React Native clients built against the same API contracts the web platforms use, so the two do not drift apart.',
  Backend:
    'Two stacks, both in production. Node and Express over MongoDB is where I started; ASP.NET Core with Sitecore followed in December 2024 on the tourism platform, and Umbraco in mid-2026.',
  Data: 'Relational schemas in SQL Server, document schemas in MongoDB. The PostgreSQL and PL/pgSQL come from a university distributed-database project, where the partitioning logic lives in the database instead of the application.',
  'AI & tooling':
    "Madadgar's agent pipeline and this site, written with Claude Code, are where the AI work shows; LLMs and RAG are what I am learning now. In production: Azure App Service and CDN, with pipelines on Azure DevOps and GitHub Actions. Vitest on this site, Jest on client work.",
};

export type Faq = { question: string; answer: string };

/**
 * Questions phrased the way a visitor would ask them, answered in the first
 * person the rest of the site uses.
 *
 * Third-person answers extract more cleanly in the abstract, but a page that
 * refers to its own author as "he" reads as written by someone else, and the
 * `Person` graph already tells a crawler whose page this is. Specificity is what
 * makes an answer quotable—naming the stack, the dates, and the numbers—not
 * grammatical person.
 */
export const FAQS: readonly Faq[] = [
  {
    question: 'What do you actually build?',
    answer:
      'Web and mobile platforms, end to end. That means the content model and the API on the server, and the React, Next.js or React Native client that consumes it. Three of the case studies on this site are public-sector work delivered through Technyx Systems.',
  },
  {
    question: "What's your backend stack?",
    answer:
      'Two of them. Node.js with Express over MongoDB, and ASP.NET Core with Sitecore and Umbraco as headless CMSs over Microsoft SQL Server. The Node side came first. The .NET side started in December 2024 with Sitecore on the tourism platform, and Umbraco followed in mid-2026.',
  },
  {
    question: 'Do you have real .NET, Sitecore, and Umbraco experience?',
    answer:
      'Yes. Since December 2024 I have built Sitecore templates, renderings, and data templates for a tourism platform, served to its website and native apps through the Layout Service. On Umbraco I have designed 10+ custom document types and the REST API controllers that serve them, and deployed the result to Azure App Service with CDN. Three live platforms run on this work.',
  },
  {
    question: 'How long have you been working?',
    answer:
      'Since July 2024 at Technyx Systems, starting as an intern and moving to full time in January 2025. Before that, three months on the server side at Square Tech in 2024. I finished a B.S. in Computer Science at the University of Karachi in December 2025.',
  },
  {
    question: 'Have you contributed to open source?',
    answer:
      "Yes. Two of my pull requests are merged into Astryx, Meta's open-source design system, in November 2026. One loads the Selector's mobile bottom sheet only when it is about to open, which takes 4 KB of JavaScript off first paint. The other stops a bottom sheet closing when a press starts inside it and ends on the backdrop.",
  },
  {
    question: 'Do you work with AI?',
    answer:
      'Yes, and most of my learning goes there now. Madadgar, a hackathon build, runs an eight-agent pipeline from a typed request to a simulated booking, and this site is built with Claude Code. I am studying LLMs and retrieval-augmented generation (RAG), and I am open to AI engineering and forward-deployed roles.',
  },
  {
    question: 'Are you open to remote work?',
    answer:
      'Yes, remote or in Karachi. I am open to software engineering, AI engineering, and forward-deployed roles now, and the fastest way to start a conversation is email.',
  },
];
