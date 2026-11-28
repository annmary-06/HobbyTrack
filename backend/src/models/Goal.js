import mongoose from 'mongoose';

export const computeGoalStatus = (currentProgress, targetValue, deadline) => {
  if (Number(currentProgress) >= Number(targetValue)) {
    return 'Completed';
  }
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const deadlineDate = new Date(deadline);
  if (!Number.isNaN(deadlineDate.getTime()) && deadlineDate < todayStart) {
    return 'Overdue';
  }
  return 'Pending';
};

const goalSchema = new mongoose.Schema(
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
      required: [true, 'Goal title is required'],
      trim: true,
      maxlength: [140, 'Goal title cannot exceed 140 characters'],
    },
    description: {
      type: String,
      default: '',
      trim: true,
      maxlength: [800, 'Goal description cannot exceed 800 characters'],
    },
    targetValue: {
      type: Number,
      required: [true, 'Target value is required'],
      min: [0.1, 'Target value must be greater than 0'],
    },
    currentProgress: {
      type: Number,
      default: 0,
      min: [0, 'Progress cannot be negative'],
    },
    targetType: {
      type: String,
      required: [true, 'Target type is required'],
      trim: true,
      default: 'hours',
    },
    deadline: {
      type: Date,
      required: [true, 'Deadline is required'],
    },
    status: {
      type: String,
      enum: ['Pending', 'Completed', 'Overdue'],
      default: 'Pending',
    },
  },
  { timestamps: true }
);

goalSchema.pre('save', function syncGoalStatus(next) {
  this.status = computeGoalStatus(this.currentProgress, this.targetValue, this.deadline);
  next();
});

const Goal = mongoose.model('Goal', goalSchema);
export default Goal;
