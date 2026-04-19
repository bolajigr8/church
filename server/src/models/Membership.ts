import mongoose, { Document, Schema } from 'mongoose'

export interface IMembership extends Document {
  userId: mongoose.Types.ObjectId
  churchId: mongoose.Types.ObjectId
  role: 'admin' | 'member'
  createdAt: Date
  updatedAt: Date
  id: string
}

const membershipSchema = new Schema<IMembership>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    churchId: {
      type: Schema.Types.ObjectId,
      ref: 'Church',
      required: true,
    },
    role: {
      type: String,
      enum: ['admin', 'member'],
      required: true,
      default: 'member',
    },
  },
  { timestamps: true },
)

membershipSchema.index({ userId: 1 }, { unique: true })
membershipSchema.index({ churchId: 1 })

export const MembershipModel = mongoose.model<IMembership>(
  'Membership',
  membershipSchema,
)
