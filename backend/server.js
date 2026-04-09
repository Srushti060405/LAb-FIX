
const express = require("express");
const session = require("express-session");
const mongoose = require("mongoose");
const cors = require("cors");
const bodyParser = require("body-parser");




// App Setup

const app = express();
const PORT = 3000;


app.use(cors());
app.use(bodyParser.json());
app.use(session({
  secret: 'labfix_secret_key',
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 24 * 60 * 60 * 1000 } 
}));

// Middleware to protect dashboard and pcs pages
const requireLogin = (req, res, next) => {
  if (req.session && req.session.user) {
    next();
  } else {
    res.redirect('/login.html');
  }
};

// Serve static files, but protect dashboard, pcs, and admin
app.use(async (req, res, next) => {
  if (req.path === '/dashboard.html' || req.path === '/pcs.html') {
    return requireLogin(req, res, next);
  }
  if (req.path === '/admin.html') {
    if (!req.session || !req.session.user) {
      return res.redirect('/login.html');
    }
    // Only allow admin role
    if (req.session.user.role !== 'admin') {
      return res.redirect('/dashboard.html');
    }
  }
  next();
});
app.use(express.static('public'));

// Redirect root to signup page or dashboard if logged in
app.get('/', (req, res) => {
  if (req.session && req.session.user) {
    res.redirect('/dashboard.html');
  } else {
    res.redirect('/signup.html');
  }
});


// Routes
const User = require('./models/User');
app.post('/api/auth/signup', async (req, res) => {
  const { username, email, password, role } = req.body;
  if (!username || !email || !password || !role) {
    return res.status(400).json({ message: 'All fields are required' });
  }
  try {
    const existingUser = await User.findOne({ username });
    if (existingUser) {
      return res.status(400).json({ message: 'Username already exists' });
    }
    const existingEmail = await User.findOne({ email });
    if (existingEmail) {
      return res.status(400).json({ message: 'Email already exists' });
    }
    const user = new User({ username, email, password, role });
    await user.save();
    req.session.user = { username: user.username, role: user.role };
    res.status(201).json({ message: 'User registered successfully' });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ message: 'Username or email already exists' });
    }
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  const { username, password } = req.body;
  const user = await User.findOne({ username, password });
  if (user) {
    req.session.user = { username: user.username, role: user.role };
    res.json({ username: user.username, role: user.role });
  } else {
    res.status(400).json({ message: 'Invalid username or password' });
  }
});

app.post('/api/auth/logout', (req, res) => {
  req.session.destroy(() => {
    res.json({ message: 'Logged out' });
  });
});


// Mongodb

mongoose.connect("mongodb://127.0.0.1:27017/LabFix", {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => console.log("MongoDB connected"))
.catch(err => console.error("MongoDB connection error:", err));


// Schemas

const pcSchema = new mongoose.Schema({
  pcId: String,
  location: String,
  specs: String,
  status: { type: String, default: "working" }
});

const reportSchema = new mongoose.Schema({
  pcId: String,
  pcLocation: String,
  issueType: String,
  description: String,
  reporter: String,
  contact: String,
  status: { type: String, default: "pending" },
  date: { type: Date, default: Date.now }
});


// Models

const PC = mongoose.model("PC", pcSchema);
const Report = mongoose.model("Report", reportSchema);

// ------------------------------
// API Routes
// ------------------------------

// GET all PCs
app.get("/api/pcs", async (req, res) => {
  try {
    const pcs = await PC.find();
    res.json(pcs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST new PC
app.post("/api/pcs", async (req, res) => {
  try {
    const { pcId, location, specs, status } = req.body;
    const newPC = new PC({ pcId, location, specs, status });
    await newPC.save();
    res.status(201).json(newPC);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET all Reports
app.get("/api/reports", async (req, res) => {
  try {
    const reports = await Report.find();
    res.json(reports);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST new Report
app.post("/api/reports", async (req, res) => {
  try {
    const { pcLocation, issueType, description, reporter, contact } = req.body;
    const newReport = new Report({
      pcLocation,
      issueType,
      description,
      reporter,
      contact
    });
    await newReport.save();

    // Mark a PC as faulty if its lab or location matches the reported location
    let pc = await PC.findOne({ $or: [ { lab: pcLocation }, { location: pcLocation } ] });
    if (pc) {
      pc.status = 'faulty';
      await pc.save();
    } else {
      // If no PC exists, create a new faulty PC for this location
      pc = new PC({
        pcId: `auto-${Date.now()}`,
        lab: pcLocation,
        location: pcLocation,
        specs: '',
        status: 'faulty'
      });
      await pc.save();
    }

    res.status(201).json(newReport);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH update report status
app.patch("/api/reports/:id", async (req, res) => {
  try {
    const { status } = req.body;
    const report = await Report.findById(req.params.id);
    if (!report) return res.status(404).json({ error: "Report not found" });

    report.status = status;
    await report.save();

    // If resolved, set PC status to working
    if (status === "resolved") {
      const pc = await PC.findOne({ pcId: report.pcId });
      if (pc) {
        pc.status = "working";
        await pc.save();
      }
    }

    res.json(report);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE report
app.delete("/api/reports/:id", async (req, res) => {
  try {
    const report = await Report.findByIdAndDelete(req.params.id);
    if (!report) return res.status(404).json({ error: "Report not found" });
    res.json({ message: "Report deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ------------------------------
// Start Server
// ------------------------------
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

