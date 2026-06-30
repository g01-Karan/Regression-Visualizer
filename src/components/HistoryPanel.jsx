import React, { useState } from 'react';
import { History, Bookmark, Award, Trash2, ArrowUpRight, TrendingUp } from 'lucide-react';

export default function HistoryPanel({
  predictionHistory,
  setPredictionHistory,
  modelHistory,
  clearModelHistory,
  applySavedInputs
}) {
  const [activeTab, setActiveTab] = useState('predictions'); // 'predictions' | 'models'

  const handleDeletePrediction = (id) => {
    setPredictionHistory(prev => prev.filter(p => p.id !== id));
  };

  return (
    <div className="neo-card">
      <h3 className="neo-card-title">
        <History size={20} style={{ color: 'var(--accent-coral)' }} />
        History Log
      </h3>

      {/* Tabs Menu */}
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.25rem' }}>
        <button
          onClick={() => setActiveTab('predictions')}
          className="neo-btn"
          style={{
            flex: 1,
            padding: '0.6rem',
            fontSize: '0.85rem',
            boxShadow: activeTab === 'predictions' ? 'var(--shadow-sunken-sm)' : 'var(--shadow-raised-sm)',
            color: activeTab === 'predictions' ? 'var(--accent-coral)' : 'var(--text-color)'
          }}
        >
          <Bookmark size={14} style={{ marginRight: '4px', verticalAlign: 'middle' }} />
          Saved Predictions
        </button>
        <button
          onClick={() => setActiveTab('models')}
          className="neo-btn"
          style={{
            flex: 1,
            padding: '0.6rem',
            fontSize: '0.85rem',
            boxShadow: activeTab === 'models' ? 'var(--shadow-sunken-sm)' : 'var(--shadow-raised-sm)',
            color: activeTab === 'models' ? 'var(--accent-coral)' : 'var(--text-color)'
          }}
        >
          <TrendingUp size={14} style={{ marginRight: '4px', verticalAlign: 'middle' }} />
          Model Runs
        </button>
      </div>

      {/* Predictions History */}
      {activeTab === 'predictions' && (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: '280px', maxHeight: '420px', overflowY: 'auto' }}>
          {predictionHistory.length === 0 ? (
            <div style={{ display: 'flex', flex: 1, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: '0.9rem', textAlign: 'center', padding: '2rem' }}>
              <Bookmark size={32} style={{ strokeWidth: 1.5, marginBottom: '0.5rem', opacity: 0.5 }} />
              No saved predictions. Use "Save Prediction" in the panel above to log results.
            </div>
          ) : (
            <div className="table-container" style={{ margin: 0, boxShadow: 'none' }}>
              <table style={{ fontSize: '0.85rem' }}>
                <thead>
                  <tr>
                    <th>Age/Exp</th>
                    <th>Salary</th>
                    <th style={{ width: '80px', textAlign: 'center' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {predictionHistory.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <strong>Age {item.age}</strong>, {item.experience}y Exp
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{item.timestamp}</div>
                      </td>
                      <td style={{ color: 'var(--accent-orange)', fontWeight: 600 }}>
                        Rs {Math.round(item.income).toLocaleString()}
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.25rem', justifyContent: 'center' }}>
                          <button
                            onClick={() => applySavedInputs(item.age, item.experience)}
                            className="neo-btn"
                            style={{ padding: '0.35rem', borderRadius: '50%' }}
                            title="Load values into sliders"
                          >
                            <ArrowUpRight size={14} style={{ color: 'var(--accent-blue-gray)' }} />
                          </button>
                          <button
                            onClick={() => handleDeletePrediction(item.id)}
                            className="neo-btn"
                            style={{ padding: '0.35rem', borderRadius: '50%' }}
                            title="Delete"
                          >
                            <Trash2 size={14} style={{ color: '#ef4444' }} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Model History */}
      {activeTab === 'models' && (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: '280px', maxHeight: '420px', overflowY: 'auto' }}>
          {modelHistory.length === 0 ? (
            <div style={{ display: 'flex', flex: 1, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: '0.9rem', textAlign: 'center', padding: '2rem' }}>
              <TrendingUp size={32} style={{ strokeWidth: 1.5, marginBottom: '0.5rem', opacity: 0.5 }} />
              No model history available.
            </div>
          ) : (
            <div className="table-container" style={{ margin: 0, boxShadow: 'none' }}>
              <table style={{ fontSize: '0.85rem' }}>
                <thead>
                  <tr>
                    <th>Model Event</th>
                    <th>Coefficients / R²</th>
                  </tr>
                </thead>
                <tbody>
                  {[...modelHistory].reverse().map((model) => (
                    <tr key={model.id}>
                      <td>
                        <strong>{model.name}</strong>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{model.timestamp}</div>
                      </td>
                      <td>
                        <div style={{ fontFamily: 'monospace', fontSize: '0.75rem' }}>
                          <div>Int: {Math.round(model.coefficients.intercept).toLocaleString()}</div>
                          <div>Age: {model.coefficients.age.toFixed(1)}</div>
                          <div>Exp: {model.coefficients.experience.toFixed(1)}</div>
                        </div>
                        <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--accent-coral)', marginTop: '0.2rem' }}>
                          R²: {(model.rSquared * 100).toFixed(1)}%
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
