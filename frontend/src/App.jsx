import { useState, useEffect, useRef } from 'react';
import axios from 'axios';

function App() {
  const [data, setData] = useState({ input: "" });
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isValidJson, setIsValidJson] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [selectedOptions, setSelectedOptions] = useState([]);
  const [responseData, setResponseData] = useState(null);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const dropdownRef = useRef(null);

  // 1. Force the page title to be the roll number
  useEffect(() => {
    document.title = import.meta.env.VITE_ROLL_NUMBER || "0827CS231039";
  }, []);

  // Close dropdown if user clicks outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Clean and sanitize copy-pasted double quotes (curly quotes)
  const sanitizeJsonString = (str) => {
    return str
      .replace(/[\u201c\u201d]/g, '"') // replace double curly quotes
      .replace(/[\u2018\u2019]/g, "'"); // replace single curly quotes
  };

  const handleChange = (event) => {
    setData({
      input: event.target.value
    });
    setIsSubmitted(false);
    setIsValidJson(true);
    setErrorMessage("");
    setResponseData(null);
  };

  async function handleSubmit(event) {
    event.preventDefault();
    const cleanInput = sanitizeJsonString(data.input.trim());

    if (!cleanInput) {
      setIsValidJson(false);
      setErrorMessage("Input is empty.");
      return;
    }

    let parsedJson;
    try {
      parsedJson = JSON.parse(cleanInput);
      setIsValidJson(true);
      setErrorMessage("");
    } catch (err) {
      setIsValidJson(false);
      setErrorMessage("Invalid JSON format. Please verify double quotes and syntax.");
      return;
    }

    // Call REST API
    const baseUrl = import.meta.env.VITE_BACKEND_URL || "http://localhost:8080";
    const url = `${baseUrl}/bfhl`;

    try {
      setIsSubmitted(true);
      const response = await axios.post(url, parsedJson);
      setResponseData(response.data);
      // Pre-select options on success so the user sees results immediately
      setSelectedOptions(['alphabets', 'numbers', 'highest_lowercase_alphabet']);
    } catch (error) {
      setIsSubmitted(false);
      setResponseData(null);
      setErrorMessage(error.response?.data?.error || "Failed to communicate with API server.");
    }
  }

  const dropdownOptions = [
    { value: 'alphabets', label: 'Alphabets' },
    { value: 'numbers', label: 'Numbers' },
    { value: 'highest_lowercase_alphabet', label: 'Highest lowercase alphabet' }
  ];

  const handleToggleOption = (value) => {
    if (selectedOptions.includes(value)) {
      setSelectedOptions(selectedOptions.filter(opt => opt !== value));
    } else {
      setSelectedOptions([...selectedOptions, value]);
    }
  };

  const handleRemoveOption = (event, value) => {
    event.stopPropagation();
    setSelectedOptions(selectedOptions.filter(opt => opt !== value));
  };

  const displayData = (items) => {
    if (items && items.length) {
      return items.map((item, idx) => (
        <span key={idx} className="badge">{item}</span>
      ));
    }
    return <span className="badge-empty">None</span>;
  };

  const responseMap = {
    alphabets: {
      label: "Alphabets",
      data: responseData?.alphabets
    },
    numbers: {
      label: "Numbers",
      data: responseData?.numbers
    },
    highest_lowercase_alphabet: {
      label: "Highest Lowercase Alphabet",
      data: responseData?.highest_lowercase_alphabet
    }
  };

  return (
    <div className="app-container">
      <header>
        <h1>Bajaj Dev Challenge</h1>
        <p className="subtitle">REST API Tester | Roll Number: {import.meta.env.VITE_ROLL_NUMBER || "0827CS231039"}</p>
      </header>

      <main className="glass-panel">
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="json-input">JSON Payload Input</label>
            <textarea
              id="json-input"
              className="json-textarea"
              placeholder='Enter JSON here. E.g.
{
  "data": ["M", "1", "334", "4", "B", "Z", "a", "7"],
  "file_b64": "data:image/png;base64,aGVsbG8="
}'
              value={data.input}
              onChange={handleChange}
            />
          </div>
          
          <button type="submit" className="btn-submit">
            Process Request
          </button>
        </form>

        {(!isValidJson || errorMessage) && (
          <div className="alert alert-error">
            <span>⚠️</span>
            <div>{errorMessage}</div>
          </div>
        )}

        {responseData && (
          <div className="alert alert-success">
            <span>✓</span>
            <div>Request processed successfully! Use the filter below to view data.</div>
          </div>
        )}

        {responseData && (
          <div>
            {/* Custom Multi-Select Dropdown */}
            <div className="multiselect-container" ref={dropdownRef}>
              <label className="form-label" style={{ marginBottom: '8px', display: 'block' }}>
                Filter Response Fields
              </label>
              
              <div 
                className={`multiselect-header ${isDropdownOpen ? 'open' : ''}`}
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              >
                {selectedOptions.length === 0 ? (
                  <span className="multiselect-placeholder">Select fields to display...</span>
                ) : (
                  selectedOptions.map(val => {
                    const matchedOpt = dropdownOptions.find(o => o.value === val);
                    return (
                      <span key={val} className="multiselect-tag">
                        {matchedOpt?.label}
                        <span 
                          className="multiselect-tag-close"
                          onClick={(e) => handleRemoveOption(e, val)}
                        >
                          ×
                        </span>
                      </span>
                    );
                  })
                )}
                <span className="multiselect-arrow"></span>
              </div>

              {isDropdownOpen && (
                <div className="multiselect-dropdown">
                  {dropdownOptions.map(opt => {
                    const isSelected = selectedOptions.includes(opt.value);
                    return (
                      <div 
                        key={opt.value}
                        className={`multiselect-option ${isSelected ? 'selected' : ''}`}
                        onClick={() => handleToggleOption(opt.value)}
                      >
                        <div className="multiselect-checkbox"></div>
                        <span>{opt.label}</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Filtered Responses */}
            <div className="response-container">
              <h3>Filtered Response Data</h3>
              
              {selectedOptions.length > 0 ? (
                selectedOptions.map(optionKey => {
                  const item = responseMap[optionKey];
                  return (
                    <div key={optionKey} className="response-card">
                      <div className="response-title">{item.label}</div>
                      <div className="badge-list">
                        {displayData(item.data)}
                      </div>
                    </div>
                  );
                })
              ) : (
                <p style={{ color: 'var(--text-secondary)', fontStyle: 'italic', marginTop: '8px' }}>
                  Please select at least one filter option above to display response data.
                </p>
              )}

              {/* Extra Response Info (Prime status & File details) */}
              <div className="response-card" style={{ marginTop: '16px', background: 'rgba(255,255,255,0.01)' }}>
                <div className="response-title" style={{ color: 'var(--text-secondary)' }}>
                  Extra Payload Information
                </div>
                
                <div className="file-grid">
                  <div className="file-info-item">
                    <div className="file-info-label">Is Prime Found?</div>
                    <div className="file-info-val" style={{ color: responseData.is_prime_found ? '#34d399' : '#f87171' }}>
                      {responseData.is_prime_found ? "YES" : "NO"}
                    </div>
                  </div>

                  <div className="file-info-item">
                    <div className="file-info-label">File Valid?</div>
                    <div className="file-info-val" style={{ color: responseData.file_valid ? '#34d399' : '#f87171' }}>
                      {responseData.file_valid ? "YES" : "NO"}
                    </div>
                  </div>

                  {responseData.file_valid && (
                    <>
                      <div className="file-info-item">
                        <div className="file-info-label">MIME Type</div>
                        <div className="file-info-val">{responseData.file_mime_type}</div>
                      </div>
                      <div className="file-info-item">
                        <div className="file-info-label">File Size</div>
                        <div className="file-info-val">{responseData.file_size_kb} KB</div>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        <footer className="profile-footer">
          <div className="profile-item">User ID: <span>{responseData?.user_id || import.meta.env.VITE_USER_NAME}</span></div>
          <div className="profile-item">Email: <span>{responseData?.email || import.meta.env.VITE_EMAIL}</span></div>
          <div className="profile-item">Roll Number: <span>{responseData?.roll_number || import.meta.env.VITE_ROLL_NUMBER}</span></div>
        </footer>
      </main>
    </div>
  );
}

export default App;
