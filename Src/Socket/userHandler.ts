import fs from "fs";
import { Socket } from "socket.io";
import { User } from "../Model/userModel";
import {
  handleGetProfilePic,
  handleProfilePic,
} from "../utils/HandleProfilePic";
import { Chats } from "../Model/chatModel";
import { decryptPhoneNum, encryptPhoneNum } from "../utils/phNumcrypto";

const userHandler = (userId: string, socket: Socket) => {
  socket.on("search_User", async (phoneNumber: string, callback) => {
    if (isNaN(Number(phoneNumber)))
      return callback({ success: false, message: "invalid credentials" });

    try {
      phoneNumber = encryptPhoneNum(phoneNumber);
      const user = await User.findOne({ phoneNumber }).lean();

      if (!user) return callback({ success: false, message: "no user found" });

      return callback({
        success: true,
        message: "user Successfully",
        user,
      });
    } catch (error) {
      return callback({
        success: false,
        message: "Something went wrong please try again",
      });
    }
  });

  socket.on(
    "update_User",
    async (
      values: {
        userName: string;
        oldPhoneNumber: string;
        newPhoneNumber: string;
        bio: string;
        profilePic: string;
      },
      callback
    ) => {
      let filePath;

      try {
        // Handle profilePic if provided
        if (values.profilePic?.startsWith("data:image")) {
          const { profilePic, savedPath } = handleProfilePic(
            userId,
            values.profilePic
          );
          filePath = savedPath;
          values.profilePic = profilePic;
        }

        // handle phone number updation if values have oldPhoneNum and  newPhoneNum fields
        if (values.oldPhoneNumber && values.newPhoneNumber) {
          const user = await User.findOne(
            { _id: userId },
            { phoneNumber: 1, _id: 0 }
          ).lean();

          if (!user) {
            return callback({ success: false, message: "No user found" });
          }

          if (user.phoneNumber !== values.oldPhoneNumber) {
            return callback({
              success: false,
              message: "Old phone number mismatch",
            });
          }

          values.newPhoneNumber = encryptPhoneNum(values.newPhoneNumber);

          const updateUser = await User.updateOne(
            { _id: userId },
            { phoneNumber: values.newPhoneNumber }
          );

          if (updateUser.modifiedCount <= 0) {
            return callback({
              success: false,
              message: "Phone number already exists no change made",
            });
          }
          values.newPhoneNumber = decryptPhoneNum(values.newPhoneNumber);

          const friends = await Chats.find(
            { members: userId },
            { members: 1, _id: 0 }
          ).lean();

          if (friends && friends.length) {
            const friendList: string[] = [
              ...new Set(
                friends.flatMap((obj) => obj.members.map((id) => id.toString()))
              ),
            ];

            friendList.forEach((id) =>
              socket.to(id).emit("friendFields_Update", {
                _id: userId.toString(),
                phoneNumber: values.newPhoneNumber,
              })
            );
          } else {
            socket.to(userId).emit("friendFields_Update", {
              _id: userId.toString(),
              phoneNumber: values.newPhoneNumber,
            });
          }

          return callback({
            success: true,
            message: "Phone number updated successfully",
            values: { phoneNumber: values.newPhoneNumber },
          });
        }

        // handle other fields userName, bio, profilePic if present
        const updateUser = await User.updateOne({ _id: userId }, values);

        if (updateUser.modifiedCount > 0) {
          if (values.profilePic) {
            const image: string | null = handleGetProfilePic(userId.toString());
            if (image) {
              values.profilePic = image;
            }
          }
          const myFriends = await Chats.find(
            { members: userId },
            { members: 1, _id: 0 }
          ).lean();

          if (myFriends?.length) {
            const emitList = [
              ...new Set(
                myFriends.flatMap((obj) =>
                  obj.members.map((id) => id.toString())
                )
              ),
            ];

            emitList.forEach((id) =>
              socket.to(id).emit("friendFields_Update", {
                _id: userId.toString(),
                ...values,
              })
            );
          } else {
            socket.to(userId).emit("friendFields_Update", {
              _id: userId.toString(),
              ...values,
            });
          }

          return callback({
            success: true,
            message: "User info updated successfully",
            values,
          });
        } else {
          callback({
            success: false,
            message: "No changes detected or already exist",
          });
        }
      } catch (error) {
        if (filePath && fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }

        callback({ success: false, message: "Failed to update user" });
      }
    }
  );
};

export default userHandler;
