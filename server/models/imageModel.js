import mongoose from "mongoose";

const imageSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'user', required: true, index: true },
    prompt: { type: String, required: true },
    model: { type: String, required: true },
    contentType: { type: String, default: 'image/png' },
    data: { type: Buffer, required: true },
}, { timestamps: true })

const imageModel = mongoose.models.image || mongoose.model("image", imageSchema)

export default imageModel;
