const mongoose = require('mongoose');

beforeAll(async () => {
  // Use in-memory database for tests if MONGODB_URI not set
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/playnxt_test';
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(uri);
  }
});

afterAll(async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.dropDatabase();
    await mongoose.connection.close();
  }
});

afterEach(async () => {
  const collections = mongoose.connection.collections;
  for (const key in collections) {
    await collections[key].deleteMany({});
  }
});
