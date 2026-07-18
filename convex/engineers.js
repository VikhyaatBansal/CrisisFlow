// convex/engineers.ts
import { mutation } from "./_generated/server";
import { v } from "convex/values";
import { query } from "./_generated/server";

export const saveSpecialization = mutation({
  args: { spec: v.string() , 
    name: v.string()
   },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthenticated");

    // Ab naam aur specialization dono save honge
    await ctx.db.insert("engineers", {
      userId: identity.subject,
      name:  args.name, // Agar Clerk mein name nahi hai toh fallback
      specialization: args.spec,
    });
  },
});
export const getMyProfile = query({
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null;

    return await ctx.db
      .query("engineers")
      .filter((q) => q.eq(q.field("userId"), identity.subject))
      .first();
  },
});
export const getAll = query({ // Ye 'getAll' function yahan hona chahiye
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("engineers").collect();
  },
});