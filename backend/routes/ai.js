const express = require('express');
const router = express.Router();
const { GoogleGenerativeAI } = require('@google/generative-ai');

// Initialize Clients
const keys = [
    process.env.GEMINI_API_KEY,
    process.env.GEMINI_API_KEY_2
].filter(k => k && k !== 'YOUR_GEMINI_API_KEY_HERE');

if (keys.length === 0) {
    console.error("No valid Gemini API keys found.");
}

const clients = keys.map(key => new GoogleGenerativeAI(key));

async function generateContentWithFallback(prompt) {
    let lastError = null;

    console.log(`[DEBUG] Keys available: ${clients.length}`);

    for (let i = 0; i < clients.length; i++) {
        try {
            console.log(`[DEBUG] Attempting AI request with Key #${i + 1}`);
            const model = clients[i].getGenerativeModel({ model: "gemini-2.5-flash" });
            const result = await model.generateContent(prompt);
            console.log(`[DEBUG] Key #${i + 1} Success!`);
            return result; // Success
        } catch (err) {
            console.error(`[DEBUG] Key #${i + 1} failed:`, err.status || err.message);
            console.error(`[DEBUG] Full Error:`, JSON.stringify(err, null, 2));
            lastError = err;
            // Continue to next key
        }
    }
    console.error(`[DEBUG] All keys failed.`);
    throw lastError || new Error("All API keys failed");
}

router.post('/prompt', async (req, res) => {
    const { prompt, history } = req.body;

    if (keys.length === 0) {
        return res.status(500).json({
            message: "No valid Gemini API keys found. Check .env file.",
            action: "ERROR"
        });
    }

    try {
        // Construct history string
        let conversationContext = "";
        if (history && Array.isArray(history)) {
            conversationContext = history.map(msg => `${msg.sender === 'user' ? 'User' : 'AI'}: ${msg.text}`).join("\n");
        }

        const systemPrompt = `
        You are an AI assistant for a Task and Expense management app.
        Your goal is to extract structured data from the user's natural language prompt.
        
        Available Actions:
        1. CREATE_TASK: User wants to do something. Fields: title (string), description (string, optional), priority (High, Medium, Low).
        2. CREATE_TRANSACTION: User spent money, gave money, or received money. Fields: type (Expense, Given, Taken), amount (number), description (string), category (string).
        3. MARK_TASK_DONE: User wants to complete a task. Fields: title (string - key words from the task name).
        
        CRITICAL INSTRUCTIONS:
        1. **CONFIDENCE CHECK**: Only fill in fields (priority, category) if you are **100% CONFIDENT** the user explicitly stated them or they are clear from the conversation history.
        2. **NO GUESSING**: If you are not 100% sure, set the value to \`null\`.
        3. **NO DEFAULTS**: Do not default to "Medium" or "General". Use \`null\`.
        
        Output Format (JSON Only):
        {
            "action": "CREATE_TASK" | "CREATE_TRANSACTION" | "MARK_TASK_DONE",
            "data": { 
                "title": "...", 
                "priority": null, // Set to null if missing/uncertain
                "amount": null, 
                "category": null // Set to null if missing/uncertain
            },
            "confirmationMessage": "Brief confirmation"
        }
        `;

        const finalPrompt = `${systemPrompt}\n\nConversation History:\n${conversationContext}\n\nCurrent User Prompt: ${prompt}`;

        const result = await generateContentWithFallback(finalPrompt);
        const responseText = result.response.text();

        // Clean up markdown if present
        const jsonStr = responseText.replace(/```json/g, '').replace(/```/g, '').trim();

        // DEBUG: Write to file
        const fs = require('fs');
        const path = require('path');
        let parsedResult = JSON.parse(jsonStr);

        const debugLog = `
--- TIMESTAMP: ${new Date().toISOString()} ---
RAW AI RESPONSE:
${jsonStr}

PARSED RESULT:
${JSON.stringify(parsedResult, null, 2)}
----------------------------------------------
`;
        fs.appendFileSync('/Users/devansh/Inlay/debug_log.txt', debugLog);

        // HYBRID LOGIC: Check JSON for nulls and ask for clarification

        // Rule 1: Task Priority
        if (parsedResult.action === 'CREATE_TASK' && !parsedResult.data.priority) {
            parsedResult = {
                action: 'REQUEST_INFO',
                missingInfoQuestion: "I can create that task, but what **priority** should I assign? (High, Medium, or Low?)",
                data: parsedResult.data // Preserve extracted data
            };
        }

        // Rule 2: Expense Category
        if (parsedResult.action === 'CREATE_TRANSACTION' && !parsedResult.data.category) {
            parsedResult = {
                action: 'REQUEST_INFO',
                missingInfoQuestion: "Got it. What **category** should this expense be filed under?",
                data: parsedResult.data
            };
        }

        res.json(parsedResult);

    } catch (err) {
        console.error("AI Error:", err);
        res.status(500).json({ message: "Failed to process AI request", error: err.message });
    }
});

module.exports = router;
