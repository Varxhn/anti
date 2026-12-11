/**
 * EmailJS Configuration
 * ---------------------------------------------------------------------------
 * Replace the placeholder values below with your actual EmailJS credentials
 * from https://dashboard.emailjs.com/
 *
 * Setup Steps:
 * 1. Create a free account at https://www.emailjs.com/
 * 2. Add an Email Service (e.g., Gmail) and copy its Service ID.
 * 3. Create an Email Template using variables:
 *      {{from_name}}, {{from_email}}, {{subject}}, {{message}}, {{to_email}}
 *    and set the recipient address in your template to: varshanvs06@gmail.com
 * 4. Copy your Public Key from Account -> General -> Public Key.
 * 5. Paste the three values below and save this file.
 */

window.EMAILJS_CONFIG = Object.freeze({
  PUBLIC_KEY: "YOUR_EMAILJS_PUBLIC_KEY",
  SERVICE_ID: "YOUR_EMAILJS_SERVICE_ID",
  TEMPLATE_ID: "YOUR_EMAILJS_TEMPLATE_ID",
  RECIPIENT_EMAIL: "varshanvs06@gmail.com"
});
