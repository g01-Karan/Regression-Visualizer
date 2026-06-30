import React, { useState } from 'react';
import { Table, Trash2, Edit2, Check, X, PlusCircle, RotateCcw, AlertTriangle, Maximize2, Minimize2 } from 'lucide-react';
import { DEFAULT_DATASET } from '../utils/defaultData';

export default function DataTable({ data, setData }) {
  // New row form state
  const [newRow, setNewRow] = useState({ age: '', experience: '', income: '' });
  // Inline edit state
  const [editingIndex, setEditingIndex] = useState(null);
  const [editingRow, setEditingRow] = useState({ age: '', experience: '', income: '' });
  // Validation error state
  const [validationError, setValidationError] = useState('');
  // Minimize/maximize state
  const [isMinimized, setIsMinimized] = useState(false);

  // Validate values
  const validateInputs = (age, experience, income) => {
    if (isNaN(age) || age < 18 || age > 85) {
      return "Age must be a valid number between 18 and 85.";
    }
    if (isNaN(experience) || experience < 0 || experience > 60) {
      return "Experience must be a non-negative number (max 60).";
    }
    if (experience > age - 14) {
      return `Experience (${experience} yrs) cannot exceed Age minus 14 (${age - 14} yrs) — employees must start working at age 14 or older.`;
    }
    if (isNaN(income) || income <= 0 || income > 1000000) {
      return "Income must be a positive number up to Rs 1,000,000.";
    }
    return '';
  };

  // Add row handler
  const handleAddRow = (e) => {
    e.preventDefault();
    setValidationError('');

    const age = parseInt(newRow.age, 10);
    const experience = parseInt(newRow.experience, 10);
    const income = parseInt(newRow.income, 10);

    const error = validateInputs(age, experience, income);
    if (error) {
      setValidationError(error);
      return;
    }

    setData(prev => [...prev, { age, experience, income }]);
    setNewRow({ age: '', experience: '', income: '' });
  };

  // Delete row handler
  const handleDeleteRow = (index) => {
    setData(prev => prev.filter((_, i) => i !== index));
    if (editingIndex === index) {
      setEditingIndex(null);
    }
  };

  // Edit action triggers
  const startEditing = (index) => {
    setEditingIndex(index);
    setEditingRow({ ...data[index] });
    setValidationError('');
  };

  const cancelEditing = () => {
    setEditingIndex(null);
    setValidationError('');
  };

  // Save edit handler
  const handleSaveEdit = (index) => {
    setValidationError('');

    const age = parseInt(editingRow.age, 10);
    const experience = parseInt(editingRow.experience, 10);
    const income = parseInt(editingRow.income, 10);

    const error = validateInputs(age, experience, income);
    if (error) {
      setValidationError(error);
      return;
    }

    setData(prev => {
      const updated = [...prev];
      updated[index] = { age, experience, income };
      return updated;
    });
    setEditingIndex(null);
  };

  // Reset to default handler
  const handleResetData = () => {
    if (window.confirm("Are you sure you want to reset the dataset to the original 20 default rows?")) {
      setData([...DEFAULT_DATASET]);
      setEditingIndex(null);
      setValidationError('');
    }
  };

  // Determine which rows to render (preview first 3 rows if minimized)
  const displayedRows = isMinimized ? data.slice(0, 3) : data;

  return (
    <div className="neo-card data-table-card">
      <div className="table-header-row">
        <h3 className="neo-card-title" style={{ margin: 0, borderBottom: 'none', paddingBottom: 0 }}>
          <Table size={20} style={{ color: 'var(--accent-coral)' }} />
          Salary Dataset
        </h3>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button onClick={handleResetData} className="neo-btn" style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}>
            <RotateCcw size={14} />
            Reset to Default
          </button>
          <button
            onClick={() => setIsMinimized(!isMinimized)}
            className="neo-btn"
            style={{
              padding: '0.5rem 1rem',
              fontSize: '0.85rem',
              color: isMinimized ? 'var(--accent-coral)' : 'var(--text-color)',
              boxShadow: isMinimized ? 'var(--shadow-sunken-sm)' : 'var(--shadow-raised-sm)'
            }}
            title={isMinimized ? "Maximize Table" : "Minimize Table"}
          >
            {isMinimized ? <Maximize2 size={14} /> : <Minimize2 size={14} />}
            {isMinimized ? 'Maximize' : 'Minimize'}
          </button>
        </div>
      </div>

      {validationError && (
        <div className="validation-alert" style={{ marginTop: '1rem' }}>
          <AlertTriangle size={18} style={{ float: 'left', marginRight: '0.5rem' }} />
          {validationError}
        </div>
      )}

      {/* Grid Table Container - Renders in both minimized & maximized states */}
      <div className="table-container" style={{ marginTop: '1rem' }}>
        <table>
          <thead>
            <tr>
              <th style={{ width: '80px' }}>Row</th>
              <th>Age (years)</th>
              <th>Experience (years)</th>
              <th>Income (Rs)</th>
              {!isMinimized && <th style={{ width: '150px', textAlign: 'center' }}>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {displayedRows.map((row, index) => {
              const isEditing = editingIndex === index;

              return (
                <tr key={index}>
                  <td><strong>#{index + 1}</strong></td>
                  <td>
                    {isEditing ? (
                      <input
                        type="number"
                        className="neo-input"
                        style={{ padding: '0.4rem 0.6rem' }}
                        value={editingRow.age}
                        onChange={e => setEditingRow(prev => ({ ...prev, age: e.target.value }))}
                      />
                    ) : (
                      row.age
                    )}
                  </td>
                  <td>
                    {isEditing ? (
                      <input
                        type="number"
                        className="neo-input"
                        style={{ padding: '0.4rem 0.6rem' }}
                        value={editingRow.experience}
                        onChange={e => setEditingRow(prev => ({ ...prev, experience: e.target.value }))}
                      />
                    ) : (
                      row.experience
                    )}
                  </td>
                  <td>
                    {isEditing ? (
                      <input
                        type="number"
                        className="neo-input"
                        style={{ padding: '0.4rem 0.6rem' }}
                        value={editingRow.income}
                        onChange={e => setEditingRow(prev => ({ ...prev, income: e.target.value }))}
                      />
                    ) : (
                      `Rs ${row.income.toLocaleString()}`
                    )}
                  </td>
                  {!isMinimized && (
                    <td style={{ textAlign: 'center' }}>
                      {isEditing ? (
                        <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
                          <button
                            onClick={() => handleSaveEdit(index)}
                            className="neo-btn"
                            style={{ padding: '0.4rem', borderRadius: '50%' }}
                            title="Save Changes"
                          >
                            <Check size={16} style={{ color: '#10b981' }} />
                          </button>
                          <button
                            onClick={cancelEditing}
                            className="neo-btn"
                            style={{ padding: '0.4rem', borderRadius: '50%' }}
                            title="Cancel Editing"
                          >
                            <X size={16} style={{ color: '#6b7280' }} />
                          </button>
                        </div>
                      ) : (
                        <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
                          <button
                            onClick={() => startEditing(index)}
                            className="neo-btn"
                            style={{ padding: '0.4rem', borderRadius: '50%' }}
                            title="Edit Row"
                          >
                            <Edit2 size={15} style={{ color: 'var(--accent-blue-gray)' }} />
                          </button>
                          <button
                            onClick={() => handleDeleteRow(index)}
                            className="neo-btn"
                            style={{ padding: '0.4rem', borderRadius: '50%' }}
                            title="Delete Row"
                            disabled={data.length <= 3} // Keep at least 3 rows to fit regression plane
                          >
                            <Trash2 size={15} style={{ color: data.length <= 3 ? '#d1d5db' : '#ef4444' }} />
                          </button>
                        </div>
                      )}
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {isMinimized ? (
        // Minimized Footnote
        <div style={{
          textAlign: 'center',
          color: 'var(--text-muted)',
          fontSize: '0.85rem',
          marginTop: '1rem',
          padding: '0.75rem',
          borderTop: '1px dashed rgba(201, 204, 212, 0.4)',
          backgroundColor: 'rgba(201, 204, 212, 0.05)',
          borderRadius: 'var(--border-radius-sm)'
        }}>
          Showing a preview of the first <strong>3 rows</strong> out of <strong>{data.length} records</strong>. Click <strong>Maximize</strong> to view all or edit.
        </div>
      ) : (
        // Maximized Form Add Row
        <>
          <h4 style={{ marginTop: '1.5rem', marginBottom: '0.75rem', fontFamily: 'Sora', fontSize: '1.05rem' }}>Add New Employee</h4>
          <form onSubmit={handleAddRow} className="form-row">
            <input
              type="number"
              placeholder="Age (e.g. 35)"
              className="neo-input"
              value={newRow.age}
              onChange={e => setNewRow(prev => ({ ...prev, age: e.target.value }))}
              required
            />
            <input
              type="number"
              placeholder="Experience (e.g. 10)"
              className="neo-input"
              value={newRow.experience}
              onChange={e => setNewRow(prev => ({ ...prev, experience: e.target.value }))}
              required
            />
            <input
              type="number"
              placeholder="Income in Rs (e.g. 45000)"
              className="neo-input"
              value={newRow.income}
              onChange={e => setNewRow(prev => ({ ...prev, income: e.target.value }))}
              required
            />
            <button type="submit" className="neo-btn neo-btn-primary">
              <PlusCircle size={16} />
              Add Row
            </button>
          </form>
        </>
      )}
    </div>
  );
}
