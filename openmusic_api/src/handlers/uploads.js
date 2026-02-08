// routes/uploads.js - VERSI PERBAIKAN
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
    fileSize: 1000000 // 1MB
  },
  fileFilter: (req, file, cb) => {
    // Validasi file type di sini
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    
    if (!allowedTypes.includes(file.mimetype)) {
      const error = new Error('File must be an image (JPEG, PNG, GIF, WebP)');
      error.code = 'INVALID_FILE_TYPE';
      return cb(error);
    }
    
    cb(null, true);
  }
});

// Route untuk upload cover album
router.post('/albums/:id/covers', 
  (req, res, next) => {
    // Middleware untuk handle multer error secara manual
    upload.single('cover')(req, res, (err) => {
      if (err) {
        console.error(' Upload error:', err.code, err.message);
        
        // File size error → 413
        if (err.code === 'LIMIT_FILE_SIZE') {
          return res.status(413).json({
            status: 'fail',
            message: 'Ukuran file maksimal 1MB'
          });
        }
        
        // File type error → 400
        if (err.code === 'INVALID_FILE_TYPE' || err.message.includes('File must be an image')) {
          return res.status(400).json({
            status: 'fail',
            message: 'File must be an image (JPEG, PNG, GIF, WebP)'
          });
        }
        
        // Other multer errors → 400
        return res.status(400).json({
          status: 'fail',
          message: err.message || 'File upload error'
        });
      }
      
      // File validation passed, lanjut ke handler
      next();
    });
  },
  async (req, res) => {
    try {
      console.log(' Upload cover handler started');
      console.log(' Album ID:', req.params.id);
      console.log(' File:', req.file ? {
        name: req.file.originalname,
        size: req.file.size,
        type: req.file.mimetype
      } : 'No file');
      
      // File sudah divalidasi oleh multer, tapi double check
      if (!req.file) {
        return res.status(400).json({
          status: 'fail',
          message: 'File is required'
        });
      }
      
      const albumId = req.params.id;
      const file = req.file;
      
      // Cek album exists
      try {
        await albumsService.getAlbumById(albumId);
        console.log(' Album verified');
      } catch (error) {
        if (error.name === 'NotFoundError') {
          return res.status(404).json({
            status: 'fail',
            message: 'Album tidak ditemukan'
          });
        }
        throw error;
      }
      
      // Simpan file
      const timestamp = Date.now();
      const safeName = file.originalname.replace(/[^a-zA-Z0-9.-]/g, '-');
      const filename = `${timestamp}-${safeName}`;
      const staticPath = path.join(__dirname, '../../storage/uploads');
      const filePath = path.join(staticPath, filename);
      
      // Pastikan folder exists
      await fs.mkdir(staticPath, { recursive: true });
      
      // Simpan file
      await fs.writeFile(filePath, file.buffer);
      console.log(' File saved:', filename, 'Size:', file.size);
      
      // Generate URL
      const coverUrl = `http://${req.headers.host}/uploads/${filename}`;
      console.log(' Cover URL:', coverUrl);
      
      // Update database
      await albumsService.addAlbumCover(albumId, coverUrl);
      console.log(' Database updated');
      
      // Response success
      return res.status(201).json({
        status: 'success',
        message: 'Sampul berhasil diunggah',
        data: {
          coverUrl: coverUrl
        }
      });
      
    } catch (error) {
      console.error(' Upload handler error:', error);
      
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