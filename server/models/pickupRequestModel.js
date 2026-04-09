import mongoose from "mongoose";

const pickupRequestSchema = new mongoose.Schema(
  {
    resident: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Resident",
      required: true,
    },

    wasteType: {
      type: String,
      enum: ["general", "recyclable", "organic", "hazardous"],
      required: true,
    },

    pickupMode: { // for house-to-house collection and drop-off to designated MRFs
      type: String,
      enum: ["household", "dropoff"],
      required: true,
    },

    dropOffArea: { // if drop-off is chosen in pickUpMode
      type: mongoose.Schema.Types.ObjectId,
      ref: "DropOffArea",
      default: null,
    },

    pickupAddress: {
      type: String,
      required: true,
      trim: true,
    },

    location: {
      lat: {
        type: Number,
      },
      lng: {
        type: Number,
      },
    },

    preferredPickupDate: {
      type: Date,
    },

    preferredPickupTime: { // optional, in reality trashes are being collected early in the morning
      type: String,
    },

    status: {
      type: String,
      enum: ["pending", "assigned", "en_route", "completed", "cancelled"],
      default: "pending",
    },

    assignedCollector: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Collector",
      default: null,
    },

    assignedTruck: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Truck",
      default: null,
    },

    assignedAt: {
      type: Date,
      default: null,
    },

    notes: { // recommended by robert, useful for trashes that are big like old sofa's, etc. so collector can prepare ahead
        type: String,
        trim: true,
    },

    proofOfPickup: {
      url: {
        type: String,
        default: null,
      },
      publicId: {  //his feature allows the collector to retake the proof image in case it is blurred or unclear. or for replacing of proof image
        type: String,
        default: null
      }
    },

    completedAt: {
      type: Date,
      default: null,
    },

    reason: { // if household pick-up is cancelled/not completed
      type: String,
      trim: true,
    },

    review: {
      confirmed: { type: Boolean, default: null },
      rating: { type: Number, min: 1, max: 5, default: null },
      comment: { type: String, trim: true, default: null },
      reviewedAt: { type: Date, default: null },
    },
  },
  {
    timestamps: true,
  }
);

const PickupRequest = mongoose.model("PickupRequest", pickupRequestSchema);
export default PickupRequest;