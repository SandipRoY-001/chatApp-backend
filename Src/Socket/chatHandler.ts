import { Socket } from "socket.io";
import { Chats } from "../Model/chatModel";
import { IuserDoc } from "../Model/userModel";
import { Types } from "mongoose";

const chatHandler = (userId: string, socket: Socket) => {
  socket.on("create_Chat", async (members: string[], callback) => {
    try {
      const findChat = await Chats.findOne({
        members: { $all: members },
        $expr: { $eq: [{ $size: "$members" }, members.length] },
      })
        .select("_id")
        .lean();

      if (findChat) {
        return callback({
          success: true,
          message: "User found",
          chatId: findChat._id,
          isBlock: findChat.isBlock,
        });
      }

      const createdChat = await Chats.create({ members });
      const newChat = await createdChat.populate<{ members: IuserDoc[] }>(
        "members"
      );

      (newChat.members as IuserDoc[]).forEach((userObj: IuserDoc) => {
        socket.to(userObj._id.toString()).emit("new_Chat", newChat.toObject());
      });

      return callback({
        success: true,
        message: "Chat created successfully",
        newChat: newChat.toObject(),
      });
    } catch (error) {
      return callback({
        success: false,
        message: "Failed to create chat",
      });
    }
  });

  socket.on("clear_Chat", async (chatId: string, callback) => {
    if (!Types.ObjectId.isValid(chatId))
      return callback({ success: false, message: "failed to clear chat" });
    try {
      const clearChat = await Chats.updateOne(
        { _id: chatId },
        { $set: { [`clearAt.${userId}`]: new Date() } }
      );

      return callback({
        success: true,
        message: "clearing chat successfully",
      });
    } catch (error) {
      callback({ success: false, message: "failed to clear chat" });
    }
  });

  socket.on(
    "block_Unblock_Chat",
    async (
      userData: { friendId: string; chatId: string; isBlock: string | null },
      callback
    ) => {
      if (
        !Types.ObjectId.isValid(userData.chatId) &&
        !Types.ObjectId.isValid(userData.friendId)
      )
        return callback({ success: false, message: "failed to block chat" });
      try {
        const blockUnblockChat = await Chats.updateOne(
          { _id: userData.chatId },
          { $set: { isBlock: userData.isBlock } }
        );

        if (blockUnblockChat.modifiedCount > 0)
          socket.to(userData.friendId.toString()).emit("friend_block_unblock", {
            chatId: userData.chatId,
            isBlock: userData.isBlock,
          });

        return callback({
          success: true,
          message: `${userData.isBlock ? "Block" : "Unblock"} successfully`,
          isBlock: userData.isBlock,
        });
      } catch (error) {
        return callback({ success: false, message: "failed to block User" });
      }
    }
  );
};

export default chatHandler;
