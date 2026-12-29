if (process.env.NODE_ENV !== 'production') {
  require('dotenv').config();
}
const express = require('express');
const cors = require('cors');
const { createClient } = require('@supabase/supabase-js');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

const supabaseUrl = (process.env.SUPABASE_URL || '').trim();
const supabaseKey = (process.env.SUPABASE_KEY || '').trim();
let supabase = null;
try {
  if (supabaseUrl.startsWith('http') && supabaseKey) {
    supabase = createClient(supabaseUrl, supabaseKey);
  }
} catch (err) {
  console.error('Supabase init error:', err.message);
}

// ================= API: ระบบเข้าสู่ระบบ (Login) =================
const USERS = [
  { username: 'admin1', password: '12345', role: 'admin', fullName: 'ผู้ดูแลระบบ (Admin)' },
  { username: 'teacher1', password: '12345', role: 'teacher', fullName: 'อาจารย์ผู้สอน' }
];

app.post('/api/login', (req, res) => {
  const { username, password } = req.body;
  const user = USERS.find(u => u.username === username && u.password === password);
  if (!user) {
    return res.status(401).json({ error: 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง' });
  }
  res.json({
    username: user.username,
    role: user.role,
    fullName: user.fullName
  });
});

// ================= API: เช็กค่า Environment Variables ชั่วคราว =================
app.get('/api/debug-env', (req, res) => {
  res.json({
    hasUrl: !!process.env.SUPABASE_URL,
    urlStart: (process.env.SUPABASE_URL || '').slice(0, 15),
    hasKey: !!process.env.SUPABASE_KEY,
    keyStart: (process.env.SUPABASE_KEY || '').slice(0, 15),
    supabaseOk: !!supabase
  });
});

// ================= API: จัดการรายวิชา (Subjects) =================
app.get('/api/subjects', async (req, res) => {
  if (!supabase) return res.status(500).json({ error: 'Supabase is not configured' });
  const { data, error } = await supabase.from('subjects').select('*').order('created_at', { ascending: false });
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

app.post('/api/subjects', async (req, res) => {
  if (!supabase) return res.status(500).json({ error: 'Supabase is not configured' });
  const { subject_code, subject_name, default_hours } = req.body;
  const { data, error } = await supabase
    .from('subjects')
    .insert([{ subject_code, subject_name, default_hours: Number(default_hours) || 3 }])
    .select();
  if (error) return res.status(500).json({ error: error.message });
  res.json(data[0]);
});

app.put('/api/subjects/:id', async (req, res) => {
  if (!supabase) return res.status(500).json({ error: 'Supabase is not configured' });
  const { subject_code, subject_name, default_hours } = req.body;
  const { data, error } = await supabase
    .from('subjects')
    .update({ subject_code, subject_name, default_hours: Number(default_hours) || 3 })
    .eq('id', req.params.id)
    .select();
  if (error) return res.status(500).json({ error: error.message });
  res.json(data[0]);
});

app.delete('/api/subjects/:id', async (req, res) => {
  if (!supabase) return res.status(500).json({ error: 'Supabase is not configured' });
  const { error } = await supabase.from('subjects').delete().eq('id', req.params.id);
  if (error) return res.status(500).json({ error: error.message });
  res.json({ success: true });
});

// ================= API: จัดการห้องเรียน (Classrooms) =================
app.get('/api/classrooms', async (req, res) => {
  if (!supabase) return res.status(500).json({ error: 'Supabase is not configured' });
  const { data, error } = await supabase.from('classrooms').select('*').order('created_at', { ascending: false });
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

app.post('/api/classrooms', async (req, res) => {
  if (!supabase) return res.status(500).json({ error: 'Supabase is not configured' });
  const { room_number, building, capacity } = req.body;
  const { data, error } = await supabase
    .from('classrooms')
    .insert([{ room_number, building, capacity: Number(capacity) || 40 }])
    .select();
  if (error) return res.status(500).json({ error: error.message });
  res.json(data[0]);
});

app.put('/api/classrooms/:id', async (req, res) => {
  if (!supabase) return res.status(500).json({ error: 'Supabase is not configured' });
  const { room_number, building, capacity } = req.body;
  const { data, error } = await supabase
    .from('classrooms')
    .update({ room_number, building, capacity: Number(capacity) || 40 })
    .eq('id', req.params.id)
    .select();
  if (error) return res.status(500).json({ error: error.message });
  res.json(data[0]);
});

app.delete('/api/classrooms/:id', async (req, res) => {
  if (!supabase) return res.status(500).json({ error: 'Supabase is not configured' });
  const { error } = await supabase.from('classrooms').delete().eq('id', req.params.id);
  if (error) return res.status(500).json({ error: error.message });
  res.json({ success: true });
});

// ================= API: จัดการห้องนักศึกษา Sec. (Sections) =================
app.get('/api/sections', async (req, res) => {
  if (!supabase) return res.status(500).json({ error: 'Supabase is not configured' });
  const { data, error } = await supabase.from('sections').select('*').order('created_at', { ascending: false });
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

app.post('/api/sections', async (req, res) => {
  if (!supabase) return res.status(500).json({ error: 'Supabase is not configured' });
  const { section_code, education_level } = req.body;
  const { data, error } = await supabase
    .from('sections')
    .insert([{ section_code, education_level }])
    .select();
  if (error) return res.status(500).json({ error: error.message });
  res.json(data[0]);
});

app.put('/api/sections/:id', async (req, res) => {
  if (!supabase) return res.status(500).json({ error: 'Supabase is not configured' });
  const { section_code, education_level } = req.body;
  const { data, error } = await supabase
    .from('sections')
    .update({ section_code, education_level })
    .eq('id', req.params.id)
    .select();
  if (error) return res.status(500).json({ error: error.message });
  res.json(data[0]);
});

app.delete('/api/sections/:id', async (req, res) => {
  if (!supabase) return res.status(500).json({ error: 'Supabase is not configured' });
  const { error } = await supabase.from('sections').delete().eq('id', req.params.id);
  if (error) return res.status(500).json({ error: error.message });
  res.json({ success: true });
});

// ================= API: ตารางสอนประจำสัปดาห์ (Schedules) =================
app.get('/api/schedules', async (req, res) => {
  if (!supabase) return res.status(500).json({ error: 'Supabase is not configured' });
  const { data, error } = await supabase.from('schedules').select('*').order('created_at', { ascending: false });
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

app.post('/api/schedules', async (req, res) => {
  if (!supabase) return res.status(500).json({ error: 'Supabase is not configured' });
  const { data, error } = await supabase.from('schedules').insert([req.body]).select();
  if (error) return res.status(500).json({ error: error.message });
  res.json(data[0]);
});

app.delete('/api/schedules/:id', async (req, res) => {
  if (!supabase) return res.status(500).json({ error: 'Supabase is not configured' });
  const { error } = await supabase.from('schedules').delete().eq('id', req.params.id);
  if (error) return res.status(500).json({ error: error.message });
  res.json({ success: true });
});

// ================= API: แบบฟอร์มขอสอนชดเชย (Makeup Requests) =================
app.get('/api/makeup-requests', async (req, res) => {
  if (!supabase) return res.status(500).json({ error: 'Supabase is not configured' });
  const { data, error } = await supabase.from('makeup_requests').select('*').order('created_at', { ascending: false });
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

app.post('/api/makeup-requests', async (req, res) => {
  if (!supabase) return res.status(500).json({ error: 'Supabase is not configured' });
  const { data, error } = await supabase.from('makeup_requests').insert([req.body]).select();
  if (error) return res.status(500).json({ error: error.message });
  res.json(data[0]);
});

const PORT = process.env.PORT || 3000;
if (process.env.NODE_ENV !== 'production') {
  app.listen(PORT, () => {
    console.log(`Server is running at http://localhost:${PORT}`);
  });
}

module.exports = app;