import React from 'react';
import { Sliders, HelpCircle, Briefcase, Award, Plus } from 'lucide-react';

export default function PredictPanel({
  predictInputs,
  setPredictInputs,
  predictedIncome,
  onLogPrediction
}) {
  const handleAgeChange = (e) => {
    const age = parseInt(e.target.value, 10);
    setPredictInputs(prev => {
      const experience = Math.min(prev.experience, age);
      return { age, experience };
    });
  };

  const handleExpChange = (e) => {
    const experience = parseInt(e.target.value, 10);
    setPredictInputs(prev => {
      const age = Math.max(prev.age, experience);
      return { age, experience };
    });
  };

  // Compute career warning messages
  let warningMessage = '';
  if (predictInputs.experience > predictInputs.age - 14) {
    warningMessage = `Highly unusual: having ${predictInputs.experience} years of experience at age ${predictInputs.age} implies starting professional work before age 14!`;
  } else if (predictInputs.experience > predictInputs.age - 18) {
    warningMessage = `Early career: started working before age 18. Quite industrious!`;
  }

  const handleLogClick = () => {
    if (onLogPrediction) {
      onLogPrediction({
        age: predictInputs.age,
        experience: predictInputs.experience,
        income: predictedIncome
      });
    }
  };

  return (
    <div className="neo-card">
      <h3 className="neo-card-title">
        <Sliders size={20} className="text-orange" style={{ color: 'var(--accent-orange)' }} />
        Predict Salary
      </h3>

      <div className="slider-group">
        <div className="slider-header">
          <span className="flex items-center gap-1">
            <Briefcase size={16} style={{ verticalAlign: 'middle', marginRight: '4px' }} />
            Age:
          </span>
          <span className="slider-val">{predictInputs.age} years</span>
        </div>
        <input
          type="range"
          min="18"
          max="65"
          value={predictInputs.age}
          onChange={handleAgeChange}
        />
      </div>

      <div className="slider-group">
        <div className="slider-header">
          <span className="flex items-center gap-1">
            <Award size={16} style={{ verticalAlign: 'middle', marginRight: '4px' }} />
            Experience:
          </span>
          <span className="slider-val">{predictInputs.experience} years</span>
        </div>
        <input
          type="range"
          min="0"
          max="20"
          value={predictInputs.experience}
          onChange={handleExpChange}
        />
      </div>

      {warningMessage && (
        <div className="warning-toast">
          <HelpCircle size={16} style={{ flexShrink: 0 }} />
          <span>{warningMessage}</span>
        </div>
      )}

      <div className="prediction-box">
        <div className="prediction-title">Predicted Income</div>
        <div className="prediction-val">
          Rs {Math.round(predictedIncome).toLocaleString()}
        </div>
        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.5rem', marginBottom: '0.75rem' }}>
          At Age {predictInputs.age} & {predictInputs.experience} yrs Experience
        </div>
        
        {/* Save Prediction Button */}
        <button
          onClick={handleLogClick}
          className="neo-btn"
          style={{ width: '100%', padding: '0.5rem', fontSize: '0.85rem' }}
        >
          <Plus size={14} />
          Save Prediction to History
        </button>
      </div>
    </div>
  );
}
