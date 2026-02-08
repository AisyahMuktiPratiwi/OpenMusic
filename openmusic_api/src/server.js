require('dotenv').config();
const cors = require('cors');
const express = require('express');
const path = require('path');
const fs = require('fs');
const config = require('./config/index');

// Import routes
const albumsRoutes = require('./routes/albums');
const songsRoutes = require('./routes/songs');
const usersRoutes = require('./routes/users');
const authenticationsRoutes = require('./routes/authentications');
const playlistsRoutes = require('./routes/playlists');
const collaborationsRoutes = require('./routes/collaborations');
const activitiesRoutes = require('./routes/activities');

const exportsRoutes = require('./routes/exports');
const uploadsRoutes = require('./routes/uploads');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const staticPath = path.join(__dirname, '../storage/uploads');
console.log(' Static files path:', staticPath);

if (!fs.existsSync(staticPath)) {
  fs.mkdirSync(staticPath, { recursive: true });
  console.log(' Created uploads folder');
}

// Serve static files dengan CORS
app.use('/uploads', express.static(staticPath, {
  setHeaders: (res, filePath) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
  }
}));

// Logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} ${req.method} ${req.path}`);
  next();
});

app.use('/', uploadsRoutes);


app.use('/albums', albumsRoutes);
app.use('/songs', songsRoutes);
app.use('/users', usersRoutes);
app.use('/authentications', authenticationsRoutes);
app.use('/playlists', playlistsRoutes);
app.use('/collaborations', collaborationsRoutes);
app.use('/', activitiesRoutes);
app.use('/export', exportsRoutes);

// DEBUG ROUTE untuk test upload
const multer = require('multer');
const debugUpload = multer({ storage: multer.memoryStorage() }).single('cover');

app.post('/debug-upload', debugUpload, (req, res) => {
  console.log('=== DEBUG UPLOAD ===');
  console.log('File received:', req.file ? 'YES' : 'NO');
  console.log('File info:', req.file);
  console.log('Content-Type:', req.headers['content-type']);
  
  if (!req.file) {
    return res.status(400).json({
      status: 'fail',
      message: 'No file in debug upload',
      headers: req.headers
    });
  }
  
  // Simpan file ke storage/uploads
  const timestamp = Date.now();
  const filename = `${timestamp}-${req.file.originalname}`;
  const filePath = path.join(staticPath, filename);
  
  fs.writeFileSync(filePath, req.file.buffer);
  
  res.json({
    status: 'success',
    message: 'Debug upload successful',
    data: {
      filename: filename,
      url: `http://${req.headers.host}/uploads/${filename}`,
      size: req.file.size
    }
  });
});

// Global error handler - HAPUS MULTER ERROR HANDLING DARI SINI
app.use((error, req, res, next) => {
  console.error(' Global Error Handler:');
  console.error('  Message:', error.message);
  console.error('  Name:', error.name);
  console.error('  Code:', error.code);
 
  // Handle authentication errors
  if (error.name === 'AuthenticationError') {
    return res.status(401).json({
      status: 'fail',
      message: error.message
    });
  }
  
  // Handle other custom errors
  if (error.name === 'ClientError' || error.name === 'InvariantError' || 
      error.name === 'AuthorizationError' || error.name === 'NotFoundError') {
    return res.status(error.statusCode || 400).json({
      status: 'fail',
      message: error.message
    });
  }
  
  // Handle PostgreSQL unique violation
  if (error.code === '23505') {
    return res.status(400).json({
      status: 'fail',
      message: 'Data already exists'
    });
  }
  
  // Default 500 error
  res.status(500).json({
    status: 'error',
    message: 'Internal server error'
  });
});

// 404 handler
app.use('/', (req, res) => {
  res.status(404).json({
    status: 'fail',
    message: 'Route not found'
  });
});

const PORT = config.app.port || 5000;
const HOST = config.app.host || 'localhost';

app.listen(PORT, HOST, () => {
  console.log(` Server berjalan pada http://${HOST}:${PORT}`);
  console.log(` Static URL: http://${HOST}:${PORT}/uploads/`);
  console.log(` Storage path: ${staticPath}`);
  console.log(` Debug upload: POST http://${HOST}:${PORT}/debug-upload`);
  console.log(` Album cover upload: POST http://${HOST}:${PORT}/albums/{id}/covers`);
});

module.exports = app;