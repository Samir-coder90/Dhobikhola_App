import React from 'react'
import {useState} from 'react'


const Lang = () => {
    const [lang, setLang] = useState(null);
     const [file, setFile] = useState(null)
     const [loading, setLoading] = useState(false)
    const generateLangConv = async () => {
    if (!file) {
      alert("Please upload a file first.");
      return;
    }

    const formData = new FormData();
    formData.append('pdf', file);
    setLoading(true);

    try {
      const response = await fetch('http://localhost:5000/api/lang', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Failed to generate translation');
      }

      const data = await response.json();
      console.log(data.langconv);
      setLang(data.langconv);

      // Handle the generated translation as needed
    } catch (error) {
      console.error(error);
      alert('Error generating translation. Please try again.');
    } finally {
      setLoading(false);
    }

  }

  return (
     <div>
      <h1>AI Language Converter</h1>
      <input type="file" accept=".pdf" onChange={(e)=> setFile(e.target.files[0])} />
    {file && <p>File uploaded: {file.name}</p>}
    <button onClick={generateLangConv}>Generate Translation</button>
    {loading && <p>Loading...</p>}
    {lang && (
      <div>
        <h3>Translation</h3>
        <p>{lang.translation}</p>
      </div>
    )}
  
    </div>
  )
}

export default Lang
