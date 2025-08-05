import { internalMutation } from "./_generated/server";

export const cleanDatabase = internalMutation({
  handler: async (ctx) => {
    // Delete all messages
    const messages = await ctx.db.query("messages").collect();
    for (const message of messages) {
      await ctx.db.delete(message._id);
    }
    
    // Delete all chats
    const chats = await ctx.db.query("chats").collect();
    for (const chat of chats) {
      await ctx.db.delete(chat._id);
    }
  },
});
