import { useState, useEffect } from 'react';
import type { Role, AnalyzeResponse } from './types';
import { DEMO_SKILLS } from './constants';
import { analyzeSkill } from './api';
import { cacheSkillCard, getCachedSkillCard, getAllSkillsCompletionMap } from './storage';
import { ImageUpload } from './components/ImageUpload';
import { SkillCardDisplay } from './components/SkillCardDisplay';
import { TrainingHistory } from './components/TrainingHistory';
import './App.css';

type Screen = 'home' | 'skill';

function App() {
  const [screen, setScreen] = useState<Screen>('home');
  const [role, setRole] = useState<Role>('construction');
  const [skillId, setSkillId] = useState('');
  const [manualSkillId, setManualSkillId] = useState('');
  const [imageBase64, setImageBase64] = useState<string>();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>();
  const [result, setResult] = useState<AnalyzeResponse>();
  const [showHistory, setShowHistory] = useState(false);
  const [completionMap, setCompletionMap] = useState<Map<string, { passed: boolean; attempts: number }>>(new Map());

  // Filter skills by role
  const skillsForRole = DEMO_SKILLS.filter((s) => s.role === role);

  useEffect(() => {
    // Reset when role changes
    setSkillId('');
    setManualSkillId('');
    // Load completion status for current role
    getAllSkillsCompletionMap(role).then(setCompletionMap);
  }, [role]);

  const handleGenerate = async () => {
    const finalSkillId = skillId || manualSkillId.toUpperCase();

    if (!finalSkillId) {
      setError('Please select or enter a skill ID');
      return;
    }

    setLoading(true);
    setError(undefined);
    setResult(undefined);

    try {
      // Check if offline and has cached version
      if (!navigator.onLine) {
        const cached = await getCachedSkillCard(role, finalSkillId);
        if (cached) {
          setResult({ skillcard: cached });
          setScreen('skill');
          setLoading(false);
          return;
        } else {
          throw new Error('Offline and no cached skillcard available');
        }
      }

      // Online: call API
      const data = await analyzeSkill({
        skillId: finalSkillId,
        role,
        imageBase64,
      });

      // Cache the skillcard
      await cacheSkillCard(role, finalSkillId, data.skillcard);

      setResult(data);
      setScreen('skill');
    } catch (err: any) {
      setError(err.message || 'Failed to generate skillcard');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setScreen('home');
    setImageBase64(undefined);
    setResult(undefined);
    setError(undefined);
  };

  if (screen === 'skill' && result) {
    return (
      <div>
        <div className="header">
          <div className="container">
            <h1>SkillSnap Coach</h1>
            <p>Microlearning in the flow of work</p>
          </div>
        </div>
        <div className="container">
          <button
            onClick={handleReset}
            className="button button-secondary"
            style={{ marginTop: '1rem' }}
          >
            ← Back to Home
          </button>
          <SkillCardDisplay
            skillCard={result.skillcard}
            skillId={skillId || manualSkillId}
            role={role}
            onComplete={handleReset}
          />
          {result.detections && (
            <div className="card">
              <h3>🔍 Image Analysis</h3>
              {result.detections.imageSummary && (
                <div style={{ 
                  marginBottom: '1rem', 
                  padding: '0.75rem',
                  background: '#f0f9ff',
                  borderRadius: '4px',
                  borderLeft: '4px solid #3b82f6'
                }}>
                  <strong>What we see:</strong>
                  <p style={{ marginTop: '0.5rem', marginBottom: 0 }}>
                    {result.detections.imageSummary}
                  </p>
                </div>
              )}
              {result.detections.detections.length > 0 && (
                <div>
                  <h4 style={{ marginBottom: '0.75rem' }}>Detected Items:</h4>
                  {result.detections.detections.map((d, i) => (
                    <div key={i} style={{ marginBottom: '0.5rem' }}>
                      <span
                        style={{
                          display: 'inline-block',
                          padding: '0.25rem 0.5rem',
                          borderRadius: '4px',
                          fontSize: '0.875rem',
                          fontWeight: 500,
                          background:
                            d.riskLevel === 'high'
                              ? '#fecaca'
                              : d.riskLevel === 'medium'
                              ? '#fde68a'
                              : '#d1fae5',
                          color:
                            d.riskLevel === 'high'
                              ? '#991b1b'
                              : d.riskLevel === 'medium'
                              ? '#92400e'
                              : '#065f46',
                        }}
                      >
                        {d.label} ({Math.round(d.confidence * 100)}%)
                      </span>
                      <span style={{ marginLeft: '0.5rem', fontSize: '0.875rem' }}>
                        {d.note}
                      </span>
                    </div>
                  ))}
                </div>
              )}
              {result.detections.overallRiskNotes.length > 0 && (
                <div style={{ marginTop: '1rem' }}>
                  <strong>Risk Notes:</strong>
                  <ul style={{ paddingLeft: '1.5rem', marginTop: '0.5rem' }}>
                    {result.detections.overallRiskNotes.map((note, i) => (
                      <li key={i}>{note}</li>
                    ))}
                  </ul>
                </div>
              )}
              {result.detections.limitations.length > 0 && (
                <div
                  style={{
                    marginTop: '1rem',
                    padding: '0.75rem',
                    background: '#fef3c7',
                    borderRadius: '4px',
                  }}
                >
                  <strong>Limitations:</strong>
                  <ul style={{ paddingLeft: '1.5rem', marginTop: '0.5rem' }}>
                    {result.detections.limitations.map((lim, i) => (
                      <li key={i}>{lim}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="header">
        <div className="container">
          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '1rem'
          }}>
            <div>
              <h1>SkillSnap Coach</h1>
              <p>Microlearning in the flow of work</p>
            </div>
            <button
              onClick={() => setShowHistory(true)}
              className="button button-secondary"
              style={{
                background: 'white',
                color: '#3b82f6',
                border: '2px solid white',
              }}
            >
              📚 My Training History
            </button>
          </div>
        </div>
      </div>
      <div className="container">
        <div className="disclaimer">
          ⚠️ Training aid only. Follow site SOPs. Escalate to supervisor when unsure.
        </div>

        <div className="card">
          <h2 style={{ marginBottom: '1rem' }}>Select Role</h2>
          <select
            className="select"
            value={role}
            onChange={(e) => setRole(e.target.value as Role)}
          >
            <option value="construction">Construction</option>
            <option value="retail">Retail</option>
            <option value="healthline">Healthline</option>
          </select>

          <h2 style={{ marginBottom: '1rem' }}>Select Skill</h2>

          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>
              Choose from list:
            </label>
            <select
              className="select"
              value={skillId}
              onChange={(e) => {
                setSkillId(e.target.value);
                setManualSkillId('');
              }}
            >
              <option value="">-- Select a skill --</option>
              {skillsForRole.map((skill) => {
                const status = completionMap.get(skill.id);
                const badge = status?.passed ? ' ✅' : status ? ' 🔄' : '';
                return (
                  <option key={skill.id} value={skill.id}>
                    {skill.label}{badge}
                  </option>
                );
              })}
            </select>
          </div>

          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>
              Or enter skill code:
            </label>
            <input
              type="text"
              className="input"
              placeholder="e.g., LADDER_001"
              value={manualSkillId}
              onChange={(e) => {
                setManualSkillId(e.target.value);
                setSkillId('');
              }}
            />
          </div>

          <ImageUpload onImageSelect={setImageBase64} currentImage={imageBase64} />

          {error && <div className="error">{error}</div>}

          <button
            onClick={handleGenerate}
            className="button"
            disabled={loading || (!skillId && !manualSkillId)}
            style={{ width: '100%', marginTop: '1rem' }}
          >
            {loading ? 'Generating...' : 'Generate SkillCard'}
          </button>

          {loading && (
            <div className="loading">
              <div className="spinner"></div>
              <p>Analyzing with Gemini...</p>
            </div>
          )}
        </div>

        <div className="card">
          <h3 style={{ marginBottom: '0.5rem' }}>💡 Demo Tips</h3>
          <ul style={{ paddingLeft: '1.5rem', fontSize: '0.875rem' }}>
            <li>Try different roles and skills</li>
            <li>Upload a photo for tailored guidance (optional)</li>
            <li>Use "Read Aloud" for hands-free learning</li>
            <li>Answer the teach-back question to complete</li>
            <li>Works offline with cached skillcards</li>
            <li>View your training progress in "My Training History"</li>
          </ul>
        </div>
      </div>

      {showHistory && (
        <TrainingHistory 
          onClose={() => setShowHistory(false)} 
          currentRole={role}
        />
      )}
    </div>
  );
}

export default App;
