import React from 'react'
import {useState} from 'react'


const Summary = () => {
    const [summary, setSummary] = useState(null);
     const [file, setFile] = useState(null)
     const [loading, setLoading] = useState(false)
    const generateSummary = async () => {
    if (!file) {
      alert("Please upload a file first.");
      return;
    }

    const formData = new FormData();
    formData.append('pdf', file);
    setLoading(true);

    try {
      const response = await fetch('http://localhost:5000/api/summary', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Failed to generate summary');
      }

      const data = await response.json();
      console.log(data.summary);
      setSummary(data.summary);

      // Handle the generated summary as needed
    } catch (error) {
      console.error(error);
      alert('Error generating summary. Please try again.');
    } finally {
      setLoading(false);
    }

  }

  return (
     <div>
      <h1>AI Summary generator</h1>
      <input type="file" accept=".pdf" onChange={(e)=> setFile(e.target.files[0])} />
    {file && <p>File uploaded: {file.name}</p>}
    <button onClick={generateSummary}>Generate Summary</button>
    {loading && <p>Loading...</p>}
    {summary && (
      <div>
        <h3>Summary</h3>
        <p>{summary.summary}</p>
      </div>
    )}
  
    </div>
  )
}

export default Summary
