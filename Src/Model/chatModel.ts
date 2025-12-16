import { model, Document, Schema } from "mongoose";

export interface Ichat extends Document {
  members: Schema.Types.ObjectId[];
  lastMessage: Schema.Types.ObjectId;
  isBlock: Schema.Types.ObjectId | null;
  clearAt: { [userId: string]: Date };
}

const chatSchema = new Schema<Ichat>(
  {
    members: [
      {
        type: Schema.Types.ObjectId,
        ref: "chatUser",
        required: true,
        index: true,
      },
    ],
    lastMessage: {
      type: Schema.Types.ObjectId,
      ref: "chatMessages",
    },
    isBlock: { type: Schema.Types.ObjectId, ref: "chatUser", default: null },
    clearAt: { type: Map, of: Date, default: {} },
  },

  { timestamps: true }
);

chatSchema.path("members").validate(function (values: Schema.Types.ObjectId[]) {
  return values.length <= 50;
}, "max members 50");

export const Chats = model<Ichat>("chats", chatSchema);
