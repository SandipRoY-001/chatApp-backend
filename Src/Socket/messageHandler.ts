import { Socket, Server } from "socket.io";
import { Imessage, Message } from "../Model/messageModel";
import { Chats } from "../Model/chatModel";

const messageHandler = (userId: string, socket: Socket, io: Server) => {
  socket.on("prev_Messages", async (chatId: string, callback) => {
    try {
      const chat = await Chats.findOne({
        _id: chatId,
        [`clearAt.${userId}`]: { $exists: true },
      }).lean();

      if (chat && chat.clearAt[userId]) {
        const clearAt = chat.clearAt[userId];

        const messages = await Message.find({
          chatId,
          createdAt: { $gte: clearAt },
        })
          .sort({ createdAt: 1 })
          .populate("sender")
          .lean();

        return callback({
          success: true,
          message: "message fatch Successfully",
          messages,
        });
      }

      const messages = await Message.find({ chatId }).populate("sender").lean();

      return callback({
        success: true,
        message: "message fatch Successfully",
        messages,
      });
    } catch (error) {
      return callback({
        success: false,
        message: "failed to get messages try again...",
      });
    }
  });

  socket.on("send_Message", async (userData: Imessage, callback) => {
    if (!userData.text?.trim()?.toString()) {
      return callback({ success: false, message: "No message" });
    }
    try {
      const message = await (await Message.create(userData)).populate("sender");

      if (message) {
        const friends = await Chats.findOneAndUpdate(
          { _id: userData.chatId },
          { $set: { lastMessage: message._id } },
          {
            new: true,
            projection: { members: 1 },
            lean: true,
          }
        );

        if (friends?.members?.length) {
          friends.members.forEach((id) => {
            io.to(id.toString()).emit("recevie_Message", message);
          });

          return callback({
            success: true,
            message: "message send successfully",
          });
        }
      }
    } catch (error) {
      callback({ success: false, message: "Failed to create message" });
    }
  });
};

export default messageHandler;
