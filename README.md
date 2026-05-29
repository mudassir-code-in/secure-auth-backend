# 🔐 Advanced Secure Auth Backend

A high-security backend authentication system built with **Node.js, Express, and MongoDB**. This project implements a dual-token mechanism (Access & Refresh Tokens), secure session tracking, Node.js native cryptographic token generation, and Google-powered (Nodemailer/Gmail SMTP) OTP verification.

---

## 🚀 Key Features

*   **Dual Token Auth**: Uses short-lived **Access Tokens** and long-lived **Refresh Tokens** for user authentication.
*   **Crypto-Powered Tokens**: Utilizes Node.js native **Crypto module** for generating highly secure, unpredictable random tokens (used for verification/reset tokens).
*   **Secure Session Management**: Tracks and validates active user sessions in the database.
*   **Google SMTP Email OTP**: Sends secure OTP verification codes straight to user emails using Google's mail services.
*   **Password Hashing**: Bulletproof password security using **Bcrypt** for hashing user passwords.
*   **Clean MVC Architecture**: Well-organized code separation into Models, Controllers, Routes, and Services.

---

## 🛠️ Tech Stack

*   **Backend**: Node.js, Express.js
*   **Database**: MongoDB (Mongoose ORM)
*   **Security & Encryption**: **Bcrypt** (Password Hashing), Node.js Native **Crypto** (Secure Token Generation), JSON Web Tokens (JWT)
*   **Mailing Service**: Nodemailer (via Google SMTP)

---

## ⚙️ Environment Setup

To run this project locally, create a `.env` file in the root directory and map it according to your `.env.example`:

```env
# Database Configuration
MONGO_URI=your_mongodb_connection_string

# JWT Secret Keys
ACCESS_TOKEN_SECRET=your_access_token_secret
REFRESH_TOKEN_SECRET=your_refresh_token_secret

# Google SMTP Mail Configuration
EMAIL_USER=your_gmail_address
EMAIL_PASS=your_google_app_password
