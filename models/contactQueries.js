import db from "./db.js";

class ContactModel {
  constructor(db) {
    this.db = db;
  }

  // Save a new contact submission
  async saveSubmission({ name, email, whatsapp, subject, budget, message, subscribed = false, emailSent = false }) {
    try {
      const query = `
        INSERT INTO contact_submissions (name, email, whatsapp, subject, budget, message, subscribed, email_sent)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        RETURNING id, created_at
      `;
      const result = await this.db.query(query, [name, email, whatsapp, subject, budget, message, subscribed, emailSent]);
      console.log("Contact submission saved successfully");
      return result.rows[0];
    } catch (error) {
      console.error("Error saving contact submission:", error.message);
      throw error;
    }
  }

  // Get all contact submissions (for admin)
  async getAllSubmissions(limit = 100, offset = 0) {
    try {
      const query = `
        SELECT * FROM contact_submissions 
        ORDER BY created_at DESC 
        LIMIT $1 OFFSET $2
      `;
      const result = await this.db.query(query, [limit, offset]);
      return result.rows;
    } catch (error) {
      console.error("Error fetching contact submissions:", error.message);
      throw error;
    }
  }

  // Get subscribed contacts only (for marketing emails)
  async getSubscribedContacts() {
    try {
      const query = `
        SELECT DISTINCT ON (email) id, name, email, whatsapp, created_at 
        FROM contact_submissions 
        WHERE subscribed = true
        ORDER BY email, created_at DESC
      `;
      const result = await this.db.query(query);
      return result.rows;
    } catch (error) {
      console.error("Error fetching subscribed contacts:", error.message);
      throw error;
    }
  }

  // Get all unique emails (for marketing)
  async getAllUniqueEmails() {
    try {
      const query = `
        SELECT DISTINCT ON (email) id, name, email, whatsapp, subscribed, created_at 
        FROM contact_submissions 
        ORDER BY email, created_at DESC
      `;
      const result = await this.db.query(query);
      return result.rows;
    } catch (error) {
      console.error("Error fetching unique emails:", error.message);
      throw error;
    }
  }

  // Check if email already submitted
  async checkEmailExists(email) {
    try {
      const query = "SELECT 1 FROM contact_submissions WHERE email = $1";
      const result = await this.db.query(query, [email]);
      return result.rows.length > 0;
    } catch (error) {
      console.error("Error checking email existence:", error.message);
      throw error;
    }
  }

  // Update email_sent status
  async markEmailSent(id) {
    try {
      const query = "UPDATE contact_submissions SET email_sent = true WHERE id = $1";
      await this.db.query(query, [id]);
      console.log("Email sent status updated");
    } catch (error) {
      console.error("Error updating email sent status:", error.message);
      throw error;
    }
  }

  // Delete a submission
  async deleteSubmission(id) {
    try {
      const query = "DELETE FROM contact_submissions WHERE id = $1";
      await this.db.query(query, [id]);
      console.log("Contact submission deleted");
    } catch (error) {
      console.error("Error deleting contact submission:", error.message);
      throw error;
    }
  }

  // Get submission count
  async getSubmissionCount() {
    try {
      const query = "SELECT COUNT(*) as total FROM contact_submissions";
      const result = await this.db.query(query);
      return parseInt(result.rows[0].total);
    } catch (error) {
      console.error("Error getting submission count:", error.message);
      throw error;
    }
  }
}

const contactModel = new ContactModel(db);
export default contactModel;
