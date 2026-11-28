import mongoose from 'mongoose';

const journalSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    hobby: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Hobby',
      required: [true, 'Related hobby is required'],
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Entry title is required'],
      trim: true,
      maxlength: [160, 'Title cannot exceed 160 characters'],
    },
    description: {
      type: String,
      required: [true, 'Journal description is required'],
      trim: true,
      maxlength: [5000, 'Journal entry cannot exceed 5000 characters'],
    },
    photos: {
      type: [String],
      default: [],
    },
    entryDate: {
      type: Date,
      required: [true, 'Entry date is required'],
      default: Date.now,
    },
  },
  { timestamps: true }
);

const Journal = mongoose.model('Journal', journalSchema);
export default Journal;
