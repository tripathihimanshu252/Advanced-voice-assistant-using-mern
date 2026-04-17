import mongoose from "mongoose"

const connectDb = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URL) 
    console.log("db connected")
  } catch (error) {
    console.error("DB connection error:", error.message || error)

    // Helpful troubleshooting for common Atlas SRV/DNS failures
    if (error && String(error).includes("querySrv")) {
      console.error(
        "It looks like a DNS SRV lookup failed (common with `mongodb+srv://` and blocked DNS)."
      )
      console.error(
        "Options: 1) Use a standard connection string (mongodb://localhost:27017/yourdb) for local development,"
      )
      console.error(
        "2) ensure network/DNS allows SRV lookups for your Atlas cluster, or 3) set START_WITHOUT_DB=true to start without DB."
      )
    }

    // In development allow the server to start without DB when explicitly requested
    if (process.env.START_WITHOUT_DB === "true" || process.env.NODE_ENV !== "production") {
      console.warn("Continuing without DB connection (development mode or START_WITHOUT_DB=true)")
      return
    }

    // In production or when not allowed to continue, rethrow to halt startup
    throw error
  }
}

export default connectDb