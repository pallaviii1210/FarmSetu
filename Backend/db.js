const mongoose = require("mongoose");
require("dotenv").config(); // load .env

const mongoURI = process.env.MONGO_URI; // must match .env key
console.log("Mongo URI:", mongoURI);

const connectToMongo = async () => {
  try {
    await mongoose.connect(mongoURI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log("connected with mongoose");
  } catch (error) {
    console.error("Error connecting to MongoDB:", error.message);
    process.exit(1); // stop server if DB connection fails
  }
};

module.exports = connectToMongo;
