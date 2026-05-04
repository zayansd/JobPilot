import { Router } from "express";
import { openai } from "@workspace/integrations-openai-ai-server";

const router = Router();

router.post("/ai/match-score", async (req, res) => {
  try {
    const { jobTitle, jobDescription, requiredSkills, userSkills, userExperience, resumeText } = req.body;

    const prompt = `You are a career expert. Analyze the match between a candidate and a job.

Job Title: ${jobTitle}
Job Description: ${jobDescription}
Required Skills: ${requiredSkills.join(", ")}

Candidate Skills: ${userSkills.join(", ")}
Candidate Experience: ${userExperience ?? "unknown"} years
${resumeText ? `Resume: ${resumeText.substring(0, 500)}` : ""}

Respond with JSON only in this format:
{
  "score": <integer 0-100>,
  "explanation": "<2-3 sentence explanation>",
  "strengths": ["<strength 1>", "<strength 2>", "<strength 3>"],
  "gaps": ["<gap 1>", "<gap 2>"]
}`;

    const completion = await openai.chat.completions.create({
      model: "gpt-5-mini",
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" },
      max_completion_tokens: 1000,
    });

    const result = JSON.parse(completion.choices[0]!.message.content!);
    res.json(result);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed to generate match score" });
  }
});

router.post("/ai/cover-letter", async (req, res) => {
  try {
    const { jobTitle, company, jobDescription, userName, userSkills, userExperience, resumeText } = req.body;

    const prompt = `Write a professional, compelling cover letter for this job application.

Applicant: ${userName}
Applying for: ${jobTitle} at ${company}
Job Description: ${jobDescription}
Applicant Skills: ${userSkills.join(", ")}
Years of Experience: ${userExperience ?? "unknown"}
${resumeText ? `Resume excerpt: ${resumeText.substring(0, 400)}` : ""}

Write a 3-paragraph cover letter that is specific, genuine, and highlights relevant skills. Do not include address headers. Start directly with "Dear Hiring Manager," or the company name.

Respond with JSON: { "coverLetter": "<the letter text>" }`;

    const completion = await openai.chat.completions.create({
      model: "gpt-5-mini",
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" },
      max_completion_tokens: 1500,
    });

    const result = JSON.parse(completion.choices[0]!.message.content!);
    res.json(result);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed to generate cover letter" });
  }
});

router.post("/ai/resume-analyze", async (req, res) => {
  try {
    const { resumeText } = req.body;

    const prompt = `You are a professional resume reviewer. Analyze this resume and provide actionable feedback.

Resume:
${resumeText.substring(0, 2000)}

Respond with JSON only:
{
  "score": <integer 0-100>,
  "summary": "<2-3 sentence overall assessment>",
  "strengths": ["<strength 1>", "<strength 2>", "<strength 3>"],
  "improvements": ["<improvement 1>", "<improvement 2>", "<improvement 3>"],
  "skills": ["<detected skill 1>", "<detected skill 2>", ...],
  "experienceYears": <estimated years as integer>
}`;

    const completion = await openai.chat.completions.create({
      model: "gpt-5-mini",
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" },
      max_completion_tokens: 1200,
    });

    const result = JSON.parse(completion.choices[0]!.message.content!);
    res.json(result);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed to analyze resume" });
  }
});

router.post("/ai/interview-questions", async (req, res) => {
  try {
    const { jobTitle, company, jobDescription, userSkills } = req.body;

    const prompt = `Generate 8 realistic interview questions for this position.

Job: ${jobTitle} at ${company}
Description: ${jobDescription.substring(0, 500)}
Candidate Skills: ${userSkills.join(", ")}

Mix of behavioral, technical, situational, and cultural questions.

Respond with JSON only:
{
  "questions": [
    {
      "id": "q1",
      "question": "<question text>",
      "category": "<behavioral|technical|situational|cultural>",
      "difficulty": "<easy|medium|hard>",
      "tips": "<1-2 tips on how to answer this well>"
    }
  ]
}`;

    const completion = await openai.chat.completions.create({
      model: "gpt-5-mini",
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" },
      max_completion_tokens: 2000,
    });

    const result = JSON.parse(completion.choices[0]!.message.content!);
    res.json(result);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed to generate interview questions" });
  }
});

router.post("/ai/interview-feedback", async (req, res) => {
  try {
    const { question, answer, jobTitle } = req.body;

    const prompt = `You are an expert interviewer. Evaluate this interview answer.

Position: ${jobTitle}
Question: ${question}
Candidate's Answer: ${answer}

Provide detailed, constructive feedback.

Respond with JSON only:
{
  "score": <integer 0-100>,
  "feedback": "<2-3 sentence overall feedback>",
  "strengths": ["<strength 1>", "<strength 2>"],
  "improvements": ["<improvement 1>", "<improvement 2>"],
  "sampleAnswer": "<a strong sample answer in 3-4 sentences>"
}`;

    const completion = await openai.chat.completions.create({
      model: "gpt-5-mini",
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" },
      max_completion_tokens: 1200,
    });

    const result = JSON.parse(completion.choices[0]!.message.content!);
    res.json(result);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed to generate feedback" });
  }
});

export default router;
