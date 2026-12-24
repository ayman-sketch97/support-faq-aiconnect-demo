// Optional SDK path. This file is not imported when the offline preview or its tests run.
import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { AiConnect } from '@tensorpass/aiconnect';
import { AiConnectProvider, useAiChat, useAiConnect } from '@tensorpass/aiconnect-react';
import '@tensorpass/aiconnect-react/styles.css';
import './style.css';
import { supportToolSource } from './support-tools.mjs';

const client = new AiConnect({
  siteKey: import.meta.env.VITE_TENSORPASS_SITE_KEY || undefined,
  freeAnswers: false,
});

const system = [
  'You answer questions about the fictional Sample Workspace demo only.',
  'Use search_faq before answering a product question. Answer using the returned article and cite the article ID.',
  'If search_faq returns unanswered, say the demo help center does not answer the question. Never invent a policy.',
  'Draft a handoff only when the visitor asks. Use draft_support_handoff and say nothing was sent.',
  'Do not solicit credentials, financial information, or personal details. Explain that this product and its policies are fictional.',
].join(' ');

function Chat() {
  const { openPicker } = useAiConnect();
  const { answering, turns, send, stop, reset, busy, error } = useAiChat({ system, tools: supportToolSource });
  const [question, setQuestion] = useState('');
  const [submitError, setSubmitError] = useState('');

  async function ask(event) {
    event.preventDefault();
    const trimmed = question.trim();
    if (!answering || busy || trimmed.length < 3) return;
    setQuestion('');
    setSubmitError('');
    try { await send(trimmed); }
    catch { setSubmitError('The question could not be sent. Check your connection and try again.'); }
  }

  return (
    <main className="shell">
      <header className="hero">
        <div className="badge">Optional AI Connect mode</div>
        <h1>Sample Workspace support</h1>
        <p>Made-up workspace and policies. This mode sends your question to the AI provider you connect. Use fictional details.</p>
      </header>
      <section className="panel" aria-labelledby="live-title">
        <h2 id="live-title">Support chat</h2>
        {answering ? (
          <form onSubmit={ask}>
            <label htmlFor="live-question">Your question</label>
            <div className="controls">
              <input id="live-question" autoComplete="off" value={question} maxLength={180} onChange={(e) => setQuestion(e.target.value)} placeholder="How do I export a CSV?" />
              <button className="primary" type="submit" disabled={busy || question.trim().length < 3}>Ask</button>
              {busy && <button className="secondary" type="button" onClick={stop}>Stop</button>}
            </div>
          </form>
        ) : (
          <button className="primary" type="button" onClick={openPicker}>Connect an AI account</button>
        )}
        <div aria-live="polite">
          {turns.map((turn, i) => (
            <article className="chat-turn" key={i}>
              <p className="question-bubble">{turn.question}</p>
              {turn.answer && <p className="chat-answer">{turn.answer}</p>}
              {turn.tools?.length > 0 && <details>
                <summary>See the tool results</summary>
                <pre>{JSON.stringify(turn.tools.map(({ call, result }) => ({ tool: call.name, result })), null, 2)}</pre>
              </details>}
            </article>
          ))}
        </div>
        {(error || submitError) && <p className="notice" role="alert">{error || submitError}</p>}
        {turns.length > 0 && <button className="secondary" type="button" onClick={() => { reset(); setSubmitError(''); }}>Clear chat</button>}
      </section>
      <footer>For a no-account walkthrough, run the separate offline preview.</footer>
    </main>
  );
}

createRoot(document.getElementById('root')).render(
  <AiConnectProvider client={client}>
    <Chat />
  </AiConnectProvider>,
);
