import pool from './db.js';

const promoQueries = {
  // Get promo code by code string
  async getPromoByCode(code) {
    const result = await pool.query(
      'SELECT * FROM PromoCodes WHERE code = $1',
      [code]
    );
    return result.rows[0];
  },

  // Check if user already used this promo code
  async hasUserUsedPromo(userUuid, promoId) {
    const result = await pool.query(
      'SELECT * FROM user_promo_codes WHERE user_uuid = $1 AND promo_code_id = $2',
      [userUuid, promoId]
    );
    return result.rows.length > 0;
  },

  // Link promo code to user
  async linkPromoToUser(userUuid, promoId) {
    await pool.query(
      'INSERT INTO user_promo_codes (user_uuid, promo_code_id) VALUES ($1, $2)',
      [userUuid, promoId]
    );
  },

  // Increment times_used for promo code
  async incrementPromoUsage(promoId) {
    await pool.query(
      'UPDATE PromoCodes SET times_used = times_used + 1 WHERE id = $1',
      [promoId]
    );
  },

  // Validate promo code (date, usage limit)
  validatePromo(promo) {
    const now = new Date();
    const validFrom = new Date(promo.valid_from);
    const validTo = new Date(promo.valid_to);

    if (now < validFrom) {
      return { valid: false, error: 'Promo code is not yet active.' };
    }
    if (now > validTo) {
      return { valid: false, error: 'Promo code has expired.' };
    }
    if (promo.times_used >= promo.usage_limit) {
      return { valid: false, error: 'Promo code usage limit reached.' };
    }
    return { valid: true };
  },

  async addPromoCode (code, discountPercentage, validFrom, validTo, usageLimit) { 
    try {
      const query = `
        INSERT INTO PromoCodes (code, discount_percentage, valid_from, valid_to, usage_limit, times_used)
        VALUES ($1, $2, $3, $4, $5, 0)
        RETURNING id`;

      const result = await pool.query(query, [code, discountPercentage, validFrom, validTo, usageLimit]);
      return result.rows[0].id;
    } catch (error) {
      console.error('Error adding promo code:', error);
      throw error;
    }
  },

  // Get all promo codes
  async getAllPromoCodes() {
    const result = await pool.query(
      'SELECT * FROM PromoCodes ORDER BY id DESC'
    );
    return result.rows;
  },

  // Get promo code by ID
  async getPromoById(id) {
    const result = await pool.query(
      'SELECT * FROM PromoCodes WHERE id = $1',
      [id]
    );
    return result.rows[0];
  },

  // Update promo code
  async updatePromoCode(id, code, discountPercentage, validFrom, validTo, usageLimit) {
    await pool.query(
      `UPDATE PromoCodes 
       SET code = $1, discount_percentage = $2, valid_from = $3, valid_to = $4, usage_limit = $5
       WHERE id = $6`,
      [code, discountPercentage, validFrom, validTo, usageLimit, id]
    );
  },

  // Delete promo code
  async deletePromoCode(id) {
    await pool.query(
      'DELETE FROM PromoCodes WHERE id = $1',
      [id]
    );
  }
};

export default promoQueries;
