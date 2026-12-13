import { MongoClient } from 'mongodb';
import { ENV } from '../config/env.js';

let mongoClient = null;

export async function getOptionalMongoDB() {
  if (!ENV.MONGODB_URI) return null;
  if (!mongoClient) {
    mongoClient = new MongoClient(ENV.MONGODB_URI);
    await mongoClient.connect();
  }
  return mongoClient.db(ENV.DB_NAME);
}
