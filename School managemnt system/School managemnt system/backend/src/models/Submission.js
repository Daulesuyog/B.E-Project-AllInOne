import mongoose from 'mongoose';

const submissionSchema = new mongoose.Schema({
  assignmentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Assignment',
    default: null
  },
  quizId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Quiz',
    default: null
  },
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    enum: ['assignment', 'quiz'],
    required: true
  },
  answers: {
    type: mongoose.Schema.Types.Mixed
  },
  submissionFile: {
    type: String,
    trim: true
  },
  marks: {
    type: Number,
    default: null,
    min: 0
  },
  submittedAt: {
    type: Date,
    default: Date.now
  },
  gradedAt: {
    type: Date,
    default: null
  }
}, {
  timestamps: true
});

// Prevent duplicate submissions for same assignment/quiz by same student
submissionSchema.index({ assignmentId: 1, studentId: 1 }, { unique: true, sparse: true });
submissionSchema.index({ quizId: 1, studentId: 1 }, { unique: true, sparse: true });

export default mongoose.model('Submission', submissionSchema);
