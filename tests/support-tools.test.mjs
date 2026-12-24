import assert from 'node:assert/strict';
import test from 'node:test';
import { names, runSupportTool, supportToolSource } from '../src/support-tools.mjs';

const ask = (question) => runSupportTool(names.search, { question });

test('expired invite returns the matching policy and source ID', () => {
  const answer = ask('My invite expired. What should I do?');
  assert.equal(answer.status, 'matched');
  assert.equal(answer.article.id, 'FAQ-101');
  assert.match(answer.article.answer, /only the newest link works/i);
  assert.equal(Object.hasOwn(answer.article, 'keywords'), false);
});

test('invoice and CSV questions reach distinct articles', () => {
  assert.equal(ask('Where is my invoice?').article.id, 'FAQ-102');
  assert.equal(ask('Can I export as CSV?').article.id, 'FAQ-103');
});

test('uncovered policy and mixed questions ask for a handoff, not a guess', () => {
  for (const question of ['Can I get a refund?', 'Can I cancel after exporting CSV?', 'Can I resend an invitation and export my data?', 'What is the weather today?']) {
    assert.deepEqual(ask(question), { status: 'unanswered' }, question);
  }
});

test('a draft carries a no-send boundary and never renders custom personal details', () => {
  const draft = runSupportTool(names.draft, { topic: 'unanswered' });
  assert.equal(draft.status, 'draft');
  assert.equal(draft.sent, false);
  assert.match(draft.body, /leave out passwords/i);
  assert.throws(() => runSupportTool(names.draft, { topic: 'billing', email: 'example@example.invalid' }), /expected topic only/i);
});

test('invalid fields and unknown tools are rejected', () => {
  for (const question of [false, '', '  a ', 'a'.repeat(181)]) assert.throws(() => ask(question), /3 and 180/);
  assert.throws(() => runSupportTool('send_message', {}), /unknown/i);
  assert.throws(() => runSupportTool(names.draft, { topic: 'constructor' }), /listed support topic/);
  assert.throws(() => runSupportTool(names.search, Object.create({ question: 'export' })), /expected question only/i);
});

test('the documented ToolSource shape returns definitions and the same serialized answers', async () => {
  const definitions = await supportToolSource.listTools();
  assert.deepEqual(definitions.map(({ name }) => name), Object.values(names));
  assert.equal(definitions[0].inputSchema.additionalProperties, false);
  definitions[0].name = 'other';
  assert.equal((await supportToolSource.listTools())[0].name, names.search);
  const result = await supportToolSource.callTool(names.search, { question: 'Where is my invoice?' });
  assert.deepEqual(JSON.parse(result), ask('Where is my invoice?'));
});
