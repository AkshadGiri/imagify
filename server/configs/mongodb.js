import mongoose from "mongoose";

const connectDB = async () => {
    const uri = (process.env.MONGODB_URI || '').trim()
    if (!/^mongodb(\+srv)?:\/\//.test(uri)) {
        console.error('\n[config] MONGODB_URI in server/.env is missing or invalid.')
        console.error('[config] It must start with "mongodb+srv://" (Atlas) or "mongodb://" (local).\n')
        process.exit(1)
    }
    mongoose.connection.on('connected', () => console.log("Database Connected"));
    await mongoose.connect(uri, { dbName: 'ai-image' });
}

export default connectDB;
