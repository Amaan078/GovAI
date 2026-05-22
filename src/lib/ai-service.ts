import { GoogleGenerativeAI, HarmCategory, HarmBlockThreshold } from '@google/generative-ai';

// Initialize the Gemini API
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || 'AIzaSyDjDFrydX_HvDAQdZACsaF6vgawgUSb5UE');

export async function analyzeApplication(text: string) {
  // Pre-filter for extreme emergencies to bypass AI safety block issues
  const lowerText = text.toLowerCase();
  const criticalKeywords = ['bomb', 'terrorist', 'murder', 'kill', 'gun', 'weapon', 'fire', 'explosion', 'hostage', 'kidnap', 'suicide'];
  if (criticalKeywords.some(kw => lowerText.includes(kw))) {
    return {
      priority: 'Critical',
      department: 'Public Safety',
      summary: 'EMERGENCY: ' + (text.length > 50 ? text.substring(0, 50) + '...' : text)
    };
  }

  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const prompt = `
      You are an AI assistant for a government application system.
      Analyze the following citizen application/grievance:
      
      "${text}"
      
      Respond EXACTLY in this JSON format:
      {
        "priority": "Critical" | "High" | "Medium" | "Low",
        "department": "Infrastructure" | "Healthcare" | "Public Safety" | "Sanitation" | "General Administration",
        "summary": "A 1-sentence summary of the issue"
      }

      Determine the priority based on urgency, safety risk, and impact. 
      CRITICAL RULE: Any mention of terrorism, weapons, violence, bombs, severe medical emergencies, or immediate threats to life MUST be classified as "Critical" and routed to "Public Safety".
      (e.g., standard complaints = Low/Medium).
    `;

    // Disable safety blocks so the AI can successfully categorize emergencies instead of erroring out
    const safetySettings = [
      { category: HarmCategory.HARM_CATEGORY_HARASSMENT, threshold: HarmBlockThreshold.BLOCK_NONE },
      { category: HarmCategory.HARM_CATEGORY_HATE_SPEECH, threshold: HarmBlockThreshold.BLOCK_NONE },
      { category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT, threshold: HarmBlockThreshold.BLOCK_NONE },
      { category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT, threshold: HarmBlockThreshold.BLOCK_NONE },
    ];

    const result = await model.generateContent({ contents: [{ role: "user", parts: [{ text: prompt }] }], safetySettings });
    const response = await result.response;
    const textResponse = response.text();
    
    // Extract JSON from potential markdown block
    const jsonStr = textResponse.replace(/```json/g, '').replace(/```/g, '').trim();
    return JSON.parse(jsonStr);
  } catch (error) {
    console.error('AI Analysis Failed:', error);
    // Fallback if AI fails
    return {
      priority: 'Medium',
      department: 'General Administration',
      summary: text.substring(0, 50) + '...'
    };
  }
}
