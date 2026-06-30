import React, { useState, useEffect } from 'react';
import { Eye, EyeOff, Layers, Grid, Sliders, Info, Cpu, TrendingUp } from 'lucide-react';
import { DEFAULT_DATASET } from './utils/defaultData';
import { fitRegressionModel, predictIncome } from './utils/math';
import RegressionVisualizer from './components/RegressionVisualizer';
import PredictPanel from './components/PredictPanel';
import EquationPanel from './components/EquationPanel';
import DataTable from './components/DataTable';
import HistoryPanel from './components/HistoryPanel';

export default function App() {
  const [data, setData] = useState(DEFAULT_DATASET);
  const [predictInputs, setPredictInputs] = useState({ age: 35, experience: 8 });
  const [toggles, setToggles] = useState({
    showPoints: true,
    showPlane: true,
    showResiduals: true
  });

  // History States
  const [predictionHistory, setPredictionHistory] = useState([]);
  const [modelHistory, setModelHistory] = useState([
    {
      id: 'initial',
      name: 'Initial Model (Default Data)',
      coefficients: { intercept: 31340.4044, age: -102.7901, experience: 2213.9070 },
      rSquared: 0.9794,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
    }
  ]);

  // Perform multiple linear regression
  const regressionResult = fitRegressionModel(data);

  // Predict income at current slider inputs
  const predictedIncome = regressionResult.success
    ? predictIncome(predictInputs.age, predictInputs.experience, regressionResult.coefficients)
    : regressionResult.meanIncome;

  // Automatically log model changes to history
  useEffect(() => {
    if (regressionResult.success) {
      const lastModel = modelHistory[modelHistory.length - 1];
      const currentCoefs = regressionResult.coefficients;
      
      const isDuplicate = lastModel &&
        Math.abs(lastModel.coefficients.intercept - currentCoefs.intercept) < 1e-4 &&
        Math.abs(lastModel.coefficients.age - currentCoefs.age) < 1e-4 &&
        Math.abs(lastModel.coefficients.experience - currentCoefs.experience) < 1e-4;

      if (!isDuplicate) {
        let name = `Model #${modelHistory.length + 1}`;
        if (data.length > DEFAULT_DATASET.length) {
          name += ` (Added Employee)`;
        } else if (data.length < DEFAULT_DATASET.length) {
          name += ` (Removed Employee)`;
        } else if (JSON.stringify(data) === JSON.stringify(DEFAULT_DATASET)) {
          name += ` (Reset Dataset)`;
        } else {
          name += ` (Modified Dataset)`;
        }

        setModelHistory(prev => [
          ...prev,
          {
            id: Date.now().toString(),
            name,
            coefficients: { ...currentCoefs },
            rSquared: regressionResult.rSquared,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
          }
        ]);
      }
    }
  }, [data, regressionResult]);

  // Predictions history logger
  const handleLogPrediction = (prediction) => {
    setPredictionHistory(prev => [
      ...prev,
      {
        id: Date.now().toString(),
        ...prediction,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
      }
    ]);
  };

  // Re-apply prediction inputs to sliders
  const applySavedInputs = (age, experience) => {
    setPredictInputs({ age, experience });
  };

  return (
    <div className="app-container">
      {/* Page Header */}
      <header className="header">
        <h1>3D Income Regression Visualizer</h1>
        <p>Interactive 3D geometry of Ordinary Least Squares (OLS) multiple linear regression</p>
      </header>

      {/* Grid containing 3D visualizer (left) and controls (right) */}
      <div className="dashboard-grid">
        {/* Main 3D plot card */}
        <div className="neo-card raised-lg" style={{ minHeight: '620px' }}>
          <h3 className="neo-card-title">
            <Cpu size={20} style={{ color: 'var(--accent-coral)' }} />
            Interactive 3D Fitting Space
          </h3>
          
          {/* Toggles for display */}
          <div className="toggle-group">
            <label className="toggle-item">
              <span className="neo-switch">
                <input
                  type="checkbox"
                  checked={toggles.showPoints}
                  onChange={e => setToggles(prev => ({ ...prev, showPoints: e.target.checked }))}
                />
                <span className="switch-slider"></span>
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                {toggles.showPoints ? <Eye size={16} /> : <EyeOff size={16} />}
                Show Data Points
              </span>
            </label>

            <label className="toggle-item">
              <span className="neo-switch">
                <input
                  type="checkbox"
                  checked={toggles.showPlane}
                  onChange={e => setToggles(prev => ({ ...prev, showPlane: e.target.checked }))}
                />
                <span className="switch-slider"></span>
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                <Layers size={16} />
                Show Regression Plane
              </span>
            </label>

            <label className="toggle-item" style={{ opacity: toggles.showPoints && toggles.showPlane ? 1 : 0.5 }}>
              <span className="neo-switch">
                <input
                  type="checkbox"
                  checked={toggles.showResiduals}
                  disabled={!toggles.showPoints || !toggles.showPlane}
                  onChange={e => setToggles(prev => ({ ...prev, showResiduals: e.target.checked }))}
                />
                <span className="switch-slider"></span>
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                <TrendingUp size={16} />
                Show Residuals (Errors)
              </span>
            </label>
          </div>

          {/* ThreeJS Plot */}
          <RegressionVisualizer
            data={data}
            coefficients={regressionResult.coefficients}
            predictInputs={predictInputs}
            toggles={toggles}
          />

          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textAlign: 'center', marginTop: '0.5rem' }}>
            🖱️ <strong>Left-click & drag</strong> to rotate camera • 📜 <strong>Scroll</strong> to zoom • 🖱️ <strong>Right-click & drag</strong> to pan • 💡 <strong>Hover points</strong> to inspect details
          </div>
        </div>

        {/* Sidebar Controls: Predict panel & Equation panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <PredictPanel
            predictInputs={predictInputs}
            setPredictInputs={setPredictInputs}
            predictedIncome={predictedIncome}
            onLogPrediction={handleLogPrediction}
          />
          <EquationPanel
            regressionResult={regressionResult}
          />
        </div>

        {/* Editable Data Table (Spans 1.2 columns on large screen) */}
        <DataTable
          data={data}
          setData={setData}
        />

        {/* History Log Panel (Spans 0.8 columns on large screen) */}
        <HistoryPanel
          predictionHistory={predictionHistory}
          setPredictionHistory={setPredictionHistory}
          modelHistory={modelHistory}
          applySavedInputs={applySavedInputs}
        />
      </div>
    </div>
  );
}
