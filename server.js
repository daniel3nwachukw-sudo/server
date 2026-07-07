const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');

const app = express();
app.use(cors({ origin: true, credentials: true }));
app.use(bodyParser.json());

// Simple health
app.get('/api/health', (req, res) => res.json({ ok: true }));

// Mount routes folder (controllers need to be implemented)
const authRoutes = require('./routes/authRoutes');
const scanRoutes = require('./routes/scanRoutes');
const reportRoutes = require('./routes/reportRoutes');

app.use('/api/auth', authRoutes);
app.use('/api/scan', scanRoutes);
app.use('/api/reports', reportRoutes);

const port = process.env.PORT || 4000;
app.listen(port, () => console.log(`Server running on port ${port}`));

// Serve built client if present
const path = require('path');
const fs = require('fs');
const clientDist = path.join(__dirname, '..', 'client', 'dist');
if (fs.existsSync(clientDist)) {
	app.use(express.static(clientDist));
	app.get('*', (req, res) => {
		if (req.path.startsWith('/api/')) return res.status(404).send('Not Found');
		res.sendFile(path.join(clientDist, 'index.html'));
	});
}
