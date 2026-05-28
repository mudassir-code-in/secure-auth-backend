const userModel = require('../models/user.model');
const sessionModel = require('../models/session.model');
const otpModel = require('../models/otp.model');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { generateOtp, getOtpHtml } = require('../utils/utils');
const sendMail = require('../services/email.service');
const crypto = require('crypto');




async function register(req, res) {
    try {

        const { username, email, password } = req.body;

        const userAlreadyExists = await userModel.findOne({
            $or: [
                { username },
                { email },
            ]
        });

        if (userAlreadyExists) {

            if (userAlreadyExists.verified === true) {

                return res.status(409).json({
                    success: false,
                    message: 'User Alredy Exists'
                });

            } else {

                await userModel.findOneAndDelete({ _id: userAlreadyExists._id });
                await otpModel.deleteMany({ userId: userAlreadyExists._id });

            }

        }



        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await userModel.create({
            username,
            email,
            password: hashedPassword,
        });



        const otp = generateOtp();
        const html = getOtpHtml(otp);

        const otpHash = crypto.createHash('sha256').update(otp).digest('hex');

        await otpModel.create({
            userId: user._id,
            email,
            otpHash,
        });


        sendMail(email, 'OTP verification', `Your OTP is ${otp}`, html).catch((err) => {
            console.error(err);
        });


        res.status(201).json({
            success: true,
            message: 'OTP send successfully Please check your inbox',
            username: user.username,
            email: user.email,
            verified: user.verified,
        })




    } catch (err) {
        console.error(err);
        return res.status(500).json({
            success: false,
            message: 'Internal server err'
        });
    }


};


async function login(req, res) {
    try {

        const { username, email, password } = req.body;

        const user = await userModel.findOne({
            $or: [
                { username },
                { email },
            ]
        });

        if (!user) {
            return res.status(400).json({
                success: false,
                message: 'Invalid username or email or password'
            });
        }

        if (user.verified === false) {
            return res.status(401).json({
                success: false,
                message: 'OTP not verified'
            })
        }


        const isValidPassword = await bcrypt.compare(password, user.password);


        if (!isValidPassword) {
            return res.status(401).json({
                success: false,
                message: 'Invalid username or email or password'
            })
        }


        const refreshToken = jwt.sign({
            id: user._id
        }, process.env.JWT_SECRET, { expiresIn: '7d' });



        const refreshTokenHash = crypto.createHash('sha256').update(refreshToken).digest('hex');



        const session = await sessionModel.create({
            userId: user._id,
            refreshTokenHash,
            ip: req.ip,
            userAgent: req.headers['user-agent']
        });


        const accessToken = jwt.sign({
            id: user._id,
            sessionId: session._id
        }, process.env.JWT_SECRET, {
            expiresIn: '15min'
        });


        res.cookie('refreshToken', refreshToken, {
            httpOnly: true,
            secure: true,
            sameSite: 'strict',
            maxAge: 7 * 24 * 60 * 60 * 1000,
        });


        res.status(200).json({
            success: true,
            message: 'User login successfully',
            username: user.username,
            email: user.email,
            accessToken,
        });




    } catch (err) {
        console.log(err);
        return res.status(500).json({
            success: false,
            message: 'Internal server err'
        });
    };

};


async function verifyEmail(req, res) {
    try {

        const { email, otp } = req.body;


        const otpHash = crypto.createHash('sha256').update(otp).digest('hex');

        const otpDoc = await otpModel.findOne({
            email,
            otpHash,
        });


        if (!otpDoc) {
            return res.status(401).json({
                success: false,
                message: 'Invalid OTP'
            });
        }


        const user = await userModel.findByIdAndUpdate(otpDoc.userId, {
            verified: true,
        }, { returnDocument: 'after' });

        await otpModel.deleteMany({ userId: otpDoc.userId });

        res.status(200).json({
            success: true,
            message: 'OTP verified successfully',
            username: user.username,
            email: user.email,
            verified: user.verified,
        });




    } catch (err) {

        console.error(err);

        return res.status(500).json({
            success: false,
            message: 'Internal server err'
        });
    }
};


async function refreshToken(req, res) {
try {

    const refreshToken = req.cookies.refreshToken;


    if(!refreshToken){
        return res.status(401).json({
            success: false,
            message: 'Refresh Token not found'
        });
    }

    let decoded;

    try{
        decoded = jwt.verify(refreshToken, process.env.JWT_SECRET);
    }  catch (err) {
        return res.status(401).json({
            success: false,
            message: 'Invalid token',
        });
    }

    const refreshTokenHash = crypto.createHash('sha256').update(refreshToken).digest('hex');


    const session = await sessionModel.findOne({
        refreshTokenHash,
        revoked: false
    });


    if(!session){
        return res.status(401).json({
            success: false,
            message: 'Session not found',
        });
    }


    const newRefreshToken = jwt.sign({
        id: decoded.id,
    }, process.env.JWT_SECRET, {expiresIn: '7d'});

    

    const newRefreshTokenHash = crypto.createHash('sha256').update(newRefreshToken).digest('hex');

    session.refreshTokenHash = newRefreshTokenHash
    await session.save();


    const accessToken = jwt.sign({
        id: decoded.id,
        sessionId: session._id
    }, process.env.JWT_SECRET, {expiresIn: '15min'});

    res.cookie('refreshToken', newRefreshToken, {
        httpOnly: true,
        secure: true,
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60 * 1000
    });

    res.status(200).json({
        success: true,
        message: 'Access token successfully generate',
        accessToken,
    });


} catch (err) {
    console.error(err);
    return res.status(500).json({
        success: false,
        message: 'Internal server err'
    });
}


};


async function logout(req, res) {

    try {

        const refreshToken = req.cookies.refreshToken;

        if (!refreshToken) {
            return res.status(401).json({
                success: false,
                message: 'Refresh Token not found',
            });
        }


        try {

            const decoded = jwt.verify(refreshToken, process.env.JWT_SECRET);

        } catch (err) {

            return res.status(401).json({
                success: false,
                message: 'Invalid Refresh Token',
            });
        }

        const refreshTokenHash = crypto.createHash('sha256').update(refreshToken).digest('hex');

        const session = await sessionModel.findOne({
            refreshTokenHash,
            revoked: false,
        });

        if (!session) {
            return res.status(401).json({
                success: false,
                message: 'Session not found',
            });
        }

        session.revoked = true;
        await session.save();

        res.clearCookie('refreshToken');

        res.status(200).json({
            success: true,
            message: 'User logout successfully',
        });


    } catch (err) {
        console.log(err);
        return res.status(500).json({
            success: false,
            message: 'Internal server err',
        });
    }

};

async function logoutAll(req, res) {
    try{

        const refreshToken = req.cookies.refreshToken;

        if(!refreshToken){
            return res.status(401).json({
                success: false,
                message: 'Refresh Token not found',
            });
        };

        let decoded;

        try{
            decoded = jwt.verify(refreshToken, process.env.JWT_SECRET);
        } catch (err) {
            return res.status(401).json({
                success: false,
                message: 'Invalid Refresh Token',
            });
        }


        const refreshTokenHash = crypto.createHash('sha256').update(refreshToken).digest('hex');


        await sessionModel.updateMany({
            userId: decoded.id,
            revoked: false,
        }, {revoked: true});


        res.clearCookie('refreshToken');

        res.status(200).json({
            success: true,
            message: 'User logout all devices successfully',
        });



    } catch (err) {
        console.error(err);
        return res.status(500).json({
            success: false,
            message: 'Internal server err'
        });
    }
}






module.exports = { register, login, verifyEmail, logout, refreshToken, logoutAll };