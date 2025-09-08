import mongoose from "mongoose";
import { DB_NAME } from "../constant.js";

const connectDB = async () => {
  // console.log(process.env.DATABASE_URL);

  try {
    mongoose.connection.on("connected", () =>
      console.log("Database Connected")
    );
    const connection = await mongoose.connect(
      `${process.env.DATABASE_URL}${DB_NAME}`
    );

    // console.log("Database connected successfully");
    // console.log(connection.connection.collection);
  } catch (error) {
    console.log("Error while connecting to database " + error);
  }
};

export default connectDB;
