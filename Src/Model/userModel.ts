import { Schema, model, Document, Types } from "mongoose";
import { handleGetProfilePic } from "../utils/HandleProfilePic";
import { decryptPhoneNum } from "../utils/phNumcrypto";

export interface Iuser {
  userName: string;
  phoneNumber: string;
  profilePic: string;
  bio: string;
  isOnline?: boolean;
}

export interface IuserDoc extends Iuser, Document {
  _id: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IuserDoc>(
  {
    userName: { type: String, required: true },
    phoneNumber: { type: String, required: true, unique: true },
    profilePic: { type: String },
    bio: {
      type: String,
      default: "I'm using this chat app. Let's connect!",
    },
    isOnline: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export function attachProfilePicBase64(doc: any) {
  if (!doc || !doc._id) return;

  try {
    const base64 = handleGetProfilePic(doc._id.toString());
    if (base64) {
      doc.profilePic = base64;
    }

    const decryptPhoneNumber = decryptPhoneNum(doc.phoneNumber);
    if (decryptPhoneNumber) {
      doc.phoneNumber = Number(decryptPhoneNumber);
    }
  } catch (err) {
    console.error("Error attaching profile picture or phoneNumber:", err);
  }
}

userSchema.post("findOne", function (doc) {
  attachProfilePicBase64(doc);
});

userSchema.post("find", function (docs) {
  docs.forEach(attachProfilePicBase64);
});
userSchema.post("aggregate", function (docs) {
  docs.forEach(attachProfilePicBase64);
});

export const User = model<IuserDoc>("chatUser", userSchema);
