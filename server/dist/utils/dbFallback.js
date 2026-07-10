import fs from 'fs';
import path from 'path';
const DATA_DIR = path.join(process.cwd(), 'server', 'data');
// Ensure database directory exists
if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
}
function getFilePath(collection) {
    return path.join(DATA_DIR, `${collection}.json`);
}
function readCollection(collection) {
    const filePath = getFilePath(collection);
    if (!fs.existsSync(filePath)) {
        return [];
    }
    try {
        const content = fs.readFileSync(filePath, 'utf-8');
        return JSON.parse(content);
    }
    catch (error) {
        console.error(`Error reading collection ${collection}:`, error);
        return [];
    }
}
function writeCollection(collection, data) {
    const filePath = getFilePath(collection);
    try {
        fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
    }
    catch (error) {
        console.error(`Error writing collection ${collection}:`, error);
    }
}
export const dbFallback = {
    isFallback: true,
    async find(collection, query = {}) {
        const items = readCollection(collection);
        return items.filter(item => {
            for (const key in query) {
                if (item[key] !== query[key])
                    return false;
            }
            return true;
        });
    },
    async findOne(collection, query) {
        const items = readCollection(collection);
        const found = items.find(item => {
            for (const key in query) {
                if (item[key] !== query[key])
                    return false;
            }
            return true;
        });
        return found || null;
    },
    async insertOne(collection, doc) {
        const items = readCollection(collection);
        const newDoc = {
            _id: doc._id || Math.random().toString(36).substring(2, 11),
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            ...doc
        };
        items.push(newDoc);
        writeCollection(collection, items);
        return newDoc;
    },
    async updateOne(collection, query, update) {
        const items = readCollection(collection);
        const index = items.findIndex(item => {
            for (const key in query) {
                if (item[key] !== query[key])
                    return false;
            }
            return true;
        });
        if (index === -1)
            return null;
        const current = items[index];
        const updated = {
            ...current,
            ...update,
            updatedAt: new Date().toISOString()
        };
        items[index] = updated;
        writeCollection(collection, items);
        return updated;
    },
    async deleteOne(collection, query) {
        const items = readCollection(collection);
        const index = items.findIndex(item => {
            for (const key in query) {
                if (item[key] !== query[key])
                    return false;
            }
            return true;
        });
        if (index === -1)
            return false;
        items.splice(index, 1);
        writeCollection(collection, items);
        return true;
    },
    async countDocuments(collection, query = {}) {
        const items = await this.find(collection, query);
        return items.length;
    }
};
