import promoQueries from '../models/promoQueries.js';
import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
dotenv.config();

export const applyPromoCode = async (req, res) => {
  const { promoCode, email } = req.body;
  const userUuid = req.user?._id; // from authMiddleware

  if (!promoCode) {
    return res.status(400).json({ message: 'Promo code is required.' });
  }

  if (!email) {
    return res.status(400).json({ message: 'Email is required.' });
  }

  if (!userUuid) {
    return res.status(401).json({ message: 'Unauthorized: user not found.' });
  }

  try {
    // 1. Get promo code
    const promo = await promoQueries.getPromoByCode(promoCode);
    if (!promo) {
      return res.status(404).json({ message: 'Invalid promo code.' });
    }

    // 2. Validate promo
    const validation = promoQueries.validatePromo(promo);
    if (!validation.valid) {
      return res.status(400).json({ message: validation.error });
    }

    // 3. Check if user already used this promo
    const alreadyUsed = await promoQueries.hasUserUsedPromo(userUuid, promo.id);
    if (alreadyUsed) {
      return res.status(400).json({ message: 'You have already used this promo code.' });
    }

    // 4. Link promo to user
    await promoQueries.linkPromoToUser(userUuid, promo.id);

    // 5. Increment usage count
    await promoQueries.incrementPromoUsage(promo.id);

    // 6. Send confirmation email to the provided email address
    await sendPromoConfirmationEmail(email, promo.code, promo.discount_percentage);

    res.status(200).json({
      message: 'Promo code applied successfully! Check your email.',
      discount: promo.discount_percentage
    });
  } catch (err) {
    console.error('Promo code error:', err);
    res.status(500).json({ message: err.message || 'Failed to apply promo code.' });
  }
};

export const createPromoCode = async (req, res) => {
  const { code, discountPercentage, validFrom, validTo, usageLimit } = req.body;
    if (!code || !discountPercentage || !validFrom || !validTo || !usageLimit) {
        return res.status(400).json({ message: 'Missing required fields!' });
    }
    try {
        const newPromoId = await promoQueries.addPromoCode(code, discountPercentage, validFrom, validTo, usageLimit);
        res.status(201).json({ message: 'Promo code created successfully!', promoId: newPromoId });
    } catch (error) {
        res.status(500).json({ message: error.message || 'Failed to create promo code.' });
    }
};

export const getAllPromoCodes = async (req, res) => {
  try {
    const promoCodes = await promoQueries.getAllPromoCodes();
    res.status(200).json({ promoCodes });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to retrieve promo codes.' });
  }
};

export const getPromoCodeById = async (req, res) => {
  const { id } = req.params;
  try {
    const promo = await promoQueries.getPromoById(id);
    if (!promo) {
      return res.status(404).json({ message: 'Promo code not found.' });
    }
    res.status(200).json({ promo });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to retrieve promo code.' });
  }
};

export const updatePromoCode = async (req, res) => {
  const { id } = req.params;
  const { code, discountPercentage, validFrom, validTo, usageLimit } = req.body;

  if (!code || !discountPercentage || !validFrom || !validTo || !usageLimit) {
    return res.status(400).json({ message: 'Missing required fields!' });
  }

  try {
    const updated = await promoQueries.updatePromoCode(id, code, discountPercentage, validFrom, validTo, usageLimit);
    if (!updated) {
      return res.status(404).json({ message: 'Promo code not found.' });
    }
    res.status(200).json({ message: 'Promo code updated successfully!' });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to update promo code.' });
  }
};

export const deletePromoCode = async (req, res) => {
  const { id } = req.params;
  try {
    const deleted = await promoQueries.deletePromoCode(id);
    if (!deleted) {
      return res.status(404).json({ message: 'Promo code not found.' });
    }
    res.status(200).json({ message: 'Promo code deleted successfully!' });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to delete promo code.' });
  }
};

async function sendPromoConfirmationEmail(email, code, discount) {
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  const subject = `Your ${discount}% discount is ready!`;
  const text = `Congratulations!\n\nYou've successfully applied the promo code "${code}" and unlocked a ${discount}% discount on your next order.\n\nUse this discount when placing your order with NinjaDevs by sending a screenshot of this email.\n\n— The NinjaDevs Team`;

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
                  <h1 style="margin:0; font-size:24px; line-height:1.3; color:#13f000;">🎉 Your ${esc(discount)}% discount is ready!</h1>
                  <p style="margin:10px 0 0 0; color:#daf1de; font-size:14px; line-height:1.6;">Congratulations! You've successfully applied the promo code <strong style="color:#8eb69b;">${esc(code)}</strong>.</p>
                </td>
              </tr>
              <tr>
                <td style="padding: 18px 28px;">
                  <div style="background:#051f20; border:1px solid #163832; border-radius:12px; padding:20px; text-align:center;">
                    <p style="margin:0 0 8px 0; font-weight:600; color:#8eb69b; font-size:13px;">YOUR DISCOUNT</p>
                    <p style="margin:0; font-size:48px; font-weight:bold; color:#13f000;">${esc(discount)}%</p>
                    <p style="margin:8px 0 0 0; color:#daf1de; font-size:13px;">OFF your next order</p>
                  </div>
                </td>
              </tr>
              <tr>
                <td style="padding: 0 28px 24px 28px; color:#8eb69b; font-size:12px; line-height:1.6;">
                  <p style="margin:0;">This discount will be automatically applied when you place your next order with us just confirm by sending a screenshot on the first meeting. If you have any questions, feel free to reply to this email.</p>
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
    subject: subject,
    text,
    html,
  });
}
