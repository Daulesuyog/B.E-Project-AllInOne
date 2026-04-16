import Quiz from '../models/Quiz.js';

export const createQuiz = async (req, res) => {
  try {
    const { title, description, questions, dueDate, classGrade, maxMarks } = req.body;

    if (!title || !questions || !dueDate || !maxMarks) {
      return res.status(400).json({ message: 'Title, questions, dueDate, and maxMarks are required' });
    }

    if (!Array.isArray(questions) || questions.length === 0) {
      return res.status(400).json({ message: 'At least one question is required' });
    }

    const quiz = new Quiz({
      title,
      description: description || '',
      questions,
      dueDate: new Date(dueDate),
      classGrade: classGrade || '',
      maxMarks,
      createdBy: req.user._id
    });

    await quiz.save();
    await quiz.populate('createdBy', 'name');

    res.status(201).json(quiz);
  } catch (error) {
    console.error('Create quiz error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getQuizzes = async (req, res) => {
  try {
    let query = {};

    // Teachers see their own quizzes, students see all quizzes
    if (req.user.role === 'teacher') {
      query.createdBy = req.user._id;
    }

    const quizzes = await Quiz.find(query)
      .populate('createdBy', 'name')
      .sort({ createdAt: -1 });

    res.json(quizzes);
  } catch (error) {
    console.error('Get quizzes error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const updateQuiz = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, questions, dueDate, classGrade, maxMarks } = req.body;

    const quiz = await Quiz.findById(id);
    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found' });
    }

    // Only creator can update
    if (quiz.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    if (title) quiz.title = title;
    if (description !== undefined) quiz.description = description;
    if (questions) quiz.questions = questions;
    if (dueDate) quiz.dueDate = new Date(dueDate);
    if (classGrade !== undefined) quiz.classGrade = classGrade;
    if (maxMarks !== undefined) quiz.maxMarks = maxMarks;

    await quiz.save();
    res.json(quiz);
  } catch (error) {
    console.error('Update quiz error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const deleteQuiz = async (req, res) => {
  try {
    const { id } = req.params;

    const quiz = await Quiz.findById(id);
    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found' });
    }

    // Only creator can delete
    if (quiz.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    await Quiz.findByIdAndDelete(id);
    res.json({ message: 'Quiz deleted successfully' });
  } catch (error) {
    console.error('Delete quiz error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};
