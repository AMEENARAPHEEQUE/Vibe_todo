const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const port = process.env.PORT || 4000;

app.use(cors());
app.use(bodyParser.json());

// Serve static frontend files from backend/public
app.use(express.static('public'));

// In-memory data store for demo purposes
let userEvents = [];
let userTasks = [];

// Helper function to simulate AI time model and stress analysis
function analyzeTimeModel(events, tasks) {
  // Simple mock implementation
  const freeHours = 168 - events.reduce((acc, e) => acc + (e.duration || 1), 0);
  const stressLevel = freeHours < 20 ? 'high' : freeHours < 50 ? 'elevated' : 'normal';
  return { freeHours, stressLevel };
}

// Endpoint to get user events and tasks
app.get('/api/user-data', (req, res) => {
  res.json({ events: userEvents, tasks: userTasks });
});

// Endpoint to add a new event
app.post('/api/events', (req, res) => {
  const event = req.body;
  event.id = userEvents.length + 1;
  userEvents.push(event);
  res.status(201).json(event);
});

// Endpoint to add a new task
app.post('/api/tasks', (req, res) => {
  const task = req.body;
  task.id = userTasks.length + 1;
  userTasks.push(task);
  res.status(201).json(task);
});

// Endpoint to get AI time model insights
app.get('/api/ai/time-model', (req, res) => {
  const analysis = analyzeTimeModel(userEvents, userTasks);
  res.json(analysis);
});

// Endpoint to get overcommitment warning
app.get('/api/ai/overcommitment', (req, res) => {
  const analysis = analyzeTimeModel(userEvents, userTasks);
  if (analysis.stressLevel === 'high') {
    res.json({
      warning: true,
      message: 'Overcommitment detected! Your free time is very low this week.',
    });
  } else {
    res.json({ warning: false });
  }
});

// Endpoint to get smart suggestions (mock)
app.get('/api/ai/suggestions', (req, res) => {
  // Mock suggestions
  res.json({
    suggestions: [
      'Take a 15 min break between study sessions.',
      'Consider rescheduling gym to Thursday for better balance.',
    ],
  });
});

// Endpoint to get future self simulation data (mock)
app.get('/api/ai/simulation', (req, res) => {
  res.json({
    sleepHours: 7.5,
    studyHours: 4,
    stressPercentage: 45,
  });
});

app.listen(port, () => {
  console.log(`Backend server running on port ${port}`);
});
