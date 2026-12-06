import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { Job } from '../models/Job.js';
import { Application } from '../models/Application.js';

await mongoose.connect(process.env.MONGO_URI);
// WARNING: wipes users, jobs and applications, then re-creates the test data below.
await Promise.all([User.deleteMany({}), Job.deleteMany({}), Application.deleteMany({})]);

const hash = p => bcrypt.hashSync(p, 10);
await User.create({ name: 'Admin', email: 'admin@portal.com', role: 'admin', password: hash('admin123') });
const employers = await User.insertMany([
  { name: 'Nour Hassan', email: 'nour@nilesoft.com', company: 'NileSoft' },
  { name: 'Omar Fathy', email: 'omar@pyramidpay.com', company: 'PyramidPay' },
  { name: 'Salma Adel', email: 'salma@greenfield.com', company: 'Greenfield Foods' }
].map(e => ({ ...e, role: 'employer', password: hash('password123') })));
const seekers = await User.insertMany([
  { name: 'Muhammad Ali', email: 'muhammad@test.com', skills: ['React', 'Node.js', 'MongoDB'], bio: 'Full-stack developer, 1 year of experience.' },
  { name: 'Laila Samir', email: 'laila@test.com', skills: ['Figma', 'UI Design', 'CSS'], bio: 'Product designer who codes.' },
  { name: 'Youssef Nabil', email: 'youssef@test.com', skills: ['Python', 'SQL', 'Excel'], bio: 'Data analyst, recent graduate.' },
  { name: 'Hana Mostafa', email: 'hana@test.com', skills: ['Marketing', 'SEO', 'Copywriting'], bio: 'Content marketer.' },
  { name: 'Karim Salah', email: 'karim@test.com', skills: ['Accounting', 'Excel'], bio: 'Junior accountant.' }
].map(s => ({ ...s, role: 'seeker', password: hash('password123') })));

const [nile, pyramid, green] = employers;
const J = (e, title, category, location, type, min, max, skills, status = 'approved') => ({
  title, category, location, type, salaryMin: min, salaryMax: max, skills, status, employer: e._id, company: e.company,
  description: `${e.company} is looking for a ${title} to join our team in ${location}.\n\nYou will work with a friendly, fast-moving team, own your work end to end, and grow with the company.\n\nApply with your resume and a short cover letter.`
});
const jobs = await Job.insertMany([
  J(nile, 'Junior React Developer', 'Engineering', 'Cairo', 'full-time', 800, 1400, ['React', 'JavaScript', 'CSS']),
  J(nile, 'Node.js Backend Engineer', 'Engineering', 'Cairo', 'full-time', 1500, 2500, ['Node.js', 'Express', 'MongoDB']),
  J(nile, 'Full-Stack Intern', 'Engineering', 'Giza', 'internship', 200, 400, ['React', 'Node.js']),
  J(nile, 'QA Automation Engineer', 'Engineering', 'Remote', 'remote', 1200, 2000, ['Cypress', 'Testing']),
  J(nile, 'DevOps Engineer', 'Engineering', 'Cairo', 'full-time', 2000, 3200, ['Docker', 'AWS', 'CI/CD'], 'pending'),
  J(pyramid, 'Product Designer', 'Design', 'Cairo', 'full-time', 1200, 2200, ['Figma', 'UI Design']),
  J(pyramid, 'Data Analyst', 'Data', 'Alexandria', 'full-time', 1000, 1800, ['SQL', 'Python', 'Excel']),
  J(pyramid, 'Risk Analyst', 'Finance', 'Cairo', 'full-time', 1800, 2800, ['Excel', 'Risk']),
  J(pyramid, 'Customer Support Agent', 'Support', 'Remote', 'part-time', 500, 800, ['Communication']),
  J(pyramid, 'Mobile Developer (Flutter)', 'Engineering', 'Cairo', 'contract', 1600, 2600, ['Flutter', 'Dart'], 'closed'),
  J(green, 'Digital Marketing Specialist', 'Marketing', 'Giza', 'full-time', 700, 1300, ['SEO', 'Marketing', 'Copywriting']),
  J(green, 'Junior Accountant', 'Finance', 'Cairo', 'full-time', 600, 1000, ['Accounting', 'Excel']),
  J(green, 'Content Writer', 'Marketing', 'Remote', 'contract', 400, 900, ['Copywriting', 'SEO']),
  J(green, 'Warehouse Supervisor', 'Operations', 'Alexandria', 'full-time', 700, 1100, ['Logistics'], 'pending'),
  J(green, 'Sales Executive', 'Sales', 'Cairo', 'full-time', 600, 1500, ['Sales'], 'rejected')
]);
const by = t => jobs.find(j => j.title === t)._id;
const [muhammad, laila, youssef, hana, karim] = seekers.map(s => s._id);
const A = (job, seeker, status, coverLetter) => ({ job: by(job), seeker, status, coverLetter, resumeUrl: 'https://example.com/resume.pdf' });
await Application.insertMany([
  A('Junior React Developer', muhammad, 'shortlisted', 'I have built several React apps and would love to join NileSoft.'),
  A('Node.js Backend Engineer', muhammad, 'reviewed', 'I enjoy building REST APIs with Express and MongoDB.'),
  A('Full-Stack Intern', muhammad, 'applied', 'Looking for hands-on experience.'),
  A('Product Designer', laila, 'hired', 'My portfolio shows end-to-end product work.'),
  A('Junior React Developer', laila, 'rejected', 'I can bridge design and front-end.'),
  A('Data Analyst', youssef, 'shortlisted', 'I am comfortable with SQL, Python and dashboards.'),
  A('Risk Analyst', youssef, 'applied', 'Interested in moving into finance analytics.'),
  A('Digital Marketing Specialist', hana, 'reviewed', 'I grew a blog from 0 to 40k monthly readers.'),
  A('Content Writer', hana, 'applied', 'Experienced in long-form SEO content.'),
  A('Junior Accountant', karim, 'applied', 'Recent graduate with strong Excel skills.')
]);

console.log(`Seeded ${await User.countDocuments()} users, ${await Job.countDocuments()} jobs, ${await Application.countDocuments()} applications.`);
console.log('Logins:\n  admin     admin@portal.com / admin123\n  employer  nour@nilesoft.com / password123\n  seeker    muhammad@test.com / password123');
process.exit();
