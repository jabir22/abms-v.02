import dotenv from 'dotenv';
import express from 'express';
import session from 'express-session';
import path from 'path';
import authRoutes from './routes/authRoutes.js';
import profileRoutes from './routes/profileRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import userRoutes from './routes/userRoutes.js';
import productRoutes from './routes/productRoutes.js';
import salesRoutes from './routes/salesRoutes.js';
import purchaseRoutes from './routes/purchaseRoutes.js';
import accountsRoutes from './routes/accountsRoutes.js';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import cors from 'cors';
import { routeResolver } from './middlewares/routeResolver.js';

dotenv.config();
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();

// Body parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Session config
app.use(session({
  secret: process.env.SESSION_SECRET || 'secret_key',
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, secure: false, sameSite: 'lax', maxAge: 1000*60*60 } 
}));

// CORS
app.use(cors());

// Static files
app.use(express.static(path.join(__dirname, 'public')));
app.use('/css', express.static(path.join(__dirname, 'public/css')));
app.use('/js', express.static(path.join(__dirname, 'public/js')));

// View engine setup
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// API Routes
app.use('/', authRoutes);
app.use('/dashboard', dashboardRoutes);
app.use('/profile', profileRoutes);
app.use('/admin', adminRoutes);
app.use('/api/users', userRoutes);
app.use('/api/products', productRoutes);
app.use('/api/sales', salesRoutes);
app.use('/api/purchases', purchaseRoutes);
app.use('/api/accounts', accountsRoutes);

// Catch-all route resolver
app.use(routeResolver);

// Login middleware
const requireLogin = (req, res, next) => {
  if(!req.session.user) return res.sendFile(path.join(__dirname, "public/login/login.html"));
  next();
};

// Root route
app.get("/", requireLogin, (req, res) => {
  res.render('dashboard/dashboard', { user: req.session.user, page: 'dashboard', title: 'Dashboard' });
});

// Catch-all redirect
app.use((req, res) => res.redirect('/login'));

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
