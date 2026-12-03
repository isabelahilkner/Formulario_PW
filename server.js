require('dotenv').config();
const express = require('express');
const nodemailer = require('nodemailer');
const { validate } = require('deep-email-validator');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'contactform.html'));
});

async function verifyRecaptcha(token) {
  const secret = process.env.RECAPTCHA_SECRET_KEY;
  const url = `https://www.google.com/recaptcha/api/siteverify?secret=${encodeURIComponent(secret)}&response=${encodeURIComponent(token)}`;

  const response = await fetch(url, { method: 'POST' });
  const data = await response.json();
  return Boolean(data.success);
}

app.post('/send-email', async (req, res) => {
  try {
    const {
      name,
      email,
      subject,
      message,
      'g-recaptcha-response': recaptchaToken
    } = req.body;

    if (!name || !email || !subject || !message || !recaptchaToken) {
      return res.status(400).json({
        status: 'error',
        message: 'Campos obrigatórios faltando!'
      });
    }

    const isRecaptchaValid = await verifyRecaptcha(recaptchaToken);
    if (!isRecaptchaValid) {
      return res.status(400).json({
        status: 'error',
        message: 'Verificação do reCAPTCHA falhou. Tente novamente.'
      });
    }

    const emailCheck = await validate(email);
    if (!emailCheck.valid) {
      return res.status(400).json({
        status: 'error',
        message: 'Email inválido. Verifique o endereço digitado.'
      });
    }

    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 2525,
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });

    await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to: process.env.EMAIL_TO,
      replyTo: email,
      subject,
      text: `Nome: ${name}\nEmail: ${email}\n\nMensagem:\n${message}`
    });

    return res.status(200).json({
      status: 'success',
      message: 'Email enviado com sucesso!'
    });
  } catch (error) {
    console.error('Erro no servidor ao enviar email:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Falha ao enviar email devido a erro no servidor.'
    });
  }
});

app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});