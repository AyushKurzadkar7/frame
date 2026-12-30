import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import pool from './db.js';

const router = Router();
const sign = user => jwt.sign({id:user.id, username:user.username}, process.env.JWT_SECRET, {expiresIn:'7d'});

router.post('/register', async (req,res) => {
  try {
    const {username,email,password} = req.body;
    if (!username || !email || !password || password.length < 6)
      return res.status(400).json({message:'Username, email and a password of at least 6 characters are required.'});
    const hash = await bcrypt.hash(password, 12);
    const [result] = await pool.execute(
      'INSERT INTO users (username,email,password_hash) VALUES (?,?,?)',
      [username.trim(),email.trim().toLowerCase(),hash]
    );
    const user = {id:result.insertId,username:username.trim(),email:email.trim().toLowerCase()};
    res.status(201).json({token:sign(user),user});
  } catch (e) {
    if (e.code === 'ER_DUP_ENTRY') return res.status(409).json({message:'Username or email already exists.'});
    console.error(e); res.status(500).json({message:'Could not create account.'});
  }
});

router.post('/login', async (req,res) => {
  try {
    const {email,password} = req.body;
    const [rows] = await pool.execute('SELECT * FROM users WHERE email=? LIMIT 1',[String(email||'').toLowerCase()]);
    if (!rows.length || !(await bcrypt.compare(password||'',rows[0].password_hash)))
      return res.status(401).json({message:'Invalid email or password.'});
    const user = {id:rows[0].id,username:rows[0].username,email:rows[0].email};
    res.json({token:sign(user),user});
  } catch (e) { console.error(e); res.status(500).json({message:'Login failed.'}); }
});
export default router;
