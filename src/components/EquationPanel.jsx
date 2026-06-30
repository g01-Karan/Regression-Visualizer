import React from 'react';
import { Info, HelpCircle } from 'lucide-react';

export default function EquationPanel({ regressionResult }) {
  const { success, coefficients, rSquared, rmse, error } = regressionResult;

  if (!success) {
    return (
      <div className="neo-card">
        <h3 className="neo-card-title">
          <Info size={20} style={{ color: 'var(--accent-coral)' }} />
          Model Status
        </h3>
        <div className="validation-alert" style={{ margin: 0 }}>
          {error || "Unable to fit regression model."}
        </div>
      </div>
    );
  }

  const { intercept, age: ageCoef, experience: expCoef } = coefficients;

  // Format numbers nicely
  const formatCoef = (val) => {
    const rounded = Math.round(val * 100) / 100;
    if (rounded >= 0) return `+ ${rounded.toLocaleString()}`;
    return `- ${Math.abs(rounded).toLocaleString()}`;
  };

  const formatIntercept = (val) => {
    return Math.round(val).toLocaleString();
  };

  return (
    <div className="neo-card">
      <h3 className="neo-card-title">
        <Info size={20} style={{ color: 'var(--accent-blue-gray)' }} />
        Model Mathematics
      </h3>

      <div className="equation-display">
        Income = {formatIntercept(intercept)} {formatCoef(ageCoef)} × Age {formatCoef(expCoef)} × Experience
      </div>

      <div className="equation-metrics">
        <div className="metric-card">
          <div className="metric-val">{(rSquared * 100).toFixed(1)}%</div>
          <div className="metric-label">R-Squared (Fit quality)</div>
        </div>
        <div className="metric-card">
          <div className="metric-val">Rs {Math.round(rmse).toLocaleString()}</div>
          <div className="metric-label">RMSE (Avg. Error)</div>
        </div>
        <div className="metric-card">
          <div className="metric-val">Rs {Math.round(ageCoef).toLocaleString()}</div>
          <div className="metric-label">Age Effect / Year</div>
        </div>
      </div>

      <div className="equation-explanation">
        <strong>How to read this model:</strong>
        <p style={{ marginTop: '0.5rem', fontSize: '0.85rem' }}>
          • The <strong>Intercept (Rs {Math.round(intercept).toLocaleString()})</strong> is the baseline starting salary predicted by the model for a hypothetical employee with 0 age and 0 experience (extrapolated).
        </p>
        <p style={{ marginTop: '0.25rem', fontSize: '0.85rem' }}>
          • Each additional year of <strong>Age</strong> is associated with an average income change of <strong>Rs {Math.round(ageCoef).toLocaleString()}</strong>, holding years of experience constant.
        </p>
        <p style={{ marginTop: '0.25rem', fontSize: '0.85rem' }}>
          • Each additional year of <strong>Experience</strong> is associated with an average income change of <strong>Rs {Math.round(expCoef).toLocaleString()}</strong>, holding age constant.
        </p>
      </div>
    </div>
  );
}
