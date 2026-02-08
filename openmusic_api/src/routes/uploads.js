// routes/uploads.js - VERSI FINAL
const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs').promises;
const router = express.Router();

const AlbumsService = require('../services/AlbumsService');
const { NotFoundError } = require('../utils/error');

const albumsService = new AlbumsService();

// Konfigurasi multer dengan file filter
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { 
    fileSize: 512000 // 1MB
  }
});

// Route untuk upload cover album
router.post('/albums/:id/covers', 
  (req, res, next) => {
    console.log(' Multer processing for album:', req.params.id);
    
    
    const uploadMiddleware = upload.single('cover');
    
    uploadMiddleware(req, res, function(err) {
      if (err) {
        console.log(' MULTER ERROR DETAILS:');
        console.log('   Code:', err.code);
        console.log('   Message:', err.message);
        console.log('   Name:', err.name);
        
        // 1. File size error → 413
        if (err.code === 'LIMIT_FILE_SIZE') {
          console.log(' File too large, returning 413');
          return res.status(413).json({
            status: 'fail',
            message: 'Ukuran file maksimal 1MB'
          });
        }
        
        // 2. Other multer errors → 400
        console.log(' Other multer error, returning 400');
        return res.status(400).json({
          status: 'fail',
          message: err.message || 'File upload error'
        });
      }
      

      console.log(' Multer success, file:', req.file ? 'Present' : 'Missing');
      next();
    });
  },
  async (req, res) => {
    try {
      console.log(' Upload handler for album:', req.params.id);
      
      // 1. Validasi file ada
      if (!req.file) {
        console.log(' No file uploaded');
        return res.status(400).json({
          status: 'fail',
          message: 'File is required'
        });
      }
      
      const albumId = req.params.id;
      const file = req.file;
      
      // 2. Validasi file type
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
      if (!allowedTypes.includes(file.mimetype)) {
        console.log(' Invalid file type:', file.mimetype);
        return res.status(400).json({
          status: 'fail',
          message: 'File must be an image (JPEG, PNG, GIF, WebP)'
        });
      }
      
      // 3. Cek album exists
      try {
        await albumsService.getAlbumById(albumId);
        console.log(' Album exists:', albumId);
      } catch (error) {
        if (error.name === 'NotFoundError') {
          console.log(' Album not found:', albumId);
          return res.status(404).json({
            status: 'fail',
            message: 'Album tidak ditemukan'
          });
        }
        throw error;
      }
      
      // 4. Simpan file
      const timestamp = Date.now();
      const safeName = file.originalname.replace(/[^a-zA-Z0-9.-]/g, '-');
      const filename = `${timestamp}-${safeName}`;
      const staticPath = path.join(__dirname, '../../storage/uploads');
      const filePath = path.join(staticPath, filename);
      
      // Pastikan folder exists
      await fs.mkdir(staticPath, { recursive: true });
      
      await fs.writeFile(filePath, file.buffer);
      console.log(' File saved:', filename, 'Size:', file.size, 'bytes');
      
      // 5. Generate URL
      const coverUrl = `http://${req.headers.host}/uploads/${filename}`;
      console.log(' Cover URL:', coverUrl);
      
      // 6. Update database
      await albumsService.addAlbumCover(albumId, coverUrl);
      console.log(' Database updated');
      
      // 7. Response success dengan format yang DIMINTA POSTMAN
      return res.status(201).json({
        status: 'success',
        message: 'Sampul berhasil diunggah',
        data: {
          coverUrl: coverUrl
        }
      });
      
    } catch (error) {
      console.error(' Upload handler error:', error.message);
      
      if (error.name === 'NotFoundError') {
        return res.status(404).json({
          status: 'fail',
          message: error.message
        });
      }
      
      // Default error
      res.status(500).json({
        status: 'error',
        message: 'Internal server error'
      });
    }
  }
);

module.exports = router;