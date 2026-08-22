import React from 'react'
import {useState} from 'react'
import { ToastContainer, toast } from 'react-toastify';


const MCQ = () => {
  const [file, setFile] = useState(null)
  const [selectedAnswer, setSelectedAnswer] = useState({})
  const [score, setScore] = useState(0)
  const [loading, setLoading] = useState(false)
  const [questions, setQuestions] = useState([])
      const notify = (e) => toast(e,{position: "top-right",
autoClose: 1000});

  const generateMCQs = async () => {
    if (!file) {
      alert("Please upload a file first.");
      return;
    }

    const formData = new FormData();
    formData.append('pdf', file);
    setLoading(true);

    try {
      const response = await fetch('http://localhost:5000/api/upload', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Failed to generate MCQs');
      }

      const data = await response.json();
      console.log(data.questions);
      setQuestions(data.questions);

      // Handle the generated MCQs as needed
    } catch (error) {
      console.error(error);
      alert('Error generating MCQs. Please try again.');
    } finally {
      setLoading(false);
    }

  }
    const answerCheck = (questionIndex, correctAnswer, selectedOption) => {
      if (selectedAnswer[questionIndex]) {
        return;
      }

      setSelectedAnswer((answers) => ({
        ...answers,
        [questionIndex]: selectedOption,
      }));

      if (correctAnswer === selectedOption) {
        setScore((currentScore) => currentScore + 1);
        notify("Correct answer.");
      } else {
        notify("Incorrect answer.");
      }
    }
  return (
    <div>
      <h1>AI mcq generator</h1>
      <input type="file" accept=".pdf" onChange={(e)=> setFile(e.target.files[0])} />
    {file && <p>File uploaded: {file.name}</p>}
    <button onClick={generateMCQs}>Generate MCQs</button>
    {loading && <p>Loading...</p>}
    {questions.map((question, index) => (
      <div key={index}>
        <h3>Question {index + 1}</h3>
        <p>{question.question}</p>
        <ul>
          {question.options.map((option, optionIndex) => (
            <li
              key={optionIndex}
              className={selectedAnswer[index]
                ? option === question.answer
                  ? 'correct'
                  : option === selectedAnswer[index]
                    ? 'incorrect'
                    : 'locked'
                : ''}
              onClick={() => answerCheck(index, question.answer, option)}
            >
              {option}
            </li>
          ))}</ul>
      </div>
    ))}
    {score>=1 && (  <div>
    <p>Score: {score}</p>
    <button onClick={()=>{setScore(0); setSelectedAnswer({});generateMCQs()}}>Reset</button>
     {loading && <p>Loading...</p>}

    </div>)}
    <ToastContainer/>
  
    </div>
  )
}

export default MCQ