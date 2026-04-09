import mongoose from "mongoose";

const dropOffAreaSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    // optional
    address: {
      type: String,
      trim: true,
      default: "",
    },

    province: {
      type: String,
      trim: true,
      default: "",
    },

    municipality: {
      type: String,
      trim: true,
      default: "",
    },

    barangay: {
      type: String,
      required: true,
      trim: true,
    },

    provinceCode: {
      type: String,
      trim: true,
      default: "",
    },

    municipalityCode: {
      type: String,
      trim: true,
      default: "",
    },

    barangayCode: {
      type: String,
      trim: true,
      default: "",
    },

    location: {
      _id: false,
      lat: {
        type: Number,
        default: null,
      },
      lng: {
        type: Number,
        default: null,
      },
    },

    areaType: {
      type: String,
      enum: ["mrf", "collection_point"],
      default: "mrf",
    },

    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
    },
  },
  {
    timestamps: true,
  }
);

const DropOffArea = mongoose.model("DropOffArea", dropOffAreaSchema);
export default DropOffArea;