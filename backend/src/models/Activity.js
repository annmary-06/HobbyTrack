import mongoose from 'mongoose';

const activitySchema = new mongoose.Schema(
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
      required: [true, 'Hobby is required'],
      index: true,
    },
    date: {
      type: Date,
      required: [true, 'Activity date is required'],
      default: Date.now,
    },
    durationMinutes: {
      type: Number,
      required: [true, 'Activity duration is required'],
      min: [1, 'Duration must be at least 1 minute'],
      max: [1440, 'Duration cannot exceed 24 hours per entry'],
    },
    notes: {
      type: String,
      default: '',
      trim: true,
      maxlength: [1000, 'Notes cannot exceed 1000 characters'],
    },
  },
  { timestamps: true }
);

const Activity = mongoose.model('Activity', activitySchema);
export default Activity;
