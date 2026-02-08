require('dotenv').config();
const amqp = require('amqplib');
const MailSender = require('./MailSender');
const Listener = require('./Listener');

const init = async () => {
  try {
    console.log('Connecting to RabbitMQ...');

    const rabbitmqUrl = process.env.RABBITMQ_SERVER || 'amqp://localhost:5672';
    const connection = await amqp.connect(rabbitmqUrl);
    const channel = await connection.createChannel();

    await channel.assertQueue('export:playlists', {
      durable: true,
    });

    console.log('Consumer service is running...');
    console.log('Waiting for messages in queue: export:playlists');

    const mailSender = new MailSender();
    const listener = new Listener(mailSender, channel);

    channel.consume('export:playlists', async (message) => {
      if (message !== null) {
        await listener.listen(message);
      }
    });

    process.on('SIGINT', async () => {
      console.log('Shutting down consumer...');
      await channel.close();
      await connection.close();
      process.exit(0);
    });

  } catch (error) {
    console.error('Failed to initialize consumer:', error.message);
    console.log('Retrying in 5 seconds...');

    setTimeout(() => {
      init();
    }, 5000);
  }
};

init();