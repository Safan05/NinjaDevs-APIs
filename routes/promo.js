import express from 'express';
import authMiddleware from '../middlewares/authMiddleware.js';
import adminAuthorize from '../middlewares/adminAuthorizre.js';
import { 
  applyPromoCode, 
  createPromoCode, 
  getAllPromoCodes, 
  getPromoCodeById, 
  updatePromoCode, 
  deletePromoCode 
} from '../controllers/promoController.js';

const promoRouter = express.Router();

/**
 * @swagger
 * /api/promo/apply:
 *   post:
 *     summary: Apply a promo code to the authenticated user
 *     tags: [Promo]
 *     security:
 *       - cookieAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               promoCode:
 *                 type: string
 *                 description: The promo code to apply
 *     responses:
 *       200:
 *         description: Promo code applied successfully
 *       400:
 *         description: Invalid or expired promo code
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Promo code not found
 *       500:
 *         description: Server error
 */
promoRouter.post('/apply', authMiddleware, applyPromoCode);

/**
 * @swagger
 * /api/promo/admin:
 *   post:
 *     summary: Create a new promo code (Admin only)
 *     tags: [Promo Admin]
 *     security:
 *       - cookieAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - code
 *               - discountPercentage
 *               - validFrom
 *               - validTo
 *               - usageLimit
 *             properties:
 *               code:
 *                 type: string
 *               discountPercentage:
 *                 type: number
 *               validFrom:
 *                 type: string
 *                 format: date
 *               validTo:
 *                 type: string
 *                 format: date
 *               usageLimit:
 *                 type: integer
 *     responses:
 *       201:
 *         description: Promo code created successfully
 *       400:
 *         description: Missing required fields
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden (not admin)
 *       500:
 *         description: Server error
 *   get:
 *     summary: Get all promo codes (Admin only)
 *     tags: [Promo Admin]
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: List of all promo codes
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden (not admin)
 *       500:
 *         description: Server error
 */
promoRouter.post('/admin', authMiddleware, adminAuthorize, createPromoCode);
promoRouter.get('/admin', authMiddleware, adminAuthorize, getAllPromoCodes);

/**
 * @swagger
 * /api/promo/admin/{id}:
 *   get:
 *     summary: Get a promo code by ID (Admin only)
 *     tags: [Promo Admin]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Promo code details
 *       404:
 *         description: Promo code not found
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden (not admin)
 *       500:
 *         description: Server error
 *   put:
 *     summary: Update a promo code (Admin only)
 *     tags: [Promo Admin]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - code
 *               - discountPercentage
 *               - validFrom
 *               - validTo
 *               - usageLimit
 *             properties:
 *               code:
 *                 type: string
 *               discountPercentage:
 *                 type: number
 *               validFrom:
 *                 type: string
 *                 format: date
 *               validTo:
 *                 type: string
 *                 format: date
 *               usageLimit:
 *                 type: integer
 *     responses:
 *       200:
 *         description: Promo code updated successfully
 *       400:
 *         description: Missing required fields
 *       404:
 *         description: Promo code not found
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden (not admin)
 *       500:
 *         description: Server error
 *   delete:
 *     summary: Delete a promo code (Admin only)
 *     tags: [Promo Admin]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Promo code deleted successfully
 *       404:
 *         description: Promo code not found
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden (not admin)
 *       500:
 *         description: Server error
 */
promoRouter.get('/admin/:id', authMiddleware, adminAuthorize, getPromoCodeById);
promoRouter.put('/admin/:id', authMiddleware, adminAuthorize, updatePromoCode);
promoRouter.delete('/admin/:id', authMiddleware, adminAuthorize, deletePromoCode);

export default promoRouter;

