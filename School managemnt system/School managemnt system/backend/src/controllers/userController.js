import User from '../models/User.js';


export const getUsers = async (req, res) => {
  try {
    let query = {};
    
    // Admin can see all users, teachers can only see students
    if (req.user.role === 'teacher') {
      query.role = 'student';
    } else if (req.user.role === 'admin') {
      // Admin can filter by role if provided
      if (req.query.role) {
        query.role = req.query.role;
      }
    } else {
      return res.status(403).json({ message: 'Access denied' });
    }

    const users = await User.find(query).select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const createUser = async (req, res) => {
  try {
    const { userId, password, role, name, email } = req.body;

    // Validate required fields
    if (!userId || !password || !role || !name || !email) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    // Check permissions
    if (req.user.role === 'admin' && role !== 'teacher') {
      return res.status(403).json({ message: 'Admin can only create teachers' });
    }
    if (req.user.role === 'teacher' && role !== 'student') {
      return res.status(403).json({ message: 'Teachers can only create students' });
    }

    // Check if userId already exists
    const existingUser = await User.findOne({ userId });
    if (existingUser) {
      return res.status(400).json({ message: 'UserId already exists' });
    }

    const user = new User({
      userId,
      password,
      role,
      name,
      email,
      createdBy: req.user._id
    });

    await user.save();
    const userResponse = user.toObject();
    delete userResponse.password;

    res.status(201).json(userResponse);
  } catch (error) {
    console.error('Create user error:', error);
    if (error.code === 11000) {
      return res.status(400).json({ message: 'UserId already exists' });
    }
    res.status(500).json({ message: 'Server error' });
  }
};

export const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, password } = req.body;

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Check permissions
    if (req.user.role === 'teacher' && user.role !== 'student') {
      return res.status(403).json({ message: 'Access denied' });
    }

    if (name) user.name = name;
    if (email) user.email = email;
    if (password) user.password = password;

    await user.save();
    const userResponse = user.toObject();
    delete userResponse.password;

    res.json(userResponse);
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Prevent deleting admin
    if (user.role === 'admin') {
      return res.status(403).json({ message: 'Cannot delete admin user' });
    }

    // Check permissions
    if (req.user.role === 'teacher' && user.role !== 'student') {
      return res.status(403).json({ message: 'Access denied' });
    }

    await User.findByIdAndDelete(id);

    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};
