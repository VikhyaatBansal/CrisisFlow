import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

// This lets you add an incident to the dashboard
export const createIncident = mutation({
  args: { title: v.string(), description: v.string() , adminName: v.string()},
  handler: async (ctx, args) => {
    return await ctx.db.insert("incidents", {
      title: args.title,
      description: args.description,
      createdBy: args.adminName,
      status: "Open",
      createdAt: Date.now(),
    });
  },
});

export const updateAfterAI = mutation({
  args: { 
    id: v.id("incidents"), 
    analysis: v.string(), 
    engineerName: v.string(),
    engineerId: v.string() // <--- Naya argument
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.id, {
      aiAnalysis: args.analysis,
      assignedToName: args.engineerName,
      assignedToId: args.engineerId, // <--- Database mein save ho gaya
      status: "In-Progress"
    });
  },
});

// This lets your dashboard "listen" for new incidents automatically
export const getIncidents = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("incidents").collect();
  },
});

export const assignToMe = mutation({
  args: { 
    incidentId: v.id("incidents"),
    userId: v.string(),
    userName: v.string()
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.incidentId, {
      assignedToId: args.userId,    // Schema ke sath match hona chahiye
      assignedToName: args.userName, // Schema ke sath match hona chahiye
      status: "In-Progress",
    });
  },
});

export const analyzeIncident = mutation({
  args: { incidentId: v.id("incidents"), analysis: v.string() },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.incidentId, { aiAnalysis: args.analysis });
  },
});

// Add this inside convex/incidents.js
export const getMyIncidents = query({
  args: { engineerId: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("incidents")
      .filter((q) => q.eq(q.field("assignedToId"), args.engineerId))
      .collect();
  },
});

// Accept incident
export const acceptIncident = mutation({
  args: { incidentId: v.id("incidents") },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.incidentId, { status: "Accepted" });
  },
});

// Reject incident
export const rejectIncident = mutation({
  args: { incidentId: v.id("incidents") },
  handler: async (ctx, args) => {
    // Status wapas 'Open' kar do taaki AI dobara pick kar sake
    await ctx.db.patch(args.incidentId, { 
      status: "Open",
      assignedToId: undefined,
      assignedToName: undefined,
      aiAnalysis: "Rejected by engineer. Re-assigning..." 
    });
  },
});

export const generateUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    return await ctx.storage.generateUploadUrl();
  },
});

export const submitReport = mutation({
  args: { 
    incidentId: v.id("incidents"), 
    reportText: v.string(),
    screenshotStorageId: v.optional(v.string()) // Single attachment id ya string token
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.incidentId, { 
      status: "Pending-Approval", 
      reportText: args.reportText,
      screenshotStorageId: args.screenshotStorageId 
    });
  },
});