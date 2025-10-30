/** 
* @swagger
 * tags:
 *   - name: register
 *     description: User registration endpoint
 */
import express from 'express';
const authRouter = express.Router();
import { registerController, loginController, logoutController, verifyEmail,getMe } from '../controllers/authController.js';
import authMiddleware from '../middlewares/authMiddleware.js';
/**
 * @route POST /register
 * @name Register User
 * @description Register a new user
 * @required name, email, password, birthdate (in body)
 */
authRouter.post('/register', registerController);
// localhost:5000/api/auth/register 
/**
 * @route POST /login
 * @name Login User
 * @description Login with email and password
 * @required email, password (in body)
 */
authRouter.post('/login', loginController);

/**
 * @route POST /logout
 * @name Logout User
 * @description Logout the current user
 * @required (none)
 */
authRouter.get('/logout', logoutController);

/**
 * @route GET /verify/:token
 * @name Verify Email
 * @description Verify user email with token
 * @required token (in URL path)
 */
authRouter.get('/verify/:token', verifyEmail);
/**
 * @route GET /me
 * @name Get Current User
 * @description Get details of the currently authenticated user
 * @requires token (in cookies)
 */
authRouter.get('/me', authMiddleware, getMe);
export default authRouter;