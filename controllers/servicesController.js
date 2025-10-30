import serviceQueries from '../models/serviceQueries.js';
import nodemailer from 'nodemailer';
export const getServices = async (req, res) => {
  try {
    console.log("Fetching all services");
    const services = await serviceQueries.getAllServices();
    res.status(200).json(services);
  }
    catch(error){
    res.status(500).json({message: error.message});
    }
}
export const createService = async (req, res) => {
    const { title, description, imageurl, price } = req.body;
    if (!title || !description || !imageurl || !price)
        return res.status(400).json({ message: "missing required fields !" });
    
    try {
        const newService = await serviceQueries.createService( title, description, imageurl, price );
        res.status(201).json(newService);
    }
    catch(error){
        res.status(500).json({message: error.message});
    }
}
export const deleteService = async (req, res) => {
    const { id } = req.params;
    try {
        await serviceQueries.deleteService(id);
        res.status(204).send();
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
}
export const updateService = async (req, res) => {
    const { id } = req.params;
    const { title, description, imageurl, price } = req.body;

    if (!title || !description || !imageurl || !price) {
        return res.status(400).json({ message: "Missing required fields!" });
    }

    try {
        await serviceQueries.updateService(id, { title, description, imageurl, price });
        res.status(200).json({ message: "Service updated successfully!" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
}

    export const orderService = async (req, res) => {
        const { serviceId, serviceTitle, description, price, phone } = req.body;
        const userEmail = req.user?._email;
        if (!serviceId || !serviceTitle || !description || !price || !phone) {
            return res.status(400).json({ message: 'Missing required fields!' });
        }
        if (!userEmail) {
            return res.status(401).json({ message: 'Unauthorized: user email not found.' });
        }

        try {
            const transporter = nodemailer.createTransport({
                service: 'gmail',
                auth: {
                    user: process.env.EMAIL_USER,
                    pass: process.env.EMAIL_PASS,
                },
            });

                        const subject = `We received your order — ${serviceTitle}`;
                        const text = `Hello,\n\nThanks for your order request with NinjaDevs.\n\nOrder details:\n• Service ID: ${serviceId}\n• Service Title: ${serviceTitle}\n• Description: ${description}\n• Price: ${price}\n• Phone: ${phone}\n\nWe will contact you shortly to confirm next steps.`;

                        const esc = (v = '') => String(v)
                            .replace(/&/g, '&amp;')
                            .replace(/</g, '&lt;')
                            .replace(/>/g, '&gt;')
                            .replace(/"/g, '&quot;')
                            .replace(/'/g, '&#39;');

                        const html = `<!DOCTYPE html>
                        <html lang="en">
                            <head>
                                <meta charset="UTF-8" />
                                <meta name="viewport" content="width=device-width, initial-scale=1.0" />
                                <title>${esc(subject)}</title>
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
                                                        <h1 style="margin:0; font-size:22px; line-height:1.3; color:#13f000;">Thanks! We received your order.</h1>
                                                        <p style="margin:10px 0 0 0; color:#daf1de; font-size:14px; line-height:1.6;">We’ll review your request for <strong style="color:#8eb69b;">${esc(serviceTitle)}</strong> and contact you shortly to confirm next steps.</p>
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <td style="padding: 18px 28px;">
                                                        <div style="background:#051f20; border:1px solid #163832; border-radius:12px; padding:14px 16px; color:#daf1de;">
                                                            <p style="margin:0 0 8px 0; font-weight:600; color:#8eb69b;">Order summary</p>
                                                            <p style="margin:6px 0; font-size:13px;"><strong style="color:#8eb69b;">Service ID:</strong> ${esc(serviceId)}</p>
                                                            <p style="margin:6px 0; font-size:13px;"><strong style="color:#8eb69b;">Title:</strong> ${esc(serviceTitle)}</p>
                                                            <p style="margin:6px 0; font-size:13px;"><strong style="color:#8eb69b;">Description:</strong> ${esc(description)}</p>
                                                            <p style="margin:6px 0; font-size:13px;"><strong style="color:#8eb69b;">Price:</strong> ${esc(price)}</p>
                                                            <p style="margin:6px 0; font-size:13px;"><strong style="color:#8eb69b;">Phone:</strong> ${esc(phone)}</p>
                                                        </div>
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <td style="padding: 0 28px 24px 28px; color:#8eb69b; font-size:12px;">
                                                        <p style="margin:0;">If anything needs an update, just reply to this email. We’re here to help.</p>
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
                        from: process.env.EMAIL_USER,
                        sender: process.env.EMAIL_USER,
                        to: userEmail,
                        replyTo: process.env.EMAIL_USER,
                        subject,
                        text,
                        html,
                        envelope: {
                            from: process.env.EMAIL_USER,
                            to: userEmail,
                        },
                    });

                    res.status(200).json({ message: 'Order confirmation email sent to customer.' });
        } catch (error) {
            res.status(500).json({ message: error.message });
        }
    }