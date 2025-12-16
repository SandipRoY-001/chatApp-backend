import { Request, Response } from "express";
import { Iuser } from "../Model/userModel";
import * as userServices from "../Services/userServices";
import { generateToken } from "../utils/jwtToken";
import CustomError from "../utils/customErr";
import { encryptPhoneNum } from "../utils/phNumcrypto";

export const createUser = async (
  req: Request<{}, {}, Iuser>,
  res: Response<userServices.IcreateUser>
) => {
  const { userName, bio, phoneNumber, profilePic } = req.body;
  const encryptedPhoneNumber = encryptPhoneNum(phoneNumber.toString());

  const result = await userServices.createUser({
    userName,
    bio,
    phoneNumber: encryptedPhoneNumber,
    profilePic,
  });

  if (result.success && result.user) {
    const token = generateToken({
      name: result.user.userName,
      id: result.user._id.toString(),
    });

    res.cookie("myApplicationToken", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
    res.status(200).json({ success: result.success, message: result.message });
  } else {
    throw new CustomError("failed to create user", 500);
  }
};
