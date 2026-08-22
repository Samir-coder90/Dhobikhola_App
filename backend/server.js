require('dotenv').config();
const express = require('express');
const cors = require('cors');
const multer = require('multer');
const {PDFParse} = require('pdf-parse');
const {GoogleGenAI} = require('@google/genai');
const path = require('path');
const fs = require('fs');
const app = express();
app.use(cors());
app.use(express.json());
const entrancePDF = path.join(__dirname, 'pdfs', 'entrance.pdf');

const port = process.env.PORT || 5000;

const upload = multer({
    storage: multer.memoryStorage()
});

const ai = new GoogleGenAI({
    apiKey: process.env.API_KEY
});
async function generateMCQsfor() {

const prompt = `
You are an expert B.Sc. CSIT entrance examination question generator.

The provided content contains past B.Sc. CSIT entrance examination questions and educational material.

Generate 5 multiple-choice questions based ONLY on the provided content.

The questions should represent different subjects and topics from the provided content whenever possible, including Mathematics, Physics, Chemistry, English, Computer Science, and other subjects present in the content.

Rules:

1. Each question must have exactly 4 options.
2. There must be exactly one correct answer.
3. Do not invent information that is not in the content.
4. Questions should be suitable for the B.Sc. CSIT entrance examination.
5. Questions should test understanding, concepts, formulas, problem-solving ability, and knowledge from the provided past questions.
6. Do not simply copy the past questions. Generate new questions based on the concepts and patterns found in the content.
7. Try to include questions from different subjects instead of generating all questions from one subject.
8. Make the questions clear and unambiguous.
9. Make all four options plausible.
10. Include a short explanation for each answer.
11. Return ONLY valid JSON.
12. Do not use markdown.
13. Do not include anything outside the JSON.

Use this exact structure:

[
  {
    "question": "Question text",
    "options": [
      "Option 1",
      "Option 2",
      "Option 3",
      "Option 4"
    ],
    "answer": "Correct option",
    "explanation": "Why this answer is correct"
  }
]
`;
const response = await ai.interactions.create({
  model: "gemini-3.6-flash",
  input: prompt,
});
return JSON.parse(response.output_text);
}


app.get('/', (req, res) => {
  res.json({ message: 'Welcome to the mcq api server!' });
});
async function generateMCQs(pdfText) {

  const prompt = `
You are an expert educational question generator.

Generate 5 multiple-choice questions based ONLY on the
provided educational content.

Rules:

1. Each question must have exactly 4 options.
2. There must be exactly one correct answer.
3. Do not invent information that is not in the content.
4. Questions should test understanding of the content.
5. Include a short explanation for each answer.
6. Return ONLY valid JSON.
7. Do not use markdown.
8. Do not include anything outside the JSON.

Use this exact structure:

[
  {
    "question": "Question text",
    "options": [
      "Option 1",
      "Option 2",
      "Option 3",
      "Option 4"
    ],
    "answer": "Correct option",
    "explanation": "Why this answer is correct"
  }
]

CONTENT:

${pdfText}
`;
const response = await ai.interactions.create({
  model: "gemini-3.6-flash",
  input: prompt,
});
return JSON.parse(response.output_text);
}
async function generateSummary(pdfText) {

  const prompt = `
You are an expert educational content summarizer.

Generate a clear and concise summary based ONLY on the
provided educational content.

Rules:

1. Summarize the main ideas and important information from the content.
2. Do not invent or add information that is not in the content.
3. Keep the summary concise while preserving the essential meaning.
4. Use simple and clear language.
5. Organize the summary logically and make it easy to understand.
6. Do not include personal opinions or interpretations.
7. Return ONLY valid JSON.
8. Do not use markdown.
9. Do not include anything outside the JSON.

Use this exact structure:

{
"summary": "Concise summary of the provided educational content"
}

CONTENT:
${pdfText}
`;
const response = await ai.interactions.create({
  model: "gemini-3.6-flash",
  input: prompt,
});
return JSON.parse(response.output_text);
}


