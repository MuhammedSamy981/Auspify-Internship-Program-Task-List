import mongoose from 'mongoose';
const { Schema, model } = mongoose;
export const User = model('User', new Schema({
  name: { 
    type: String, 
    required: true 
  },
  email: {
     type: String, 
     required: true, 
     unique: true, 
     lowercase: true 
  },
  password: { 
    type: String, 
    required: true 
  },
  role: { 
    type: String, 
    enum: ['seeker', 'employer', 'admin'], 
    default: 'seeker' 
  },
  company: String,
  skills: [String], 
  bio: String,
  blocked: { 
    type: Boolean, 
    default: false 
  }
}, { timestamps: true }));
