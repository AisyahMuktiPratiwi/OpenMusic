const nodemailer = require('nodemailer');

class MailSender {
  constructor() {
    this._transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT),
      secure: process.env.SMTP_PORT === '465',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASSWORD,
      },
    });
  }

  async sendEmail(targetEmail, content) {
    const message = {
      from: `"OpenMusic API" <${process.env.SMTP_USER}>`,
      to: targetEmail,
      subject: 'Ekspor Playlist',
      text: 'Terlampir hasil dari ekspor playlist',
      attachments: [
        {
          filename: 'playlist.json',
          content: JSON.stringify(content, null, 2),
          contentType: 'application/json',
        },
      ],
    };

    try {
      const result = await this._transporter.sendMail(message);
      console.log('Email sent:', result.messageId);
      return result;
    } catch (error) {
      console.error('Email sending failed:', error.message);
      throw error;
    }
  }
}

module.exports = MailSender;