import User from '../models/User.js';
import Hobby from '../models/Hobby.js';
import Activity from '../models/Activity.js';
import Goal from '../models/Goal.js';
import Journal from '../models/Journal.js';

export const updateProfile = async (req, res, next) => {
  try {
    const { name, email, bio, avatar } = req.body;
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'User not found.' });

    if (email !== undefined) {
      const normalized = email.toLowerCase().trim();
      if (normalized !== user.email) {
        const taken = await User.findOne({ email: normalized, _id: { $ne: user._id } });
        if (taken) {
          return res.status(409).json({ message: 'That email address is already in use.' });
        }
        user.email = normalized;
      }
    }

    if (name !== undefined) user.name = name.trim();
    if (bio !== undefined) user.bio = bio;
    if (avatar !== undefined) user.avatar = avatar;

    await user.save();
    return res.json({ user: user.toSafeObject() });
  } catch (err) {
    return next(err);
  }
};

export const updatePreferences = async (req, res, next) => {
  try {
    const { weeklyGoalHours } = req.body;
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'User not found.' });

    if (weeklyGoalHours !== undefined) {
      const hrs = Number(weeklyGoalHours);
      if (!Number.isFinite(hrs) || hrs < 1 || hrs > 168) {
        return res.status(400).json({ message: 'Weekly goal hours must be between 1 and 168.' });
      }
      user.preferences = { ...user.preferences, weeklyGoalHours: hrs };
    }

    await user.save();
    return res.json({ user: user.toSafeObject() });
  } catch (err) {
    return next(err);
  }
};

export const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id).select('+password');
    if (!user) return res.status(404).json({ message: 'User not found.' });

    const valid = await user.comparePassword(currentPassword);
    if (!valid) {
      return res.status(400).json({ message: 'Current password is incorrect.' });
    }

    user.password = newPassword;
    await user.save();
    return res.json({ message: 'Password updated successfully.' });
  } catch (err) {
    return next(err);
  }
};

export const deleteAccount = async (req, res, next) => {
  try {
    const { password } = req.body;
    if (!password) {
      return res.status(400).json({ message: 'Password is required to delete your account.' });
    }

    const user = await User.findById(req.user._id).select('+password');
    if (!user) return res.status(404).json({ message: 'User not found.' });

    const valid = await user.comparePassword(password);
    if (!valid) {
      return res.status(400).json({ message: 'Incorrect password.' });
    }

    const userId = user._id;
    await Promise.all([
      Hobby.deleteMany({ user: userId }),
      Activity.deleteMany({ user: userId }),
      Goal.deleteMany({ user: userId }),
      Journal.deleteMany({ user: userId }),
      User.findByIdAndDelete(userId),
    ]);

    return res.json({ message: 'Account permanently deleted.' });
  } catch (err) {
    return next(err);
  }
};
