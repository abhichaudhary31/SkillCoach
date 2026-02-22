import { useState, useEffect } from 'react';
import type { CompletionRecord, Role } from '../types';
import { getAllCompletions } from '../storage';

interface TrainingHistoryProps {
  onClose: () => void;
  currentRole?: Role;
}

export function TrainingHistory({ onClose, currentRole }: TrainingHistoryProps) {
  const [completions, setCompletions] = useState<CompletionRecord[]>([]);
  const [filter, setFilter] = useState<'all' | Role>(currentRole || 'all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCompletions();
  }, []);

  const loadCompletions = async () => {
    setLoading(true);
    try {
      const records = await getAllCompletions();
      // Sort by timestamp descending (newest first)
      records.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
      setCompletions(records);
    } catch (error) {
      console.error('Failed to load completions:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredCompletions = filter === 'all' 
    ? completions 
    : completions.filter(c => c.role === filter);

  const passedCount = filteredCompletions.filter(c => c.passed).length;
  const totalCount = filteredCompletions.length;
  const passRate = totalCount > 0 ? Math.round((passedCount / totalCount) * 100) : 0;

  // Group by skill ID
  const groupedBySkill = filteredCompletions.reduce((acc, record) => {
    if (!acc[record.skillId]) {
      acc[record.skillId] = [];
    }
    acc[record.skillId].push(record);
    return acc;
  }, {} as Record<string, CompletionRecord[]>);

  const uniqueSkills = Object.keys(groupedBySkill).length;

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(0, 0, 0, 0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
      padding: '1rem',
    }}>
      <div style={{
        background: 'white',
        borderRadius: '12px',
        maxWidth: '800px',
        width: '100%',
        maxHeight: '90vh',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
      }}>
        {/* Header */}
        <div style={{
          padding: '1.5rem',
          borderBottom: '1px solid #e5e7eb',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}>
          <h2 style={{ fontSize: '1.5rem', margin: 0 }}>📚 My Training History</h2>
          <button
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              fontSize: '1.5rem',
              cursor: 'pointer',
              padding: '0.25rem',
              color: '#6b7280',
            }}
          >
            ✕
          </button>
        </div>

        {loading ? (
          <div style={{ padding: '3rem', textAlign: 'center' }}>
            <div className="spinner" style={{ margin: '0 auto' }}></div>
            <p style={{ marginTop: '1rem', color: '#6b7280' }}>Loading training history...</p>
          </div>
        ) : (
          <>
            {/* Stats Summary */}
            <div style={{
              padding: '1.5rem',
              background: '#f9fafb',
              borderBottom: '1px solid #e5e7eb',
            }}>
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                gap: '1rem',
              }}>
                <div style={{
                  background: 'white',
                  padding: '1rem',
                  borderRadius: '8px',
                  textAlign: 'center',
                }}>
                  <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#3b82f6' }}>
                    {totalCount}
                  </div>
                  <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                    Total Attempts
                  </div>
                </div>
                <div style={{
                  background: 'white',
                  padding: '1rem',
                  borderRadius: '8px',
                  textAlign: 'center',
                }}>
                  <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#10b981' }}>
                    {uniqueSkills}
                  </div>
                  <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                    Skills Practiced
                  </div>
                </div>
                <div style={{
                  background: 'white',
                  padding: '1rem',
                  borderRadius: '8px',
                  textAlign: 'center',
                }}>
                  <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#8b5cf6' }}>
                    {passRate}%
                  </div>
                  <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                    Pass Rate
                  </div>
                </div>
              </div>

              {/* Filter */}
              <div style={{ marginTop: '1rem' }}>
                <label style={{ fontSize: '0.875rem', fontWeight: 500, marginRight: '0.5rem' }}>
                  Filter by role:
                </label>
                <select
                  className="select"
                  value={filter}
                  onChange={(e) => setFilter(e.target.value as 'all' | Role)}
                  style={{ width: 'auto', display: 'inline-block' }}
                >
                  <option value="all">All Roles</option>
                  <option value="construction">Construction</option>
                  <option value="retail">Retail</option>
                  <option value="healthline">Healthline</option>
                </select>
              </div>
            </div>

            {/* Completions List */}
            <div style={{ flex: 1, overflow: 'auto', padding: '1.5rem' }}>
              {filteredCompletions.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '3rem', color: '#6b7280' }}>
                  <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📝</div>
                  <p>No training records found.</p>
                  <p style={{ fontSize: '0.875rem' }}>
                    Complete a skill to see it here!
                  </p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {filteredCompletions.map((record, index) => {
                    const date = new Date(record.timestamp);
                    const formattedDate = date.toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    });
                    const formattedTime = date.toLocaleTimeString('en-US', {
                      hour: '2-digit',
                      minute: '2-digit',
                    });

                    return (
                      <div
                        key={index}
                        style={{
                          padding: '1rem',
                          border: '1px solid #e5e7eb',
                          borderRadius: '8px',
                          background: record.passed ? '#f0fdf4' : '#fef2f2',
                          borderLeft: `4px solid ${record.passed ? '#10b981' : '#ef4444'}`,
                        }}
                      >
                        <div style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'start',
                          marginBottom: '0.5rem',
                        }}>
                          <div>
                            <div style={{ 
                              fontWeight: 600, 
                              fontSize: '1.125rem',
                              marginBottom: '0.25rem',
                            }}>
                              {record.passed ? '✅' : '❌'} {record.skillId}
                            </div>
                            <div style={{
                              fontSize: '0.875rem',
                              color: '#6b7280',
                              display: 'flex',
                              gap: '1rem',
                              flexWrap: 'wrap',
                            }}>
                              <span>
                                📅 {formattedDate}
                              </span>
                              <span>
                                🕐 {formattedTime}
                              </span>
                              <span style={{
                                textTransform: 'capitalize',
                                background: '#e0e7ff',
                                padding: '0.125rem 0.5rem',
                                borderRadius: '4px',
                                fontWeight: 500,
                              }}>
                                {record.role}
                              </span>
                            </div>
                          </div>
                          <div style={{
                            padding: '0.25rem 0.75rem',
                            borderRadius: '12px',
                            fontSize: '0.875rem',
                            fontWeight: 600,
                            background: record.passed ? '#10b981' : '#ef4444',
                            color: 'white',
                          }}>
                            {record.passed ? 'PASSED' : 'FAILED'}
                          </div>
                        </div>
                        
                        <div style={{
                          marginTop: '0.75rem',
                          padding: '0.75rem',
                          background: 'white',
                          borderRadius: '4px',
                          fontSize: '0.875rem',
                        }}>
                          <div style={{ fontWeight: 600, marginBottom: '0.5rem' }}>
                            Quiz Results:
                          </div>
                          <div style={{ color: '#374151' }}>
                            Score: {record.correctCount} / {record.totalQuestions} ({Math.round((record.correctCount / record.totalQuestions) * 100)}%)
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
