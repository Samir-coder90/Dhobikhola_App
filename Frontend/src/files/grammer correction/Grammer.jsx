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
You are an expert English grammar and writing correction assistant.

Correct the grammar of the provided content while preserving its original meaning and intent.

Rules:

1. Identify and correct grammar, spelling, punctuation, sentence structure, and word usage errors.
2. Preserve the original meaning and intent of the content.
3. Do not add new information or ideas that are not present in the content.
4. Do not summarize or remove important information.
5. Improve sentence clarity and readability where necessary.
6. Use natural and grammatically correct English.
7. Preserve names, numbers, technical terms, headings, and important formatting whenever possible.
8. If a sentence is already grammatically correct, keep its meaning and wording unchanged.
9. Do not provide explanations, suggestions, or comments about the corrections.
10. Return ONLY valid JSON.
11. Do not use markdown.
12. Do not include anything outside the JSON.

Use this exact structure:

{
  "correctedText": "Complete grammatically corrected version of the provided content"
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




app.post("/api/grammar", upload.single("pdf"), async (req, res) => {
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