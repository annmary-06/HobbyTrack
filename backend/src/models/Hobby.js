import mongoose from 'mongoose';

export const HOBBY_CATEGORY_LIST = [
  'Art and Creativity',
  'Music',
  'Sports and Fitness',
  'Reading and Writing',
  'Photography',
  'Cooking',
  'Gardening',
  'Technology',
  'Gaming',
  'Other Interests',
];

const hobbySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Hobby name is required'],
      trim: true,
      maxlength: [100, 'Hobby name cannot exceed 100 characters'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: {
        values: HOBBY_CATEGORY_LIST,
        message: 'Invalid hobby category',
      },
    },
    description: {
      type: String,
      default: '',
      trim: true,
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },
    coverImage: {
      type: String,
      default: '',
    },
    startDate: {
      type: Date,
      required: [true, 'Start date is required'],
      default: Date.now,
    },
    status: {
      type: String,
      enum: ['Active', 'Paused'],
      default: 'Active',
    },
  },
  { timestamps: true }
);

const Hobby = mongoose.model('Hobby', hobbySchema);
export default Hobby;
