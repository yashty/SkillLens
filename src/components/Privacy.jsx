import { useState } from 'react';

// Keep this in step with what the code does: storage.js, routes/api.js, lib/ai.js and the server logs.
const OPERATOR = import.meta.env.VITE_OPERATOR_NAME || 'the operator of this site';
const CONTACT = import.meta.env.VITE_PRIVACY_CONTACT;

const clearBrowserData = () =>
  Object.keys(localStorage)
    .filter((key) => key.startsWith('skilllens_'))
    .forEach((key) => localStorage.removeItem(key));

export default function Privacy() {
  const [cleared, setCleared] = useState(false);

  return (
    <div className="app-container onboarding">
      <main className="glass-card legal">
        <a href="#">← Back to SkillLens</a>
        <h1>Privacy</h1>
        <p>This explains what SkillLens, run by {OPERATOR}, does with your information. There are no accounts.</p>

        <h3>Your resume</h3>
        <p>
          PDF and text files are read in your browser; the file is not uploaded. When you choose to analyze, the text
          is sent to our server, compared with job posting skills, and not saved there. A copy of the text and the
          results stays in your browser until you clear it.
        </p>

        <h3>Career advisor</h3>
        <p>
          Your question, your selected filters and the names of skills missing from your resume are sent to our
          server. When AI answers are turned on, these are passed to Google&apos;s Gemini API to write the reply, and
          Google handles them under its own terms. Your resume text is not sent to Google. Avoid putting personal
          details in questions.
        </p>

        <h3>Kept in your browser</h3>
        <p>
          Your filters, current page, resume text, analysis results and roadmap progress are kept in local storage.
          SkillLens does not set cookies or use analytics or advertising trackers.
        </p>

        <h3>Server logs</h3>
        <p>
          Requests are logged with your IP address, browser details, the address requested (including filter choices)
          and the time, to run and protect the service. Resume text and advisor questions are not written to these
          logs. IP addresses are also held briefly in memory to limit request rates.
        </p>

        <h3>Other services</h3>
        <p>
          Fonts are loaded from Google Fonts, so Google receives your IP address when the page loads. Links to job
          postings and learning resources open other sites with their own policies.
        </p>

        <h3>Your choices</h3>
        <p>You can remove everything SkillLens has stored in this browser at any time.</p>
        <button
          className="btn btn-secondary"
          onClick={() => {
            clearBrowserData();
            setCleared(true);
          }}
        >
          Delete my data from this browser
        </button>
        {cleared && <p role="status">Deleted.</p>}
        {CONTACT && <p>Questions or requests: <a href={`mailto:${CONTACT}`}>{CONTACT}</a></p>}
      </main>
    </div>
  );
}
