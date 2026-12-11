# Email Service & Admin Console Setup Guide

Your portfolio includes a protected **Admin Console** (`/admin`) and supports **two live email delivery options** to send Contact Me submissions directly to `varshanvs06@gmail.com`:
1. **Gmail / SMTP (Nodemailer)** — recommended for direct server-side delivery.
2. **EmailJS** — client-side template delivery.

---

## Step 1: Set Up Your Admin Login
1. Start the app with `npm run dev` (starts both the Express API on port `5000` and Vite on port `5173`).
2. Visit **`http://localhost:5173/admin`** (or click **Admin** in the footer).
3. On first visit, you will see **Create Admin Account** — enter `varshanvs06@gmail.com` and choose a strong password (minimum 8 characters).
   - Alternatively, you can pre-set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `.env.local`.
4. After setup, `/admin` requires your login credentials and uses signed `HttpOnly` session cookies.

---

## Step 2A: Configure Gmail / SMTP (Option 1 — Recommended)
1. Enable **2-Step Verification** on your Google Account (`varshanvs06@gmail.com`).
2. Visit Google Account → **Security** → **App passwords**, create an App Password for **Mail**, and copy the 16-character password.
3. Either:
   - Log in to `/admin` → **Email Service** → select **Gmail / SMTP**, enter `varshanvs06@gmail.com` and your 16-character App Password, click **Save Email Settings**, and click **Send Test Email**.
   - **Or** add `SMTP_HOST=smtp.gmail.com`, `SMTP_PORT=465`, `SMTP_USER=varshanvs06@gmail.com`, and `SMTP_PASS=your_16_char_app_password` to `.env.local`.

---

## Step 2B: Configure EmailJS (Option 2)
1. Sign up or log in at [https://www.emailjs.com/](https://www.emailjs.com/).
2. Go to **Email Services** → **Add New Service** → **Gmail**, connect `varshanvs06@gmail.com`, and copy the **Service ID**.
3. Go to **Email Templates** → **Create New Template**, set **To Email** to `varshanvs06@gmail.com` (or `{{to_email}}`), set **Reply To** to `{{reply_to}}`, and use:
   - **Subject**: `[Portfolio Contact] {{subject}} — from {{from_name}}`
   - **Body**:
     ```text
     Hello {{to_name}},

     New message from your portfolio contact form:

     Full Name : {{from_name}}
     Email     : {{from_email}}
     Subject   : {{subject}}

     Message:
     {{message}}
     ```
4. Copy the **Template ID** and your **Public Key** (from **Account** → **General**).
5. Either:
   - Log in to `/admin` → **Email Service** → select **EmailJS**, enter your Service ID, Template ID, and Public Key, click **Save Email Settings**, and click **Send Test Email**.
   - **Or** copy `.env.example` to `.env.local` and set `VITE_EMAILJS_SERVICE_ID`, `VITE_EMAILJS_TEMPLATE_ID`, and `VITE_EMAILJS_PUBLIC_KEY`.
