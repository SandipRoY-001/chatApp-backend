import mongoose from "mongoose";
import fs from "fs";
import { Iuser, IuserDoc, User } from "../Model/userModel";
import CustomError from "../utils/customErr";
import { handleProfilePic } from "../utils/HandleProfilePic";

export interface IcreateUser {
  success: boolean;
  message: string;
  user?: IuserDoc;
}

export const createUser = async (userObject: Iuser): Promise<IcreateUser> => {
  const _id = new mongoose.Types.ObjectId();

  const { profilePic, savedPath } = handleProfilePic(
    _id.toString(),
    userObject.profilePic
  );

  const filePath = savedPath;
  userObject.profilePic = profilePic;

  try {
    const user = await User.create({ _id, ...userObject });
    return { success: true, message: "user create successfully", user };
  } catch (error) {
    if (filePath && fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
    throw new CustomError("failed to create user", 400);
  }
};
