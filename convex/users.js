// convex/users.ts
import { query } from "./_generated/server";

export const getMyRole = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null;
    
    // Clerk ka publicMetadata yahan seedha milta hai!
    return identity?.publicMetadata?.role;
  },
});