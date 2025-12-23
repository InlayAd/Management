require('dotenv').config();
const mongoose = require('mongoose');

const cleanUp = async () => {
    try {
        console.log("Connecting to MongoDB to clean up 'test' database...");
        // Connect specifically to the 'test' db to drop it
        const conn = await mongoose.connect(process.env.MONGODB_URI, { dbName: 'test' });

        console.log("Dropping 'test' database...");
        await conn.connection.db.dropDatabase();

        console.log("Successfully dropped 'test' database.");
        console.log("The new database 'inlay_collection' will be created automatically when you add new data.");

        process.exit(0);
    } catch (err) {
        console.error("Error cleaning up:", err);
        process.exit(1);
    }
};

cleanUp();
