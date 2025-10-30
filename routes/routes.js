import authRouter from './auth.js';
import servicesRouter from './services.js';
import adminRouter from './admin.js';
import contactRouter from './contact.js';
import promoRouter from './promo.js';
const injectRoutes = (app) => {
  /**
   * @swagger
   * tags:
   *   name: Auth
   *   description: Authentication routes
   */
    app.use('/api/auth', authRouter);
    /**
     * @swagger
     * tags:
     *  name: Services
     * description: Service management and retrieval
     */
    app.use('/api/services', servicesRouter);
    app.use('/api/admin', adminRouter);
    app.use('/api/contact', contactRouter);
    app.use('/api/promo', promoRouter);
}
export default injectRoutes;
