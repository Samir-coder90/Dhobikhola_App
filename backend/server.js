require('dotenv').config();
const express = require('express');
const cors = require('cors');
const multer = require('multer');
const {PDFParse} = require('pdf-parse');
const {GoogleGenAI} = require('@google/genai');
const app = express();
app.use(cors());
app.use(express.json());

const port = process.env.PORT || 5000;

const upload = multer({
    storage: multer.memoryStorage()
});

const ai = new GoogleGenAI({
    apiKey: process.env.API_KEY
});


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