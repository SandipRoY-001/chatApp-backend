import { Server, Socket } from "socket.io";
import { verifyToken } from "../utils/jwtToken";
import { parse } from "cookie";
import { User } from "../Model/userModel";
import userDetailsHandler from "./userDetailsHandler";
import messageHandler from "./messageHandler";
import chatHandler from "./chatHandler";
import userHandler from "./userHandler";
import { Chats } from "../Model/chatModel";
import { Types } from "mongoose";

const socketInitialization = (io: Server) => {
  // middleware for auth JWT verify
  io.use((socket: Socket, next) => {
    const cookies = socket.handshake.headers.cookie;
    if (!cookies) return next(new Error("Authentication failed: no cookies"));

    const token = parse(cookies).myApplicationToken;
    if (!token) return next(new Error("Authentication failed: no token"));

    try {
      const decoded = verifyToken(token);
      socket.data = decoded;
      next();
    } catch (err) {
      next(new Error("Authentication failed: token error"));
    }
  });

  io.on("connection", async (socket: Socket) => {
    console.log("a user is connected");
    const userId = socket.data.id;
    if (!userId) socket.disconnect();

    try {
      await User.updateOne({ _id: userId }, { $set: { isOnline: true } });

      const friends = await Chats.aggregate([
        {
          $match: {
            members: new Types.ObjectId(userId),
          },
        },
        {
          $project: {
            _id: 0,
            members: {
              $filter: {
                input: "$members",
                as: "member",
                cond: { $ne: ["$$member", new Types.ObjectId(userId)] },
              },
            },
          },
        },
      ]);

      if (friends && friends.length) {
        const friendList: string[] = [
          ...new Set(
            friends.flatMap((f: { members: Types.ObjectId[] }) =>
              f.members.map((id) => id.toString())
            )
          ),
        ];

        friendList.forEach((id: string) => {
          io.to(id.toString()).emit("friend_Online", {
            friendId: userId,
            isOnline: true,
          });
        });
      }
      console.log("user isOnline");
    } catch (error) {
      socket.disconnect();
    }

    socket.join(userId);

    userDetailsHandler(userId, socket);
    userHandler(userId, socket);
    chatHandler(userId, socket);
    messageHandler(userId, socket, io);

    socket.on("disconnect", () => {
      const room = io.sockets.adapter.rooms.get(userId);
      console.log("im roon size ", room?.size);

      if (room && room.size >= 1) return;

      let retry = 0;

      const tryUpdate = async () => {
        try {
          await User.updateOne({ _id: userId }, { $set: { isOnline: false } });

          const friends = await Chats.aggregate([
            {
              $match: {
                members: new Types.ObjectId(userId),
              },
            },
            {
              $project: {
                _id: 0,
                members: {
                  $filter: {
                    input: "$members",
                    as: "member",
                    cond: { $ne: ["$$member", new Types.ObjectId(userId)] },
                  },
                },
              },
            },
          ]);

          if (friends && friends.length) {
            const friendList: string[] = [
              ...new Set(
                friends.flatMap((f: { members: Types.ObjectId[] }) =>
                  f.members.map((id) => id.toString())
                )
              ),
            ];

            friendList.forEach((id: string) => {
              socket
                .to(id.toString())
                .emit("friend_Offline", { friendId: userId, isOnline: false });
            });
          }
          console.log("user is offline");
          console.log("User disconnected.. ");
        } catch (error) {
          retry++;

          if (retry < 5) {
            setTimeout(tryUpdate, 3000);
          }
        }
      };

      tryUpdate();
    });
  });
};

export default socketInitialization;
