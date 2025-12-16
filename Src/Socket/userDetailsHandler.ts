import { Socket } from "socket.io";
import { User } from "../Model/userModel";
import { Chats } from "../Model/chatModel";
import { attachProfilePicBase64 } from "../Model/userModel";

const userDetailsHandler = async (userId: string, socket: Socket) => {
  socket.on("my_Details", async (_, callback) => {
    try {
      const user = await User.findOne({ _id: userId }).lean();
      if (!user) return callback({ success: false, message: "No user found" });

      const userChat = await Chats.aggregate([
        {
          $match: {
            members: user._id,
            lastMessage: { $ne: null },
          },
        },
        {
          $addFields: {
            members: {
              $filter: {
                input: "$members",
                as: "member",
                cond: {
                  $ne: ["$$member", user._id],
                },
              },
            },
          },
        },
        {
          $lookup: {
            from: "chatusers",
            localField: "members",
            foreignField: "_id",
            as: "members",
          },
        },
        {
          $lookup: {
            from: "chatmessages",
            localField: "lastMessage",
            foreignField: "_id",
            as: "lastMessage",
          },
        },
        { $unwind: "$lastMessage" },
      ]);

      for (const chat of userChat) {
        if (Array.isArray(chat.members)) {
          chat.members.forEach(attachProfilePicBase64);
        }
      }

      callback({ success: true, user, userChat });
    } catch (error) {
      callback({ success: false, message: "Something went wrong" });
    }
  });
};

export default userDetailsHandler;
