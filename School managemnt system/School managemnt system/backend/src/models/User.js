import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import Submission from './Submission.js';
import Attendance from './Attendance.js';
import Engagement from './Engagement.js';


const userSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  password: {
    type: String,
    required: true
  },
  role: {
    type: String,
    enum: ['admin', 'teacher', 'student'],
    required: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    trim: true,
    lowercase: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  }
}, {
  timestamps: true
});

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

userSchema.pre('findOneAndDelete',async function (next) {
  const docToUpdate = await this.model.findOne(this.getQuery());

  if(docToUpdate){
    await Submission.deleteMany({ studentId: docToUpdate._id });
    await Attendance.deleteMany({ studentId: docToUpdate._id });
    await Engagement.deleteMany({ studentId: docToUpdate._id });
  }
  next();
})

export default mongoose.model('User', userSchema);
