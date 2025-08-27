import authRouter from './auth.js';

const injectRoutes = (app) => {
  /**
   * @swagger
   * tags:
   *   name: Auth
   *   description: Authentication routes
   */
    app.use('/auth', authRouter);
}
export default injectRoutes;
