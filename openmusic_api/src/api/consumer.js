const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../../.env') });

console.log('=== CONSUMER ENV LOADED ===');
console.log('PGUSER:', process.env.PGUSER || 'NOT SET');
console.log('PGDATABASE:', process.env.PGDATABASE || 'NOT SET');
console.log('RABBITMQ_SERVER:', process.env.RABBITMQ_SERVER || 'NOT SET');

const amqp = require('amqplib');
const nodemailer = require('nodemailer');
const { Pool } = require('pg');
const fs = require('fs');

const consumerPool = new Pool({
  user: process.env.PGUSER || 'postgres',
  password: process.env.PGPASSWORD || 'backend25',
  host: process.env.PGHOST || 'localhost',
  port: parseInt(process.env.PGPORT) || 5432,
  database: process.env.PGDATABASE || 'openmusic_v3',
  max: 5,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
});

consumerPool.on('connect', () => {
  console.log('Database pool connected');
});

consumerPool.on('error', (err) => {
  console.error('Database pool error:', err.message);
});

let transporter;
if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASSWORD) {
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT) || 587,
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASSWORD,
    },
  });
  console.log('SMTP configured for:', process.env.SMTP_USER);
} else {
  console.warn('SMTP not configured, using simulation mode');
}

const RABBITMQ_URL = process.env.RABBITMQ_SERVER || 'amqp://localhost:5672';

const getPlaylistSongs = async (playlistId) => {
  const client = await consumerPool.connect();
  try {
    const query = {
      text: `
        SELECT s.id, s.title, s.performer 
        FROM songs s
        INNER JOIN playlist_songs ps ON s.id = ps.song_id
        WHERE ps.playlist_id = $1
        ORDER BY ps.created_at ASC
      `,
      values: [playlistId],
    };
    
    const result = await client.query(query);
    return result.rows;
  } finally {
    client.release();
  }
};

const getPlaylistDetails = async (playlistId) => {
  const client = await consumerPool.connect();
  try {
    const query = {
      text: `
        SELECT p.id, p.name, u.username 
        FROM playlists p
        INNER JOIN users u ON p.owner = u.id
        WHERE p.id = $1
      `,
      values: [playlistId],
    };
    
    const result = await client.query(query);
    if (!result.rows.length) {
      throw new Error('Playlist not found: ' + playlistId);
    }
    return result.rows[0];
  } finally {
    client.release();
  }
};

const exportPlaylistToEmail = async (playlistId, targetEmail) => {
  console.log(`Exporting playlist ${playlistId} to ${targetEmail}`);
  
  try {
    const playlist = await getPlaylistDetails(playlistId);
    console.log(`Found playlist: ${playlist.name}`);
    
    const songs = await getPlaylistSongs(playlistId);
    console.log(`Found ${songs.length} songs`);
    
    const exportData = {
      playlist: {
        id: playlist.id,
        name: playlist.name,
        songs: songs.map(song => ({
          id: song.id,
          title: song.title,
          performer: song.performer,
        })),
      },
    };
    
    if (transporter) {
      const mailOptions = {
        from: process.env.SMTP_USER,
        to: targetEmail,
        subject: `Playlist Export: ${playlist.name}`,
        text: `Playlist: ${playlist.name}\nSongs: ${songs.length}\n\n` +
              songs.map((s, i) => `${i+1}. ${s.title} - ${s.performer}`).join('\n'),
        attachments: [{
          filename: `playlist-${playlistId}.json`,
          content: JSON.stringify(exportData, null, 2),
        }],
      };
      
      await transporter.sendMail(mailOptions);
      console.log(`Email sent to ${targetEmail}`);
      return { sent: true };
    } else {
      const exportDir = path.join(__dirname, '../../exports');
      if (!fs.existsSync(exportDir)) {
        fs.mkdirSync(exportDir, { recursive: true });
      }
      const filePath = path.join(exportDir, `playlist-${playlistId}.json`);
      fs.writeFileSync(filePath, JSON.stringify(exportData, null, 2));
      console.log(`Simulated export. File saved: ${filePath}`);
      return { sent: false, simulated: true, filePath };
    }
  } catch (error) {
    console.error(`Export failed:`, error.message);
    throw error;
  }
};

const consumeMessages = async () => {
  try {
    console.log(`Connecting to RabbitMQ: ${RABBITMQ_URL}`);
    const connection = await amqp.connect(RABBITMQ_URL);
    const channel = await connection.createChannel();
    
    const queueName = 'export:playlists';
    await channel.assertQueue(queueName, { durable: true });
    
    console.log(`Listening on queue: ${queueName}`);
    
    channel.consume(queueName, async (message) => {
      if (!message) return;
      
      try {
        const content = JSON.parse(message.content.toString());
        const { playlistId, targetEmail } = content;
        
        console.log(`Received: ${playlistId} -> ${targetEmail}`);
        await exportPlaylistToEmail(playlistId, targetEmail);
        
        channel.ack(message);
        console.log(`Processed: ${playlistId}`);
      } catch (error) {
        console.error('Message error:', error.message);
        channel.ack(message);
      }
    });
    
    console.log('Consumer ready!');
    
    process.on('SIGINT', async () => {
      console.log('Shutting down consumer...');
      await channel.close();
      await connection.close();
      await consumerPool.end();
      process.exit(0);
    });
    
  } catch (error) {
    console.error('RabbitMQ connection failed:', error.message);
    console.log('Retrying in 3 seconds...');
    setTimeout(consumeMessages, 3000);
  }
};

if (require.main === module) {
  console.log('OpenMusic Consumer starting...');
  
  consumerPool.query('SELECT 1 as test')
    .then(() => {
      console.log('Database test query successful');
      consumeMessages();
    })
    .catch(err => {
      console.error('Database test failed:', err.message);
      console.log('Database config:', {
        user: process.env.PGUSER,
        database: process.env.PGDATABASE,
        host: process.env.PGHOST,
        port: process.env.PGPORT,
      });
      process.exit(1);
    });
}

module.exports = { exportPlaylistToEmail, getPlaylistDetails, getPlaylistSongs };