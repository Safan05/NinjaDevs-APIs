import userQueries from "../models/userQueries.js"
import bcrypt from "bcrypt"
import signToken from "../utils/authToken.js"
import nodemailer from "nodemailer"
import dotenv from "dotenv"
import jwt from "jsonwebtoken"
dotenv.config();
async function hashPassword(password) {
  let salt = await bcrypt.genSalt(10);
  let hash = await bcrypt.hash(password, salt);
  return hash;
}
const transporter = nodemailer.createTransport({
  service: "gmail",  // or use SMTP provider
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});
export async function verifyEmail(req, res) {
  try {
    const { token } = req.params;
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await userQueries.getUserByUuid(decoded._id);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    if (user.role !== "none") {
      return res.status(400).json({ error: "Already verified or invalid state" });
    }

    await userQueries.updateRole(decoded._id, "client");
    res.json({ message: "Email verified successfully!" });
  } catch (err) {
    res.status(400).json({ error: "Invalid or expired token" });
  }
}


async function sendVerificationEmail(email, token) {
  const baseUrl = process.env.BACKEND_URL || 'http://localhost:5000';
  const hasApi = /\/api\/?$/.test(baseUrl);
  const verifyUrl = hasApi
    ? `${baseUrl}/auth/verify/${token}`
    : `${baseUrl}/api/auth/verify/${token}`;

  const subject = 'Verify your NinjaDevs account';
  const text = `Welcome to NinjaDevs!\n\nPlease verify your email by visiting the link below:\n${verifyUrl}\n\nIf you did not request this, you can ignore this email.`;

  const html = `<!DOCTYPE html>
  <html lang="en">
    <head>
      <meta charset="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <title>${subject}</title>
      <style>
        /* Client-safe resets */
        body { margin:0; padding:0; background:#051f20; }
        img { border:0; outline:none; text-decoration:none; }
        table { border-collapse:collapse; }
        a { text-decoration:none; }
      </style>
    </head>
    <body style="background:#051f20; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, 'JetBrains Mono', 'Apple Color Emoji', 'Segoe UI Emoji', 'Segoe UI Symbol';">
      <!-- Preview text (hidden) -->
      <div style="display:none; max-height:0; overflow:hidden; opacity:0; visibility:hidden;">
        Confirm your email to finish setting up your NinjaDevs account.
      </div>

      <table role="presentation" width="100%" bgcolor="#051f20">
        <tr>
          <td align="center" style="padding: 32px 12px;">
            <table role="presentation" width="600" style="max-width:600px; width:100%; background:#0b2b26; border:1px solid #163832; border-radius:16px; overflow:hidden; box-shadow: 0 6px 24px rgba(0,0,0,0.35);">
              <!-- Header Bar -->
              <tr>
                <td style="height:6px; background:#235347;"></td>
              </tr>
              <!-- Header -->
              <tr>
                <td style="padding: 28px 28px 0 28px;">
                  <h1 style="margin:0; font-size:24px; line-height:1.3; color:#13f000; letter-spacing:0.4px;">Verify your email</h1>
                  <p style="margin:10px 0 0 0; color:#daf1de; font-size:14px; line-height:1.6;">Welcome to <strong style="color:#8eb69b;">NinjaDevs</strong>! Please confirm your email address to activate your account.</p>
                </td>
              </tr>

              <!-- CTA -->
              <tr>
                <td style="padding: 24px 28px;">
                  <table role="presentation" align="left">
                    <tr>
                      <td>
                        <a href="${verifyUrl}" target="_blank" style="display:inline-block; background:#235347; color:#daf1de; border:1px solid #163832; padding:12px 18px; border-radius:999px; font-weight:600; font-size:14px;">
                          Verify Email
                        </a>
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>

              <!-- Fallback Link -->
              <tr>
                <td style="padding: 0 28px 16px 28px;">
                  <p style="margin:0; color:#8eb69b; font-size:12px; line-height:1.6;">If the button doesn’t work, copy and paste this URL into your browser:</p>
                  <p style="margin:6px 0 0 0; word-break:break-all; font-size:12px;"><a href="${verifyUrl}" style="color:#13f000;">${verifyUrl}</a></p>
                </td>
              </tr>

              <!-- Footer -->
              <tr>
                <td style="padding: 18px 28px 28px 28px; border-top:1px solid #163832;">
                  <p style="margin:0; color:#8eb69b; font-size:12px; line-height:1.6;">If you did not request this, you can safely ignore this email.</p>
                  <p style="margin:8px 0 0 0; color:#8eb69b; font-size:12px;">— The NinjaDevs Team</p>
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
export const registerController = async (req, res) => {
  console.log("Registering!");
  const {name,email,password,birthdate} = req.body;
  if(!email || !name || ! password || !birthdate)
    return res.status(400).json({message: "missing required fields !"});
  if(await userQueries.checkEmailExists(email)){
    return res.status(403).json({message: "dublicate email !"});
  }
  let hashedPassword = await hashPassword(password);
  try{
  let ID= await userQueries.registerUser(email, hashedPassword, name, birthdate);
  let token = signToken(ID, "none", email);
    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "None",
      path: "/",
      maxAge: 24 * 60 * 60 * 1000
    });
  console.log("Sending verification email, token is:", token);
  await sendVerificationEmail(email, token);
  res.status(201).json({message: "User registered successfully"});
  }
  catch(error){
    res.status(500).json({message: error.message});
  }
  
}
export const loginController = async (req, res) => {
  console.log("Logging in");
  const { email, password } = req.body;
  if (!email || !password)
    return res.status(400).json({ message: "missing required fields !" });

  try {
    const user = await userQueries.getUserByEmail(email);
    if (!user) {
      return res.status(404).json({ message: "User not found !" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials !" });
    }
    if (user.role === "none") {
      return res.status(403).json({ message: "Please verify your email before logging in." });
    }
    const token = signToken(user.uuid, user.role, email);
    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "None",
      path: "/",
      maxAge: 24 * 60 * 60 * 1000
    });

    console.log("Login successful, token set in cookie");
    res.status(200).json({ message: "Login successful"});
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}
export const logoutController = (req, res) => {
  console.log("Logging out");
  console.log(req.cookies);
  res.setHeader("Cache-Control", "no-store");
  res.clearCookie("token", {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "None",
  path: "/",
});

  console.log(res);
  res.status(200).json({ message: "Logout successful" });
}
export const getMe = (req, res) => {
  const user = req.user;
  if (!user) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  res.status(200).json({ 
    uuid:user._id,
    email:user._email,
    role:user._role
   });
};

export const getAllUsers = async (req, res) => {
  try {
    const users = await userQueries.getAllUsers();
    res.status(200).json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
export const updateUserRole = async (req, res) => {
  const { id } = req.params;
  const { role } = req.body;

  if (!role) {
    return res.status(400).json({ message: "Role is required" });
  }

  try {
    await userQueries.updateRole(id, role);
    res.status(200).json({ message: "User role updated successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
export const deleteUser = async (req, res) => {
  const { id } = req.params;

  try {
    await userQueries.deleteUser(id);
    res.status(200).json({ message: "User deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};