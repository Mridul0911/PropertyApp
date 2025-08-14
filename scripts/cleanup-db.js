const mongoose = require('mongoose');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

const cleanupDatabase = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log('Connected to MongoDB');

    // Get the database
    const db = mongoose.connection.db;

    // Drop the users collection to remove old indexes and data
    try {
      await db.collection('users').drop();
      console.log('Dropped users collection');
    } catch (error) {
      console.log('Users collection does not exist or already dropped');
    }

    // Also clean up other collections if they exist
    const collections = ['properties', 'projects', 'customers', 'deals'];
    
    for (const collectionName of collections) {
      try {
        await db.collection(collectionName).drop();
        console.log(`Dropped ${collectionName} collection`);
      } catch (error) {
        console.log(`${collectionName} collection does not exist or already dropped`);
      }
    }

    console.log('Database cleanup completed successfully!');
    console.log('You can now restart your server and try creating users again.');
    
  } catch (error) {
    console.error('Database cleanup error:', error);
  } finally {
    await mongoose.connection.close();
    console.log('Database connection closed');
    process.exit(0);
  }
};

cleanupDatabase();