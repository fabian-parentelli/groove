import { transporter } from '../../config/nodemailer.conf.js';
import env from '../../config/env.config.js';
import { logger } from "../logger.utils.js";

export const sendEmail = async (email) => {

    const from = env.smtpUser || env.userNodemailer;

    try {
        await transporter.sendMail({
            from: from ? `"Groove music" <${from}>` : 'Groove music',
            to: email.to,
            subject: email.subject,
            html: email.html
        });

    } catch (error) {
        logger({ error, route: '/utils/sendEmail.utils.js', user: email.to });
    };
};
