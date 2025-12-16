const express = require('express');
const path = require('path');
const app = express();

// Serve static files from current directory
app.use(express.static('.'));

// Log requests for debugging
app.use((req, res, next) => {
  console.log(`${new Date().toLocaleTimeString()} ${req.method} ${req.url}`);
  next();
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'OK', server: 'TCL-Launcher Dev Server' });
});

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log('========================================');
  console.log('  TCL-Launcher Development Server');
  console.log('========================================');
  console.log('');
  console.log('  Open your app at:');
  console.log(`  http://localhost:${PORT}/index.html`);
  console.log('');
  console.log('  Tip: Refresh browser to see changes');
  console.log('========================================');
});

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log('\nShutting down dev server...');
  process.exit(0);
});
