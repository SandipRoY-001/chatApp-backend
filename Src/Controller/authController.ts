import { Request, Response } from "express";
import * as authServices from "../Services/authService";
import { generateToken } from "../utils/jwtToken";
import CustomError from "../utils/customErr";
import { encryptPhoneNum } from "../utils/phNumcrypto";

export const sendOtp = async (
  req: Request<{}, {}, { phoneNumber: number }>,
  res: Response<{ success: boolean; message: string }>
) => {
  const { phoneNumber } = req.body;

  const result = await authServices.sendOtp(phoneNumber);

  res.status(result.success ? 200 : 400).json(result);
};

export const verifyOtp = async (
  req: Request<{}, {}, { phoneNumber: number; otp: number }>,
  res: Response<authServices.IverifyOtp>
) => {
  const { phoneNumber, otp } = req.body;

  const encryptedPhoneNumber = encryptPhoneNum(phoneNumber.toString());
  if (!encryptedPhoneNumber)
    return res.status(422).json({ success: false, message: "invalied input " });

  const result = await authServices.verifyOtp(encryptedPhoneNumber, otp);

  if (result.success && result.isNew) {
    res.status(200).json(result);
  } else if (result.success && result.user) {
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

    res.status(200).json({
      success: result.success,
      message: result.message,
      isNew: result.isNew,
    });
  } else {
    throw new CustomError("something went wrong", 400);
  }
};
