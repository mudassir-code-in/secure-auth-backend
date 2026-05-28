const nodemailer = require('nodemailer');


const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        type: 'OAuth2',
        user: process.env.GOOGLE_USER,
        clientId: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        refreshToken: process.env.GOOGLE_REFRESH_TOKEN,
    }
});


transporter.verify((err, success) => {
    if(err){
        console.log('Server connecting to Email err', err);
    } else {
        console.log("Email server ready to send message");
    }
});

const sendMail = async function (to, subject, text, html) {
    try {

        const info = await transporter.sendMail({
            from: `Mudassir ${process.env.GOOGLE_USER}`,
            to,
            subject,
            text,
            html,
        });

        console.log('Message Sent %s:', info.messageId);
        return info
        
    } catch (err) {
        console.log('Email sending err', err);

        throw err;
    }
}

module.exports = sendMail;

