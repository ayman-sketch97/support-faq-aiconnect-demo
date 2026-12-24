// Fictional help center. These tools read local fixture data and never send or save anything.
const articles = [
  {
    id: 'FAQ-101', topic: 'invitations', title: 'Expired workspace invitations',
    keywords: ['invite', 'invites', 'invitation', 'invitations', 'expired', 'expires'],
    answer: 'Ask a workspace admin to open Settings → Members → Pending invites and choose Resend. Only the newest link works. In this demo, invitation links expire after 24 hours.',
  },
  {
    id: 'FAQ-102', topic: 'billing', title: 'Download an invoice',
    keywords: ['invoice', 'invoices', 'receipt', 'receipts', 'billing'],
    answer: 'A workspace admin can open Settings → Billing → Invoices and select Download PDF next to the invoice. If Billing is not visible, check whether you have admin access.',
  },
  {
    id: 'FAQ-103', topic: 'exports', title: 'Export a project as CSV',
    keywords: ['export', 'exports', 'csv', 'spreadsheet'],
    answer: 'Open the project and choose More → Export CSV. The export includes the original column names and the rows in your current view. Clear filters first if you want every row.',
  },
];

const prompts = Object.freeze({
  invitations: 'Say whether an admin tried resending the invite and what the latest link displays.',
  billing: 'Say whether you can open the Billing section as an admin and which step fails.',
  exports: 'Say which export step fails and whether any project filters are on.',
  unanswered: 'Describe what you tried, what you expected, and what happened instead.',
});

export const names = Object.freeze({ search: 'search_faq', draft: 'draft_support_handoff' });
const definitions = [
  {
    name: names.search,
    description: 'Search the fictional Sample Workspace help center. Call before answering. An empty match is not permission to guess.',
    inputSchema: {
      type: 'object', additionalProperties: false,
      properties: { question: { type: 'string', minLength: 3, maxLength: 180 } },
      required: ['question'],
    },
  },
  {
    name: names.draft,
    description: 'Prepare a generic support handoff draft for review. It does not collect identifiers, open a ticket, or send a message.',
    inputSchema: {
      type: 'object', additionalProperties: false,
      properties: { topic: { type: 'string', enum: Object.keys(prompts) } },
      required: ['topic'],
    },
  },
];

const unsupported = /\b(refunds?|cancel|cancellation|charges?|payments?|extensions?|extend|exceptions?|warrant(?:y|ies)|sla|compensation|security|delete|deletion|sso|prices?|pricing)\b/i;

function searchFaq(question) {
  if (typeof question !== 'string' || question.trim().length < 3 || question.trim().length > 180) {
    throw new Error('Ask a question between 3 and 180 characters.');
  }
  if (unsupported.test(question)) return { status: 'unanswered' };
  const words = new Set(question.toLowerCase().match(/[a-z]+/g) ?? []);
  const matches = articles.filter(({ keywords }) => keywords.some((keyword) => words.has(keyword)));
  if (matches.length !== 1) return { status: 'unanswered' };
  const { keywords, ...article } = matches[0];
  return { status: 'matched', article };
}

function draftHandoff(topic) {
  if (typeof topic !== 'string' || !Object.hasOwn(prompts, topic)) throw new Error('Choose a listed support topic.');
  return {
    status: 'draft', sent: false, topic,
    body: `Sample Workspace support request (${topic === 'unanswered' ? 'general' : topic})\n${prompts[topic]}\nLeave out passwords, access codes, payment details, and private account information.`,
  };
}

export function runSupportTool(name, args) {
  if (!Object.values(names).includes(name)) throw new Error('Unknown demo tool.');
  if (!args || typeof args !== 'object' || Array.isArray(args)) throw new Error('Expected one tool argument.');
  const field = name === names.search ? 'question' : 'topic';
  if (Object.keys(args).length !== 1 || !Object.hasOwn(args, field)) throw new Error(`Expected ${field} only.`);
  return name === names.search ? searchFaq(args.question) : draftHandoff(args.topic);
}

// AI Connect uses the same tool definitions and outputs as the dependency-free preview.
export const supportToolSource = Object.freeze({
  async listTools() { return structuredClone(definitions); },
  async callTool(name, args) { return JSON.stringify(runSupportTool(name, args)); },
});
