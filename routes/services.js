/**
 * @file services.js
 * @description This file defines the routes for services-related operations.
 * Currently, it does not implement any specific routes.
 * @module routes/services
 * @requires express
 */
/**
 * @swagger
 * tags:
 *   name: Services
 *  description: Service management and retrieval
 */
import express from 'express';
import authMiddleware from '../middlewares/authMiddleware.js';
import adminAuthorize from '../middlewares/adminAuthorizre.js';
import { getServices, createService, deleteService,updateService, orderService } from '../controllers/servicesController.js';
const servicesRouter = express.Router();
/**
 * @swagger
 * /api/services:
 *   get:
 *     summary: Get all services
 *     tags: [Services]
 *     responses:
 *       200:
 *         description: A list of services
 *       500:
 *         description: Server error
 */
servicesRouter.get('/',getServices);
/**
 * @swagger
 * /api/services:
 *   post:
 *     summary: Create a new service
 *     tags: [Services]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               price:
 *                 type: number
 *               imageurl:
 *                 type: string
 *     responses:
 *       201:
 *         description: Service created successfully
 *       400:
 *         description: Invalid request
 *       500:
 *         description: Server error
 */
servicesRouter.post('/',authMiddleware,adminAuthorize, createService);
/**
 * @swagger
 * /api/services/{id}:
 *   delete:
 *     summary: Delete a service
 *     tags: [Services]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: The ID of the service to delete
 *         schema:
 *           type: string
 *     responses:
 *       204:
 *         description: Service deleted successfully
 *       404:
 *         description: Service not found
 *       500:
 *         description: Server error
 */
servicesRouter.delete('/:id',authMiddleware,adminAuthorize, deleteService);
/**
 * @swagger
 * /api/services/{id}:
 *   put:
 *     summary: Update a service
 *     tags: [Services]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: The ID of the service to update
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               price:
 *                 type: number
 *               imageurl:
 *                 type: string
 *     responses:
 *       200:
 *         description: Service updated successfully
 *       400:
 *         description: Invalid request
 *       404:
 *         description: Service not found
 *       500:
 *         description: Server error
 */
servicesRouter.put('/:id',authMiddleware,adminAuthorize, updateService);
/**
 * @swagger
 * /api/services/order:
 *   post:
 *     summary: Send a service order email
 *     tags: [Services]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               serviceId: { type: string }
 *               serviceTitle: { type: string }
 *               description: { type: string }
 *               price: { type: number }
 *               phone: { type: string }
 *               userEmail: { type: string }
 *     responses:
 *       200: { description: Email sent }
 *       400: { description: Missing fields }
 *       500: { description: Server error }
 */
servicesRouter.post('/order', authMiddleware, orderService);
export default servicesRouter;