import Journal from '../models/Journal.js';
import Hobby from '../models/Hobby.js';

export const getJournals = async (req, res, next) => {
  try {
    const journals = await Journal.find({ user: req.user._id })
      .populate('hobby', 'name category')
      .sort({ entryDate: -1, createdAt: -1 })
      .lean();

    return res.json({ journals });
  } catch (err) {
    return next(err);
  }
};

export const createJournal = async (req, res, next) => {
  try {
    const { title, hobby, description, photos, entryDate } = req.body;

    const ownedHobby = await Hobby.findOne({ _id: hobby, user: req.user._id });
    if (!ownedHobby) {
      return res.status(404).json({ message: 'Related hobby was not found.' });
    }

    const journal = await Journal.create({
      user: req.user._id,
      hobby: ownedHobby._id,
      title,
      description,
      photos: Array.isArray(photos) ? photos : [],
      entryDate: entryDate || Date.now(),
    });

    const populated = await journal.populate('hobby', 'name category');
    return res.status(201).json({ journal: populated });
  } catch (err) {
    return next(err);
  }
};

export const updateJournal = async (req, res, next) => {
  try {
    const journal = await Journal.findOne({ _id: req.params.id, user: req.user._id });
    if (!journal) {
      return res.status(404).json({ message: 'Journal entry not found.' });
    }

    const { title, hobby, description, photos, entryDate } = req.body;

    if (hobby !== undefined) {
      const ownedHobby = await Hobby.findOne({ _id: hobby, user: req.user._id });
      if (!ownedHobby) {
        return res.status(404).json({ message: 'Related hobby was not found.' });
      }
      journal.hobby = ownedHobby._id;
    }

    if (title !== undefined) journal.title = title;
    if (description !== undefined) journal.description = description;
    if (photos !== undefined) journal.photos = Array.isArray(photos) ? photos : [];
    if (entryDate !== undefined) journal.entryDate = entryDate;

    await journal.save();
    const populated = await journal.populate('hobby', 'name category');
    return res.json({ journal: populated });
  } catch (err) {
    return next(err);
  }
};

export const deleteJournal = async (req, res, next) => {
  try {
    const deleted = await Journal.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });
    if (!deleted) {
      return res.status(404).json({ message: 'Journal entry not found.' });
    }
    return res.json({ message: 'Journal entry deleted.' });
  } catch (err) {
    return next(err);
  }
};
