import db from "./db.js"
class userModel {
    constructor(db) {
        this.db = db; // Use the pool instance from `pg`
      }
          // check email existance
    async checkEmailExists(email){
        try {
          const query = "SELECT 1 FROM users WHERE email = $1";    
          const result = await this.db.query(query, [email]);
      
          if (result.rows.length > 0) {
            console.log("Email exists in the database.");
            return true;
          } else {
            console.log("Email does not exist in the database.");
            return false;
          }
        } catch (error) {
          console.error("Error checking email existence:", error.message);
          throw error; 
        }
      };
    async registerUser(email, password,name,birthdate) {
        try {
          const query = "INSERT INTO users (email, password, name, birthdate) VALUES ($1, $2, $3, $4) RETURNING uuid";
          const result = await this.db.query(query, [email, password, name, birthdate]);
          const userUuid = result.rows[0]?.uuid;
          console.log("User registered successfully");
          return userUuid;
        } catch (error) {
          console.error("Error registering user:", error.message);
          throw error;
        }
      }
    async getUserByEmail(email) {
      try {
        const query = "SELECT * FROM users WHERE email = $1";
        const result = await this.db.query(query, [email]);
        return result.rows[0];
      } catch (error) {
        console.error("Error getting user by email:", error.message);
        throw error;
      }
    }
}
export default new userModel(db);