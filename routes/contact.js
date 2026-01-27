import express from 'express';
import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
import contactModel from '../models/contactQueries.js';
dotenv.config();

const contactRouter = express.Router();

function esc(str = '') {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

contactRouter.post('/', async (req, res) => {
    const { name, email, message, subject, whatsapp, budget, subscribed } = req.body || {};
    if (!name || !email || !message || !subject || !whatsapp || !budget) {
        return res.status(400).json({ message: 'All fields are required!' });
    }

    let submissionId = null;

    try {
        // Check if email already exists, only save if it's new
        const emailExists = await contactModel.checkEmailExists(email);
        if (!emailExists) {
            const submission = await contactModel.saveSubmission({
                name,
                email,
                whatsapp,
                subject,
                budget,
                message,
                subscribed: subscribed || false,
                emailSent: false
            });
            submissionId = submission.id;
        }

        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS,
            },
        });

        const subj = `We received your message — ${esc(subject)}`;
        const text = `Hello ${name},\n\nThanks for reaching out to NinjaDevs.\n\nWe will contact you on WhatsApp (${whatsapp}) to schedule a meeting.\n\nSummary:\n• Subject: ${subject}\n• Budget: ${budget}\n• Message: ${message}\n\nTalk soon!`;

        const html = `<!DOCTYPE html>
        <html lang="en">
            <head>
                <meta charset="UTF-8" />
                <meta name="viewport" content="width=device-width, initial-scale=1.0" />
                <title>${esc(subj)}</title>
                <style>
                    body { margin:0; padding:0; background:#051f20; }
                    table { border-collapse:collapse; }
                    a { text-decoration:none; }
                </style>
            </head>
            <body style="background:#051f20; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, 'JetBrains Mono', 'Apple Color Emoji', 'Segoe UI Emoji', 'Segoe UI Symbol';">
                <table role="presentation" width="100%" bgcolor="#051f20">
                    <tr>
                        <td align="center" style="padding: 32px 12px;">
                            <table role="presentation" width="600" style="max-width:600px; width:100%; background:#0b2b26; border:1px solid #163832; border-radius:16px; overflow:hidden; box-shadow: 0 6px 24px rgba(0,0,0,0.35);">
                                <tr><td style="height:6px; background:#235347;"></td></tr>
                                <tr>
                                    <td style="padding: 28px 28px 0 28px;">
                                        <h1 style="margin:0; font-size:22px; line-height:1.3; color:#13f000;">Thanks, ${esc(name)}! We got your message.</h1>
                                        <p style="margin:10px 0 0 0; color:#daf1de; font-size:14px; line-height:1.6;">We will contact you on <strong style="color:#8eb69b;">WhatsApp ${esc(whatsapp)}</strong> to schedule a meeting.</p>
                                    </td>
                                </tr>
                                <tr>
                                    <td style="padding: 18px 28px;">
                                        <div style="background:#051f20; border:1px solid #163832; border-radius:12px; padding:14px 16px; color:#daf1de;">
                                            <p style="margin:0 0 8px 0; font-weight:600; color:#8eb69b;">Summary</p>
                                            <p style="margin:6px 0; font-size:13px;"><strong style="color:#8eb69b;">Subject:</strong> ${esc(subject)}</p>
                                            <p style="margin:6px 0; font-size:13px;"><strong style="color:#8eb69b;">Budget:</strong> ${esc(budget)}</p>
                                            <p style="margin:6px 0; font-size:13px;"><strong style="color:#8eb69b;">Message:</strong><br/> ${esc(message)}</p>
                                        </div>
                                    </td>
                                </tr>
                                <tr>
                                    <td style="padding: 0 28px 24px 28px; color:#8eb69b; font-size:12px;">
                                        <p style="margin:0;">If you have any updates, reply to this email or write to us on WhatsApp. We look forward to meeting you.</p>
                                        <p style="margin:8px 0 0 0;">— The NinjaDevs Team</p>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                </table>
            </body>
        </html>`;

        await transporter.sendMail({
            from: `NinjaDevs <${process.env.EMAIL_USER}>`,
            to: email,
            subject: subj,
            text,
            html,
        });

        // Mark email as sent in database
        if (submissionId) {
            await contactModel.markEmailSent(submissionId);
        }

        res.status(200).json({ message: "Message received! Confirmation email sent." });
    } catch (err) {
        console.error('Contact email error:', err);
        // Data is already saved even if email fails
        res.status(500).json({ message: err.message || 'Failed to send email' });
    }
});

// GET all submissions (admin only - you can add auth middleware later)
contactRouter.get('/submissions', async (req, res) => {
    try {
        const { limit = 100, offset = 0 } = req.query;
        const submissions = await contactModel.getAllSubmissions(parseInt(limit), parseInt(offset));
        const total = await contactModel.getSubmissionCount();
        res.status(200).json({ submissions, total });
    } catch (err) {
        console.error('Error fetching submissions:', err);
        res.status(500).json({ message: 'Failed to fetch submissions' });
    }
});

// GET subscribed contacts (for marketing)
contactRouter.get('/subscribed', async (req, res) => {
    try {
        const contacts = await contactModel.getSubscribedContacts();
        res.status(200).json({ contacts, count: contacts.length });
    } catch (err) {
        console.error('Error fetching subscribed contacts:', err);
        res.status(500).json({ message: 'Failed to fetch subscribed contacts' });
    }
});

// GET all unique emails (for marketing)
contactRouter.get('/emails', async (req, res) => {
    try {
        const contacts = await contactModel.getAllUniqueEmails();
        res.status(200).json({ contacts, count: contacts.length });
    } catch (err) {
        console.error('Error fetching emails:', err);
        res.status(500).json({ message: 'Failed to fetch emails' });
    }
});

// DELETE a submission
contactRouter.delete('/submissions/:id', async (req, res) => {
    try {
        const { id } = req.params;
        await contactModel.deleteSubmission(id);
        res.status(200).json({ message: 'Submission deleted successfully' });
    } catch (err) {
        console.error('Error deleting submission:', err);
        res.status(500).json({ message: 'Failed to delete submission' });
    }
});

export default contactRouter;