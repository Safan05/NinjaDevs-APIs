import userQueries from "../models/userQueries.js"
import bcrypt from "bcrypt"
import signToken from "../utils/authToken.js"
import nodemailer from "nodemailer"
import dotenv from "dotenv"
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
    console.log("Verifying email");
    const { token } = req.params;
    console.log("Token received:", token);
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log("Decoded token:", decoded);
    const user = await userQueries.getUserByUuid(decoded.uuid);

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    if (user.role !== "none") {
      return res.status(400).json({ error: "Already verified or invalid state" });
    }

    await userQueries.updateRole(decoded.uuid, "user");
    res.json({ message: "Email verified successfully!" });
  } catch (err) {
    res.status(400).json({ error: "Invalid or expired token" });
  }
}


async function sendVerificationEmail(email, token) {
  const baseUrl = process.env.FRONTEND_URL || "http://localhost:5000";
  const url = `${baseUrl}/auth/verify/${token}`;
  
  await transporter.sendMail({
    from: `"My App" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: "Verify your email",
    html: `<h3>Welcome!</h3>
           <p>Please verify your email by clicking below:</p>
           <a href="${url}">Verify Email</a>`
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
  let verificationToken = jwt.sign({uuid: ID}, process.env.JWT_SECRET, {expiresIn: '1h'});
    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "Lax" : "None",
      path: "/",
      maxAge: 24 * 60 * 60 * 1000
    });
  res.status(201).json({message: "User registered successfully"});
  await sendVerificationEmail(email,verificationToken);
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
    console.log(process.env.NODE_ENV);
    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "Lax" : "None",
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
  res.clearCookie("token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/"
  });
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