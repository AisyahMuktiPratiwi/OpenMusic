
const fs = require('fs');
const path = require('path');
const config = require('../config/index');
const { InvariantError } = require('../utils/error');

class StorageService {
  constructor() {
  
    this._folder = path.resolve(__dirname, '../../storage/uploads');
    console.log(' Local storage folder path:', this._folder);
    
    // Auto-create folder
    if (!fs.existsSync(this._folder)) {
      fs.mkdirSync(this._folder, { recursive: true });
      console.log(' Created storage folder');
    }
  }

  async writeFile(file, meta) {
    console.log(' StorageService.writeFile called:', { 
      filename: meta.filename, 
      mimetype: meta.mimetype
    });

    // Validasi mime type
    const mimeTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (!mimeTypes.includes(meta.mimetype)) {
      throw new InvariantError('File must be an image (JPEG, PNG, GIF, WebP)');
    }

    const timestamp = Date.now();
    const filename = `${timestamp}-${meta.filename}`;
    const filePath = path.join(this._folder, filename);
    
    // Pastikan file.buffer ada
    if (!file.buffer) {
      console.error(' No buffer in file object');
      throw new InvariantError('File buffer is missing');
    }
    

    await fs.promises.writeFile(filePath, file.buffer);
    console.log('File saved locally:', filePath);

    // Return URL
    const url = `http://${config.app.host}:${config.app.port}/uploads/${filename}`;
    console.log('File URL:', url);
    
    return url;
  }

  async deleteFile(url) {
    const filename = url.split('/').pop();
    const filePath = path.join(this._folder, filename);
    
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      console.log('Deleted file:', filePath);
    }
  }
}

module.exports = StorageService;