import mongoose from "mongoose";

export const connectDB = async () => {
    try {
        const mongoUri = process.env.MONGO_URI || process.env.URI;
        if (!mongoUri) {
            throw new Error("MONGO_URI is required. Add your MongoDB Atlas connection string to backend/.env.");
        }

        await mongoose.connect(mongoUri);
        console.log("MongoDB connected !!");

    } catch (error) {
        console.error("Error in connecting : " , error);
        process.exit(1); // here 1 mean exit with failure
    }
}