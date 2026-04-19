import mongoose, { Document, Schema } from 'mongoose'

export interface IChurch extends Document {
  name: string
  slug: string
  description?: string
  createdBy: mongoose.Types.ObjectId
  createdAt: Date
  updatedAt: Date
  id: string
}

const churchSchema = new Schema<IChurch>(
  {
    name: {
      type: String,
      required: [true, 'Church name is required.'],
      trim: true,
      minlength: [2, 'Church name must be at least 2 characters.'],
      maxlength: [100, 'Church name must not exceed 100 characters.'],
      unique: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^[a-z0-9-]+$/,
        'Slug may only contain lowercase letters, numbers, and hyphens.',
      ],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description must not exceed 500 characters.'],
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true },
)

export const ChurchModel = mongoose.model<IChurch>('Church', churchSchema)
