// convex/admins.ts
import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const saveAdminProfile = mutation({
  args: { name: v.string() },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthenticated");
    await ctx.db.insert("admins", { userId: identity.subject, name: args.name });
  },
});

export const getAdminProfile = query({
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null;
    return await ctx.db.query("admins").filter((q) => q.eq(q.field("userId"), identity.subject)).first();
  },
});