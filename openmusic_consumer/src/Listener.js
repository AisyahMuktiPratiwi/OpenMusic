const MailSender = require('./MailSender');

class Listener {
  constructor(mailSender, channel) {
    this._mailSender = mailSender;
    this._channel = channel;
  }

  async listen(message) {
    try {
      const { playlistId, targetEmail, exportData } = JSON.parse(message.content.toString());

      console.log(`Processing export for playlist: ${playlistId}`);
      console.log(`Sending to email: ${targetEmail}`);

      await this._mailSender.sendEmail(targetEmail, exportData);

      console.log(`Email sent successfully to ${targetEmail}`);

      this._channel.ack(message);
    } catch (error) {
      console.error('Failed to send email:', error.message);

      this._channel.nack(message, false, false);
    }
  }
}

module.exports = Listener;