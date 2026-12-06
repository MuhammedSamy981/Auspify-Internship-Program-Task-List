import mongoose from 'mongoose';
const { Schema, model } = mongoose;

const appSchema = new Schema({
  job: { 
    type: Schema.Types.ObjectId, 
    ref: 'Job', 
    required: true 
  },
  seeker: { 
    type: Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  coverLetter: String, 
  resumeUrl: String,
  status: { 
    type: String, 
    enum: ['applied', 'reviewed', 'shortlisted', 'rejected', 'hired'], 
    default: 'applied' 
  }
}, { timestamps: true });
appSchema.index({ job: 1, seeker: 1 }, { unique: true });
export const Application = model('Application', appSchema);
