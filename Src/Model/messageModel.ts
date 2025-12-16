import { model, Schema } from "mongoose";

export interface Imessage extends Document {
  chatId: Schema.Types.ObjectId;
  sender: Schema.Types.ObjectId;
  text: String;
  createdAt: Date;
}

const messageSchema = new Schema<Imessage>(
  {
    chatId: {
      type: Schema.Types.ObjectId,
      ref: "chats",
      required: true,
      index: true,
    },
    sender: { type: Schema.Types.ObjectId, ref: "chatUser", required: true },
    text: { type: String, required: true },
  },
  { timestamps: true }
);

export const Message = model<Imessage>("chatMessages", messageSchema);
