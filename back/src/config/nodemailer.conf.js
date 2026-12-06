import nodemailer from 'nodemailer';
import env from './env.config.js';

const secure = String(env.smtpSecure ?? 'true') === 'true';

export const transporter = nodemailer.createTransport({
    host: env.smtpHost || 'smtppro.zoho.com',
    port: Number(env.smtpPort) || 465,
    secure,
    auth: {
        user: env.smtpUser || env.userNodemailer,
        pass: env.smtpPass || env.passNodemailer
    },
    tls: { rejectUnauthorized: false }
});
