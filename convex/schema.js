// convex/schema.ts
import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  incidents: defineTable({
    title: v.string(),
    description: v.string(),
    status: v.union(v.literal("Open"), v.literal("In-Progress"), v.literal("Resolved"),v.literal("Rejected"),v.literal("Accepted")),
    assignedToId: v.optional(v.string()),
    assignedToName: v.optional(v.string()),
    aiAnalysis: v.optional(v.string()), // AI ka output yahan jayega
    createdAt: v.number(),
    createdBy: v.optional(v.string()),
  }),
  engineers: defineTable({
    userId: v.string(), 
    name: v.string(),           // Yeh add kiya
    specialization: v.string(), 
}),
admins: defineTable({
  userId: v.string(),
  name: v.string(), // Admin ka naam
}),
});