import app from "./app";
import config from "./config";
import { pool } from "./config/db";
import { initDB } from "./config/initDB";

// const startServer = async () => {
//   try {
//     const time = await pool.query(`SELECT NOW()`);
//     console.log("Database Connected  Successfully on:", time.rows);

//     initDB();

//     app.listen(config.port, () => {
//       console.log(`Example app listening on port ${config.port}`);
//     });
//   } catch (error) {
//     console.log("connection error:", error);
//   }
// };

// startServer();



export default app