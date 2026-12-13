import mongoose from "mongoose";

// Cache the connection promise so serverless invocations reuse it
let connecting = null

const connectDB = async () => {
    if (mongoose.connection.readyState === 1) return
    if (connecting) return connecting

    const uri = (process.env.MONGODB_URI || '').trim()
    if (!/^mongodb(\+srv)?:\/\//.test(uri)) {
        throw new Error('MONGODB_URI is missing or invalid. It must start with "mongodb+srv://" or "mongodb://".')
    }
    mongoose.connection.on('connected', () => console.log("Database Connected"))
    connecting = mongoose.connect(uri, { dbName: 'ai-image' }).catch((err) => {
        connecting = null
        throw err
    })
    return connecting
}

export default connectDB;
