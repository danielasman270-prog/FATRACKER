import nodemailer from 'nodemailer';

/**
 * Fungsi untuk mengirim email
 * Menggunakan Nodemailer dengan konfigurasi SMTP
 * 
 * @param {Object} options - Opsi email
 * @param {string} options.email - Email tujuan
 * @param {string} options.subject - Subject email
 * @param {string} options.message - Isi pesan (HTML)
 */
const sendEmail = async (options) => {
  try {
    // Konfigurasi transporter
    const transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: process.env.EMAIL_PORT,
      secure: false, // true untuk port 465, false untuk port lainnya
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD,
      },
    });

    // Opsi email
    const mailOptions = {
      from: `${process.env.EMAIL_FROM || 'UMKM Asset Management'} <${process.env.EMAIL_USER}>`,
      to: options.email,
      subject: options.subject,
      html: options.message,
    };

    // Kirim email
    const info = await transporter.sendMail(mailOptions);
    
    console.log('✅ Email terkirim:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Error mengirim email:', error);
    
    // Untuk development, kita log email ke console
    if (process.env.NODE_ENV === 'development') {
      console.log('📧 [DEV MODE] Email yang akan dikirim:');
      console.log('To:', options.email);
      console.log('Subject:', options.subject);
      console.log('Message:', options.message);
    }
    
    return { success: false, error: error.message };
  }
};

export default sendEmail;
