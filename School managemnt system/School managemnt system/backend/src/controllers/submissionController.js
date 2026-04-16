import Submission from '../models/Submission.js';
import Assignment from '../models/Assignment.js';
import Quiz from '../models/Quiz.js';

export const submitAssignment = async (req, res) => {
  try {
    const { assignmentId, answers, submissionFile } = req.body;

    if (!assignmentId) {
      return res.status(400).json({ message: 'AssignmentId is required' });
    }

    if (!answers && !submissionFile) {
      return res.status(400).json({ message: 'Either answers or submissionFile is required' });
    }

    const assignment = await Assignment.findById(assignmentId);
    if (!assignment) {
      return res.status(404).json({ message: 'Assignment not found' });
    }

    const submission = await Submission.findOneAndUpdate(
      { assignmentId, studentId: req.user._id },
      {
        assignmentId,
        studentId: req.user._id,
        type: 'assignment',
        answers: answers || null,
        submissionFile: submissionFile || null,
        submittedAt: new Date()
      },
      { upsert: true, new: true }
    ).populate('assignmentId', 'title maxMarks');

    res.status(201).json(submission);
  } catch (error) {
    console.error('Submit assignment error:', error);
    if (error.code === 11000) {
      return res.status(400).json({ message: 'Assignment already submitted' });
    }
    res.status(500).json({ message: 'Server error' });
  }
};

export const submitQuiz = async (req, res) => {
  try {
    const { quizId, answers } = req.body;

    if (!quizId || !answers) {
      return res.status(400).json({ message: 'QuizId and answers are required' });
    }

    const quiz = await Quiz.findById(quizId);
    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found' });
    }

    const submission = await Submission.findOneAndUpdate(
      { quizId, studentId: req.user._id },
      {
        quizId,
        studentId: req.user._id,
        type: 'quiz',
        answers,
        submittedAt: new Date()
      },
      { upsert: true, new: true }
    ).populate('quizId', 'title maxMarks questions');

    res.status(201).json(submission);
  } catch (error) {
    console.error('Submit quiz error:', error);
    if (error.code === 11000) {
      return res.status(400).json({ message: 'Quiz already submitted' });
    }
    res.status(500).json({ message: 'Server error' });
  }
};

export const getSubmissions = async (req, res) => {
  try {
    let query = {};

    // Students see their own submissions
    if (req.user.role === 'student') {
      query.studentId = req.user._id;
    }
    // Teachers see submissions for their assignments/quizzes
    else if (req.user.role === 'teacher') {
      const assignments = await Assignment.find({ createdBy: req.user._id }).select('_id');
      const quizzes = await Quiz.find({ createdBy: req.user._id }).select('_id');
      
      query.$or = [
        { assignmentId: { $in: assignments.map(a => a._id) } },
        { quizId: { $in: quizzes.map(q => q._id) } }
      ];
    }

    // Optional filters
    if (req.query.assignmentId) {
      query.assignmentId = req.query.assignmentId;
    }
    if (req.query.quizId) {
      query.quizId = req.query.quizId;
    }
    if (req.query.studentId) {
      query.studentId = req.query.studentId;
    }
    if (req.query.type) {
      query.type = req.query.type;
    }

    const submissions = await Submission.find(query)
      .populate('assignmentId', 'title maxMarks')
      .populate('quizId', 'title maxMarks')
      .populate('studentId', 'name userId')
      .sort({ submittedAt: -1 });

    res.json(submissions);
  } catch (error) {
    console.error('Get submissions error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const gradeSubmission = async (req, res) => {
  try {
    const { id } = req.params;
    const { marks } = req.body;

    if (marks === undefined) {
      return res.status(400).json({ message: 'Marks are required' });
    }

    const submission = await Submission.findById(id);
    if (!submission) {
      return res.status(404).json({ message: 'Submission not found' });
    }

    // Verify teacher owns the assignment/quiz
    let resource;
    if (submission.assignmentId) {
      resource = await Assignment.findById(submission.assignmentId);
    } else if (submission.quizId) {
      resource = await Quiz.findById(submission.quizId);
    }

    if (!resource || resource.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    submission.marks = marks;
    submission.gradedAt = new Date();
    await submission.save();

    await submission.populate('studentId', 'name userId');
    if (submission.assignmentId) {
      await submission.populate('assignmentId', 'title maxMarks');
    }
    if (submission.quizId) {
      await submission.populate('quizId', 'title maxMarks');
    }

    res.json(submission);
  } catch (error) {
    console.error('Grade submission error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};
