import Engagement from '../models/Engagement.js';

export const markEngagement = async (req, res) => {
  try {
    const { studentId, score, notes, date } = req.body;

    if (!studentId || score === undefined) {
      return res.status(400).json({ message: 'StudentId and score are required' });
    }

    if (score < 0 || score > 100) {
      return res.status(400).json({ message: 'Score must be between 0 and 100' });
    }

    const engagement = new Engagement({
      studentId,
      score,
      notes: notes || '',
      markedBy: req.user._id,
      date: date ? new Date(date) : new Date()
    });

    await engagement.save();
    await engagement.populate('studentId', 'name userId');

    res.status(201).json(engagement);
  } catch (error) {
    console.error('Mark engagement error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getEngagement = async (req, res) => {
  try {
    let query = {};

    // Students can only see their own engagement
    if (req.user.role === 'student') {
      query.studentId = req.user._id;
    }
    // Teachers and admins can see all

    // Optional filters
    if (req.query.studentId) {
      query.studentId = req.query.studentId;
    }
    if (req.query.startDate && req.query.endDate) {
      query.date = {
        $gte: new Date(req.query.startDate),
        $lte: new Date(req.query.endDate)
      };
    }

    const engagement = await Engagement.find(query)
      .populate('studentId', 'name userId')
      .populate('markedBy', 'name')
      .sort({ date: -1 });

    res.json(engagement);
  } catch (error) {
    console.error('Get engagement error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};
