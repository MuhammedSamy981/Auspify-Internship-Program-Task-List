import mongoose from 'mongoose';
const { Schema, model } = mongoose;

export const Job = model('Job', new Schema({
  title: {
    type: String,
    required: true
  },
  description:{
    type: String,
    required: true
  },
  company: String,
  location: String,
  type:{
    type: String,
    enum: ['full-time', 'part-time', 'contract', 'internship', 'remote'],
    default: 'full-time'
  },
  category: String,
  salaryMin: Number,
  salaryMax: Number,
  skills: [String],
  status:{
    type: String,
    enum: ['pending', 'approved', 'rejected', 'closed'],
    default: 'pending'
  },
  employer:{
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, { timestamps: true }));
