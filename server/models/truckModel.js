import mongoose from "mongoose";

const truckSchema = new mongoose.Schema(
  {
    plateNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    // e.g. "Truck 1", "Unit 3" - easier pinpoint para sa dispatching instead of using plateNumber
    truckNumber: {
      type: String, 
      required: true,
    },

    // optional (in kg or tons)
    capacity: {
      type: Number,
    },

    // LGU-ADMIN: for truck assigning purposes upon collector registration
    status: {
      type: String,
      enum: ["available", "in_use", "maintenance"],
      default: "available",
    },

    assignedCollector: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Collector",
      default: null
    },

    currentLocation: {
      lat: Number,
      lng: Number,
    },
  },
  {
    timestamps: true,
  }
);

const Truck = mongoose.model("Truck", truckSchema);
export default Truck;