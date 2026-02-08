const amqp = require('amqplib');
const config = require('../config/index');

class ProducerService {
  constructor() {
    this._queueName = 'export:playlists';
  }

  async sendMessage(queue, message) {
    const connection = await amqp.connect(config.rabbitMq.server);
    const channel = await connection.createChannel();
    
    await channel.assertQueue(queue, { durable: true });
    
    channel.sendToQueue(queue, Buffer.from(JSON.stringify(message)), {
      persistent: true,
    });
    
    setTimeout(() => {
      connection.close();
    }, 1000);
  }

  async sendExportPlaylistMessage(playlistId, targetEmail, playlistData) {
    const message = {
      playlistId,
      targetEmail,
      exportData: playlistData,  // ← TAMBAHKAN INI
      timestamp: new Date().toISOString(),
    };
    
    await this.sendMessage(this._queueName, message);
  }
}

module.exports = ProducerService;