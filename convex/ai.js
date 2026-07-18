import { action } from "./_generated/server";
import { v } from "convex/values";
import { api } from "./_generated/api";

export const processIncident = action({
  args: { incidentId: v.id("incidents"), description: v.string() },
  handler: async (ctx, args) => {
    const engineers = await ctx.runQuery(api.engineers.getAll);
    const engList = engineers.map(e => `Name: ${e.name}, ID: ${e._id}, Specialization: ${e.specialization}`).join(" | ");

    const prompt = `
      You are an expert technical dispatcher.
      Analyze this incident: "${args.description}".
      Here are the available engineers: ${engList}.
      
      Task: Match the incident to the most appropriate engineer based on their specialization.
      You MUST respond ONLY with the following JSON object:
      {
        "analysis": "Brief technical summary of the assignment",
        "assignedName": "Name from the list",
        "assignedId": "ID from the list"
      }
    `;

    const url = "https://api.groq.com/openai/v1/chat/completions";

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.GROQ_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" }
      }),
    });

    const result = await response.json();
    
    // Check if Groq returned a valid response
    if (!result.choices || result.choices.length === 0) {
      throw new Error("Groq returned no response: " + JSON.stringify(result));
    }

    // Parse the JSON from Groq's message content
    const aiData = JSON.parse(result.choices[0].message.content);

    // Update the incident with AI's decision
    await ctx.runMutation(api.incidents.updateAfterAI, {
      id: args.incidentId,
      analysis: aiData.analysis,
      engineerName: aiData.assignedName,
      engineerId: aiData.assignedId
    });

    return { success: true, assignedTo: aiData.assignedName };
  },
});