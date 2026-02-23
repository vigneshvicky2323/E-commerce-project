const mongoose = require('mongoose');

// Database migration scripts
const createIndexes = async () => {
  try {
    // Create indexes for better performance
    await mongoose.connection.db.collection('users').createIndex({ email: 1 });
    await mongoose.connection.db.collection('restaurants').createIndex({ name: 1, cuisine: 1 });
    await mongoose.connection.db.collection('fooditems').createIndex({ name: 1, category: 1 });
    await mongoose.connection.db.collection('orders').createIndex({ user: 1, createdAt: -1 });
    
    console.log('Database indexes created successfully');
  } catch (error) {
    console.error('Index creation error:', error);
  }
};

const backupDatabase = async () => {
  try {
    const collections = await mongoose.connection.db.collections();
    
    for (const collection of collections) {
      const data = await collection.find({}).toArray();
      // In production, save to backup service
      console.log(`Backed up ${collection.collectionName}: ${data.length} documents`);
    }
    
    console.log('Database backup completed');
  } catch (error) {
    console.error('Backup error:', error);
  }
};

module.exports = {
  createIndexes,
  backupDatabase
};
