import mongoose from 'mongoose';
import { dbFallback } from '../utils/dbFallback.js';
let useFallback = false;
export async function connectDB() {
    const mongoURI = process.env.MONGODB_URI;
    if (!mongoURI) {
        console.warn('\x1b[33m%s\x1b[0m', '⚠️  No MONGODB_URI found in environment variables. Falling back to local JSON database.');
        useFallback = true;
        return;
    }
    try {
        // Attempt mongoose connection with a fast timeout (3 seconds)
        mongoose.set('strictQuery', true);
        await mongoose.connect(mongoURI, {
            serverSelectionTimeoutMS: 3000
        });
        console.log('\x1b[32m%s\x1b[0m', '✅ Successfully connected to MongoDB database!');
        useFallback = false;
    }
    catch (error) {
        console.warn('\x1b[33m%s\x1b[0m', `⚠️  Failed to connect to MongoDB (${error.message}). Falling back to local JSON database.`);
        useFallback = true;
    }
}
export function isDbFallback() {
    return useFallback;
}
// Unified wrapper to query either Mongo or local JSON files
export const db = {
    async find(model, collectionName, query = {}, options = {}) {
        if (useFallback) {
            let items = await dbFallback.find(collectionName, query);
            if (options.sort) {
                // Simple sort helper
                const sortKeys = Object.keys(options.sort);
                if (sortKeys.length > 0) {
                    const sortKey = sortKeys[0];
                    const sortOrder = options.sort[sortKey] === -1 ? -1 : 1;
                    items = [...items].sort((a, b) => {
                        if (a[sortKey] < b[sortKey])
                            return -1 * sortOrder;
                        if (a[sortKey] > b[sortKey])
                            return 1 * sortOrder;
                        return 0;
                    });
                }
            }
            return items;
        }
        let queryBuilder = model.find(query);
        if (options.sort)
            queryBuilder = queryBuilder.sort(options.sort);
        if (options.limit)
            queryBuilder = queryBuilder.limit(options.limit);
        return await queryBuilder.exec();
    },
    async findOne(model, collectionName, query = {}) {
        if (useFallback) {
            return await dbFallback.findOne(collectionName, query);
        }
        return await model.findOne(query).exec();
    },
    async findById(model, collectionName, id) {
        if (useFallback) {
            return await dbFallback.findOne(collectionName, { _id: id });
        }
        return await model.findById(id).exec();
    },
    async create(model, collectionName, docData) {
        if (useFallback) {
            return await dbFallback.insertOne(collectionName, docData);
        }
        const newDoc = new model(docData);
        return await newDoc.save();
    },
    async findOneAndUpdate(model, collectionName, query, updateData) {
        if (useFallback) {
            // Extract $set or direct values for fallback update
            const changes = updateData.$set ? { ...updateData, ...updateData.$set } : updateData;
            delete changes.$set; // clean up Mongoose operators
            return await dbFallback.updateOne(collectionName, query, changes);
        }
        return await model.findOneAndUpdate(query, updateData, { new: true }).exec();
    },
    async deleteOne(model, collectionName, query) {
        if (useFallback) {
            return await dbFallback.deleteOne(collectionName, query);
        }
        const result = await model.deleteOne(query).exec();
        return result.deletedCount > 0;
    },
    async count(model, collectionName, query = {}) {
        if (useFallback) {
            return await dbFallback.countDocuments(collectionName, query);
        }
        return await model.countDocuments(query).exec();
    }
};
