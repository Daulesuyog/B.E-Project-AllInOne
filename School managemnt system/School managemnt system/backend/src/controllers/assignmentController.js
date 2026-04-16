import Assignment from '../models/Assignment.js';

export const createAssignment = async (req, res) => {
  try {
    const { title, description, dueDate, classGrade, maxMarks } = req.body;

    if (!title || !dueDate || !maxMarks) {
      return res.status(400).json({ message: 'Title, dueDate, and maxMarks are required' });
    }

    const assignment = new Assignment({
      title,
      description: description || '',
      dueDate: new Date(dueDate),
      classGrade: classGrade || '',
      maxMarks,
      createdBy: req.user._id
    });

    await assignment.save();
    await assignment.populate('createdBy', 'name');

    res.status(201).json(assignment);
  } catch (error) {
    console.error('Create assignment error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getAssignments = async (req, res) => {
  try {
    let query = {};

    // Teachers see their own assignments, students see all assignments
    if (req.user.role === 'teacher') {
      query.createdBy = req.user._id;
    }

    const assignments = await Assignment.find(query)
      .populate('createdBy', 'name')
      .sort({ createdAt: -1 });

    res.json(assignments);
  } catch (error) {
    console.error('Get assignments error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const updateAssignment = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, dueDate, classGrade, maxMarks } = req.body;

    const assignment = await Assignment.findById(id);
    if (!assignment) {
      return res.status(404).json({ message: 'Assignment not found' });
    }

    // Only creator can update
    if (assignment.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    if (title) assignment.title = title;
    if (description !== undefined) assignment.description = description;
    if (dueDate) assignment.dueDate = new Date(dueDate);
    if (classGrade !== undefined) assignment.classGrade = classGrade;
    if (maxMarks !== undefined) assignment.maxMarks = maxMarks;

    await assignment.save();
    res.json(assignment);
  } catch (error) {
    console.error('Update assignment error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const deleteAssignment = async (req, res) => {
  try {
    const { id } = req.params;

    const assignment = await Assignment.findById(id);
    if (!assignment) {
      return res.status(404).json({ message: 'Assignment not found' });
    }

    // Only creator can delete
    if (assignment.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    await Assignment.findByIdAndDelete(id);
    res.json({ message: 'Assignment deleted successfully' });
  } catch (error) {
    console.error('Delete assignment error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};
