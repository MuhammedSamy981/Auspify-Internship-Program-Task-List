import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import usersR from './routes/users.js';
import jobsR from './routes/jobs.js';
import appsR from './routes/applications.js';
import adminR from './routes/admin.js';

const app = express();
app.use(cors(), express.json());
app.use('/api/users', usersR); app.use('/api/jobs', jobsR); 
app.use('/api/applications', appsR); 
app.use('/api/admin', adminR);
app.use((err, _req, res, _next) => { 
    console.error(err); 
    res.status(err.name === 'CastError' ? 400 : 500)
    .json({ error: err.name === 'CastError' ? 'Invalid id' : 'Server error' }); 
});
mongoose.connect(process.env.MONGO_URI)
.then(() => app.listen(process.env.PORT || 5000, () => console.log('API on', process.env.PORT || 5000)));
