import { useState } from 'react';
import axios from 'axios';

import './App.css';

function App() {

  const [isSubmitted, setIsSubmitted] = useState(false);
  const [data, setData] = useState({
    input: ""
  });
  const [isValidJson, setIsValidJson] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [selectedOptions, setSelectedOptions] = useState([]);
  const [responseData, setResponseData] = useState(null);

  async function handleSubmit(event) {
    event.preventDefault();
    const url = `${import.meta.env.VITE_BACKEND_URL || "http://localhost:3000"}/bfhl`;

    let obj;

    try {
      obj = JSON.parse(data.input);
      setIsValidJson(true);
      setErrorMessage("");
    } catch {
      setIsValidJson(false);
      setIsSubmitted(false);
      setResponseData(null);
      setErrorMessage("Invalid JSON. Please correct it.");
      return;
    }

    try {
      const response = await axios.post(url, obj);
      setResponseData(response.data);
      setIsSubmitted(true);
      setSelectedOptions([]);
    }
    catch (error) {
      setIsSubmitted(false);
      setResponseData(null);
      setErrorMessage(error.response?.data?.error || "Unable to process the request.");
    }
  }

  const displayData = (items) => {
    if (items && items.length) {
      return items.join(", ");
    }

    return "[]";
  }

  const handleChange = (event) => {
    setData({
      ...data,
      input: event.target.value
    });
    setIsSubmitted(false);
    setIsValidJson(true);
    setErrorMessage("");
    setResponseData(null);
  };

  const handleSelectChange = (event) => {
    const values = Array.from(event.target.selectedOptions, option => option.value);
    setSelectedOptions(values);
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
      label: "Highest lowercase alphabet",
      data: responseData?.highest_lowercase_alphabet
    }
  };

  return (
    <>
      <h1>Bajaj Finserv Health API</h1>
      <form onSubmit={handleSubmit}>
        <textarea
          placeholder='Enter JSON like {"data":["A","C","z"]}'
          value={data.input}
          onChange={handleChange}
          rows={10}
          cols={50}
        />
        <br />
        <button disabled={isSubmitted}>
          {isSubmitted ? 'Submitted' : 'Submit'}
        </button>
      </form>
      {(!isValidJson || errorMessage) && (
        <p style={{ color: 'red' }}>
          {errorMessage}
        </p>
      )}

      <br />
      {responseData && (
        <div>
          <label htmlFor="response-filter">Response filter</label>
          <br />
          <select
            id="response-filter"
            multiple
            value={selectedOptions}
            onChange={handleSelectChange}
          >
            <option value="alphabets">Alphabets</option>
            <option value="numbers">Numbers</option>
            <option value="highest_lowercase_alphabet">Highest lowercase alphabet</option>
          </select>

          <h3>Response Data</h3>
          {selectedOptions.length ? (
            selectedOptions.map((option) => (
              <p key={option}>
                <strong>{responseMap[option].label}: </strong>
                {displayData(responseMap[option].data)}
              </p>
            ))
          ) : (
            <p>Please select at least one option.</p>
          )}
        </div>
      )}

    </>
  );
}

export default App;
