import mongoose from "mongoose";

const connectDb = async () => {
  try {
    console.log("MongoDB URL:", process.env.MONGODB_URL);

    await mongoose.connect(process.env.MONGODB_URL);

    console.log("DB Connected");
  } catch (error) {
    console.log(error);
  }
};

export default connectDb;