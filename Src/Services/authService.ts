import { IuserDoc, User } from "../Model/userModel";
import CustomError from "../utils/customErr";

export interface IverifyOtp {
  success: boolean;
  message: string;
  isNew?: boolean;
  user?: IuserDoc;
}
export const sendOtp = async (
  phoneNumber: number
): Promise<{ success: boolean; message: string }> => {
  return { success: true, message: `OTP send to the ${phoneNumber} ` };
};

export const verifyOtp = async (
  phoneNumber: string,
  otp: number
): Promise<IverifyOtp> => {
  if (otp !== 654321) throw new CustomError("invalid OTP", 400);
  const user = await User.findOne({ phoneNumber }).lean();

  if (!user) {
    return {
      success: true,
      message: " otp verify successfully",
      isNew: !user,
    };
  }

  return {
    success: true,
    message: " otp verify successfully",
    isNew: !user,
    user,
  };
};
