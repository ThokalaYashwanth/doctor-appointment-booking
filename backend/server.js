/**
 * Doctor Appointment Booking System — Backend
 * Tech: Node.js | Express.js | MongoDB | JWT
 * Author: Thokala Yashwanth — NIT Warangal
 */

const express  = require('express');
const mongoose = require('mongoose');
const jwt      = require('jsonwebtoken');
const bcrypt   = require('bcryptjs');
const cors     = require('cors');
require('dotenv').config();

const app = express();
app.use(express.json());
app.use(cors());

const JWT_SECRET = process.env.JWT_SECRET || 'nitw_secret_2024';
const PORT       = process.env.PORT       || 5000;
const MONGO_URI  = process.env.MONGO_URI  || 'mongodb://localhost:27017/doctor_booking';

// Schemas
const userSchema = new mongoose.Schema({
    name: String, email: { type: String, unique: true },
    password: String, role: { type: String, enum: ['user','doctor','admin'], default: 'user' }
});
const appointmentSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    date: String, time: String, notes: String,
    status: { type: String, enum: ['Pending','Confirmed','Cancelled','Completed'], default: 'Pending' },
    createdAt: { type: Date, default: Date.now }
});

const User        = mongoose.model('User', userSchema);
const Appointment = mongoose.model('Appointment', appointmentSchema);

// Auth middleware
const auth = (roles=[]) => (req,res,next) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({message:'No token'});
    try {
        const d = jwt.verify(token, JWT_SECRET);
        if (roles.length && !roles.includes(d.role)) return res.status(403).json({message:'Forbidden'});
        req.user = d; next();
    } catch { res.status(401).json({message:'Invalid token'}); }
};

// Routes
app.post('/api/auth/register', async (req,res) => {
    try {
        const { name, email, password, role } = req.body;
        if (await User.findOne({email})) return res.status(400).json({message:'Email exists'});
        const hash = await bcrypt.hash(password, 10);
        const user = await User.create({name, email, password:hash, role});
        const token = jwt.sign({id:user._id, role:user.role}, JWT_SECRET, {expiresIn:'7d'});
        res.status(201).json({token, user:{id:user._id, name, email, role:user.role}});
    } catch(e){ res.status(500).json({message:e.message}); }
});

app.post('/api/auth/login', async (req,res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({email});
        if (!user || !await bcrypt.compare(password, user.password))
            return res.status(400).json({message:'Invalid credentials'});
        const token = jwt.sign({id:user._id, role:user.role}, JWT_SECRET, {expiresIn:'7d'});
        res.json({token, user:{id:user._id, name:user.name, email, role:user.role}});
    } catch(e){ res.status(500).json({message:e.message}); }
});

app.get('/api/doctors', async (req,res) => {
    const docs = await User.find({role:'doctor'}, 'name email');
    res.json(docs);
});

app.post('/api/appointments', auth(['user']), async (req,res) => {
    try {
        const {doctorId, date, time, notes} = req.body;
        const appt = await Appointment.create({userId:req.user.id, doctorId, date, time, notes});
        res.status(201).json(appt);
    } catch(e){ res.status(500).json({message:e.message}); }
});

app.get('/api/appointments/my', auth(['user']), async (req,res) => {
    const appts = await Appointment.find({userId:req.user.id}).populate('doctorId','name');
    res.json(appts);
});

app.patch('/api/appointments/:id/cancel', auth(['user','admin']), async (req,res) => {
    const appt = await Appointment.findByIdAndUpdate(req.params.id, {status:'Cancelled'}, {new:true});
    res.json(appt);
});

app.get('/api/admin/appointments', auth(['admin']), async (req,res) => {
    const all = await Appointment.find().populate('userId','name email').populate('doctorId','name');
    res.json(all);
});

mongoose.connect(MONGO_URI)
    .then(()=> app.listen(PORT, ()=> console.log('Server on port', PORT)))
    .catch(e => console.error(e));
