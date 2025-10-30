import db from './db.js';
class serviceModel {
    constructor(db) {
        this.db = db; // Use the pool instance from `pg`
      }
      async createService(title, description, imageurl, price) {
        try {
          const query = "INSERT INTO services (title, description, imageurl, price) VALUES ($1, $2, $3, $4) RETURNING id";
          const result = await this.db.query(query, [title, description, imageurl, price]);
          const serviceId = result.rows[0]?.id;
          console.log("Service created successfully");
          return serviceId;
        } catch (error) {
          console.error("Error creating service:", error.message);
          throw error;
        }
      }
      async getAllServices() {
        try {
          const query = "SELECT * FROM services";
          const result = await this.db.query(query);
          return result.rows;
        } catch (error) {
          console.error("Error getting all services:", error.message);
          throw error;
        }
      }
      async deleteService(id) {
        try{
          const query = "DELETE FROM services WHERE id = $1";
          await this.db.query(query, [id]);
          console.log("Service deleted successfully");
        }
        catch(error){
          console.error("Error deleting service:", error.message);
          throw error;
        }
      }
      async updateService(id, { title, description, imageurl, price }) {
        try {
          const query = "UPDATE services SET title = $1, description = $2, imageurl = $3, price = $4 WHERE id = $5";
          await this.db.query(query, [title, description, imageurl , price, id]);
          console.log("Service updated successfully");
        } catch (error) {
          console.error("Error updating service:", error.message);
          throw error;
        }
      }
}
export default new serviceModel(db);