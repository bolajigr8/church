import mongoose, { Document, Schema } from 'mongoose'

export interface IMember extends Document {
  firstName: string
  lastName: string
  email?: string
  phone?: string
  churchId: mongoose.Types.ObjectId
  createdBy: mongoose.Types.ObjectId
  createdAt: Date
  updatedAt: Date
  id: string
}

const memberSchema = new Schema<IMember>(
  {
    firstName: {
      type: String,
      required: [true, 'First name is required.'],
      trim: true,
      maxlength: [50, 'First name must not exceed 50 characters.'],
    },
    lastName: {
      type: String,
      required: [true, 'Last name is required.'],
      trim: true,
      maxlength: [50, 'Last name must not exceed 50 characters.'],
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
    },
    phone: {
      type: String,
      trim: true,
    },
    churchId: {
      type: Schema.Types.ObjectId,
      ref: 'Church',
      required: true,
      index: true,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true },
)

export const MemberModel = mongoose.model<IMember>('Member', memberSchema)
