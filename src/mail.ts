import * as emailjs from "@emailjs/browser";

// EmailJS browser keys: public by design, the same ones the 2023 site used.
const PUBLIC_KEY = "jOdtogFBAAzKkhV3O";
const SERVICE_ID = "portfolio_contact_1";
const TEMPLATE_ID = "portfolio_message";

/** Reaches Franco's inbox. Rejects when it could not be sent. */
export const sendMail = (fields: { name: string; email: string; message: string }) =>
  emailjs.send(SERVICE_ID, TEMPLATE_ID, fields, PUBLIC_KEY);

export const isEmail = (value: string) => /^\S+@\S+\.\S+$/.test(value.trim());
