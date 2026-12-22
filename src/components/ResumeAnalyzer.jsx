import { useState } from 'react';
import { AlertCircle, CheckCircle2, Upload } from 'lucide-react';
import { api } from '../api';

const SAMPLES = {
  backend: 'Sample Person - Backend Developer\n\nSKILLS\nJavaScript, Python, Node.js, Express, MongoDB, Git, Docker\n\nEXPERIENCE\n- Built REST APIs with Node.js and Express.',
  frontend: 'Sample Person - Frontend Developer\n\nSKILLS\nHTML, CSS, JavaScript, React, Webpack, Git\n\nEXPERIENCE\n- Built interfaces in React and integrated REST APIs.',
  fullstack: 'Sample Person - Fullstack Developer\n\nSKILLS\nReact, Node.js, Express, MongoDB, Git\n\nEXPERIENCE\n- Built React apps and the APIs behind them.',
};
const MAX_LENGTH = 50000;
const MAX_FILE_BYTES = 5 * 1024 * 1024;

async function fileToText(file) {
  if (file.size > MAX_FILE_BYTES) throw new Error('That file is larger than 5 MB.');
  if (file.type === 'application/pdf' || /\.pdf$/i.test(file.name)) {
    const { pdfToText } = await import('../pdf');
    const text = await pdfToText(file).catch(() => {
      throw new Error('Could not read that PDF. It may be damaged or password protected.');
    });
    if (!text) throw new Error('No text found in that PDF. Scanned pages are images, so paste the text instead.');
    return text;
  }
  if (/\.(txt|md)$/i.test(file.name) || file.type.startsWith('text/')) return file.text();
  throw new Error('Use a PDF or plain text file, or paste the text from your document.');
}

export default function ResumeAnalyzer({ filters, resumeText, setResumeText, analysis, setAnalysis }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [reading, setReading] = useState(false);

  const readFile = async (file) => {
    if (!file) return;
    setError(null);
    setReading(true);
    try {
      setResumeText((await fileToText(file)).slice(0, MAX_LENGTH));
      setAnalysis(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setReading(false);
    }
  };

  const analyze = async () => {
    setBusy(true);
    setError(null);
    try {
      const result = await api('/analyze-resume', { body: { ...filters, resumeText } });
      setAnalysis({ ...result, role: filters.role });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <div
        className="glass-card"
        style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', textAlign: 'center' }}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          readFile(e.dataTransfer.files[0]);
        }}
      >
        <Upload size={32} style={{ color: 'var(--primary)' }} />
        <h3>Analyze your resume match</h3>
        <p>Upload or drop a PDF or text file, or paste the text. Files are read in your browser. Only the text is sent
          to the server to be matched, and it is not stored there. <a href="#privacy">Privacy</a></p>
        <label className="btn btn-secondary file-button">
          {reading ? 'Reading file…' : 'Choose PDF or text file'}
          <input
            type="file"
            className="visually-hidden"
            accept=".pdf,.txt,.md,application/pdf,text/plain"
            disabled={reading}
            onChange={(e) => {
              readFile(e.target.files[0]);
              e.target.value = '';
            }}
          />
        </label>
        <textarea
          aria-label="Resume text"
          className="text-input resume-input"
          maxLength={MAX_LENGTH}
          value={resumeText}
          onChange={(e) => setResumeText(e.target.value)}
          placeholder="Paste the plain text of your resume here…"
        />
        {error && <p role="alert" style={{ color: 'var(--danger)' }}>{error}</p>}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', justifyContent: 'center' }}>
          <button className="btn btn-secondary" onClick={() => setResumeText(SAMPLES[filters.role])}>Load sample</button>
          <button
            className="btn btn-secondary"
            onClick={() => {
              setResumeText('');
              setAnalysis(null);
            }}
          >
            Clear
          </button>
          <button className="btn btn-primary" onClick={analyze} disabled={busy || reading || !resumeText.trim()}>
            {busy ? 'Analyzing…' : 'Analyze resume gaps'}
          </button>
        </div>
      </div>

      {analysis && !analysis.totalJobs && (
        <div className="glass-card"><p>There are no job postings for this filter yet, so there is nothing to compare against.</p></div>
      )}

      {analysis?.totalJobs > 0 && (
        <div className="split" style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '2rem' }}>
          <div className="glass-card" style={{ textAlign: 'center' }}>
            <h3>Match score</h3>
            <p style={{ fontSize: '3rem', fontWeight: 800, color: '#fff' }}>{analysis.score}%</p>
            <p>
              You mention {analysis.matchedSkills.length} of the {analysis.matchedSkills.length + analysis.missingSkills.length} most
              requested skills across {analysis.totalJobs} postings.
            </p>
          </div>

          <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <h3>Skill gaps</h3>
            {analysis.matchedSkills.map((skill) => (
              <div key={skill} className="skill-row">
                <CheckCircle2 size={16} style={{ color: 'var(--success)' }} />
                <span>{skill}</span>
                <span className="badge badge-success">Matched</span>
              </div>
            ))}
            {analysis.missingSkills.map((skill) => (
              <div key={skill} className="skill-row">
                <AlertCircle size={16} style={{ color: 'var(--warning)' }} />
                <span>{skill}</span>
                <span className="badge badge-warning">Not found</span>
              </div>
            ))}
            <p style={{ fontSize: '0.85rem' }}>
              If you have used one of the missing skills, name it next to the work where you used it. Only list what you can
              talk about in an interview.
            </p>
          </div>
        </div>
      )}
    </>
  );
}
