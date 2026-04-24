import { Schema, model, type Document, type Types } from "mongoose";

export interface IConnection extends Document {
  userId: Types.ObjectId;
  clientId: string;
}

const connectionSchema = new Schema<IConnection>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    clientId: {
      type: String,
      required: true,
      trim: true,
      ref: "Project",
    },
  },
  {
    timestamps: true,
  }
);

export const Connection =  model<IConnection>("Connection", connectionSchema);