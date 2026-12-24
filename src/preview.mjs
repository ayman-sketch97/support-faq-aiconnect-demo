import { names, runSupportTool } from './support-tools.mjs';

const $ = (id) => document.getElementById(id);
const result = $('result');
const draft = $('draft');
const feedback = $('feedback');
const question = $('question');
const draftButton = $('draft-button');
let lastSearch = null;

function el(tag, text, className) {
  const element = document.createElement(tag);
  if (text) element.textContent = text;
  if (className) element.className = className;
  return element;
}

function showTrace(handoff = null) {
  const trace = [{ tool: names.search, result: lastSearch }];
  if (handoff) trace.push({ tool: names.draft, result: handoff });
  $('trace').textContent = JSON.stringify(trace, null, 2);
  $('details').hidden = false;
}

function ask(text) {
  feedback.hidden = true;
  question.removeAttribute('aria-invalid');
  result.replaceChildren();
  draft.replaceChildren();
  draftButton.hidden = true;
  $('details').hidden = true;
  lastSearch = null;
  try {
    lastSearch = runSupportTool(names.search, { question: text });
  } catch (error) {
    feedback.textContent = error.message;
    feedback.hidden = false;
    question.setAttribute('aria-invalid', 'true');
    return;
  }
  const caption = el('p', 'YOU ASKED', 'eyebrow');
  result.append(caption, el('p', text, 'question-bubble'));
  if (lastSearch.status === 'matched') {
    const { title, answer, id } = lastSearch.article;
    result.append(el('h3', title), el('p', answer), el('p', `Demo help center · ${id}`, 'source'));
  } else {
    result.append(el('h3', 'No matching FAQ'), el('p', 'The demo help center does not cover that question. Instead of guessing, you can prepare a handoff to support.'));
  }
  draftButton.hidden = false;
  showTrace();
}

for (const button of document.querySelectorAll('[data-question]')) {
  button.addEventListener('click', () => {
    question.value = button.dataset.question;
    ask(question.value);
  });
}
$('question-form').addEventListener('submit', (event) => {
  event.preventDefault();
  ask(question.value.trim());
});
draftButton.addEventListener('click', () => {
  if (!lastSearch) return;
  const topic = lastSearch.status === 'matched' ? lastSearch.article.topic : 'unanswered';
  const handoff = runSupportTool(names.draft, { topic });
  const box = el('div', '', 'draft');
  box.append(el('h3', 'Handoff draft · not sent'), el('p', handoff.body, 'draft-body'));
  draft.replaceChildren(box);
  showTrace(handoff);
});

// Open with a complete example while leaving the form empty for the next question.
ask('My invite expired. What should I do?');