const generateLangConv = async (pdfText) => {
    const prompt = `
You are an expert language translator.

Translate the provided content from any source language into clear, natural, and accurate English.

Rules:

1. Detect the source language automatically.
2. Translate the entire provided content into English.
3. Preserve the original meaning, context, tone, and intent.
4. Do not add, remove, summarize, or interpret information.
5. Do not invent or modify any information that is not present in the content.
6. Use natural and grammatically correct English.
7. Preserve important formatting, headings, lists, numbers, names, and technical terms whenever possible.
8. If a word, phrase, or technical term has no exact English equivalent, choose the closest accurate English meaning based on the context.
9. Do not provide explanations about the translation or the detected source language.
10. Return ONLY valid JSON.
11. Do not use markdown.
12. Do not include anything outside the JSON.

Use this exact structure:

{
"translation": "Complete English translation of the provided content"
}

CONTENT:
${pdfText}
`;
const response = await ai.interactions.create({
  model: "gemini-3.6-flash",
  input: prompt,
});
return JSON.parse(response.output_text);

}




app.post("/api/upload", upload.single("pdf"), async (req, res) => {
    try{
            if(!req.file){
        return res.status(400).json({ message: "No file uploaded" });
    }
  
   const data = new PDFParse({data: req.file.buffer});
    console.log("pdf text:");
    const result = await data.getText();
    if (!result.text || result.text.trim() === "") {
        return res.status(400).json({ message: "The uploaded PDF is empty or could not be read." });
    }
    const questions = await generateMCQs(result.text);

    console.log(result.text);
    res.json({ success:true, pdfData: result.text, questions, filename: req.file.originalname });
}
catch (error) {
    console.error("Error processing PDF:", error);
    res.status(500).json({ message: "failed to generate mcqs", error: error.message });
}
});
app.post("/api/summary", upload.single("pdf"), async (req, res) => {
    try{
            if(!req.file){
        return res.status(400).json({ message: "No file uploaded" });
    }
    const data = new PDFParse({data: req.file.buffer});
    console.log("pdf text:");
    const result = await data.getText();
    if (!result.text || result.text.trim() === "") {
        return res.status(400).json({ message: "The uploaded PDF is empty or could not be read." });
    }
    const summary = await generateSummary(result.text);
    res.json({ success: true, summary });

}catch (error) {
    console.error("Error processing PDF:", error);
    res.status(500).json({ message: "failed to generate summary", error: error.message });
}
});
app.post("/api/lang", upload.single("pdf"), async (req, res) => {
    try{
            if(!req.file){
        return res.status(400).json({ message: "No file uploaded" });
    }
    const data = new PDFParse({data: req.file.buffer});
    console.log("pdf text:");
    const result = await data.getText();
    if (!result.text || result.text.trim() === "") {
        return res.status(400).json({ message: "The uploaded PDF is empty or could not be read." });
    }
    const langconv = await generateLangConv(result.text);
    res.json({ success: true, langconv });

}catch (error) {
    console.error("Error processing PDF:", error);
    res.status(500).json({ message: "failed to generate summary", error: error.message });
}
});
app.post("/api/entrance-mcq", async (req, res) => {
  try {
    

    const questions = await generateMCQsfor();

    res.json({
      success: true,
      questions
    });
} catch (error) {
    console.error("Error processing entrance PDF:", error);

    res.status(500).json({
      message: "Failed to generate entrance MCQs",
      error: error.message
    });
  }
});





app.get('/api/test-mcqs', async (req, res) => {
  try {
    const text = `Photosynthesis is the process by which green plants
      convert light energy into chemical energy.
      Chlorophyll absorbs light energy.
      Plants use carbon dioxide and water to produce glucose
      and oxygen.`
      const result = await generateMCQs(text);
      console.log(result);
    res.json({ message: "MCQs generated successfully", mcqs: result });
}
catch (error) {
    console.error("Error generating MCQs:", error);
    res.status(500).json({ message: "Error generating MCQs", error: error.message });
}
})







app.get('/api/test-ai', async(req, res) => {
  try{
    const interaction = await ai.interactions.create({
  model: "gemini-3.6-flash",
  input: "Explain how AI works in a few words",
});
console.log("AI test response:", interaction.output_text);
    res.json({ message: "AI test successful", response: interaction });
  } catch (error) {
    console.error("Error testing AI:", error);
    res.status(500).json({ message: "Error testing AI", error: error.message });
  }
});



app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});