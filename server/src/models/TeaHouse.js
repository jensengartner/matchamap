import mongoose from "mongoose";

const coordinatesSchema = new mongoose.Schema(
  {
    lat: { type: Number },
    lng: { type: Number },
  },
  { _id: false }
);

const locationSchema = new mongoose.Schema(
  {
    address: { type: String, default: "" },
    city: { type: String, default: "" },
    coordinates: {
      type: coordinatesSchema,
      default: undefined,
    },
  },
  { _id: false }
);

const teaHouseSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    location: { type: locationSchema, default: () => ({}) },
    specialty: [{ type: String, trim: true }],
    vibe: [{ type: String, trim: true }],
    rating: {
      type: Number,
      min: 0,
      max: 5,
      default: 0,
    },
    isHiddenGem: { type: Boolean, default: false },
    isClosed: { type: Boolean, default: false },
    coverImageUrl: {
      type: String,
      trim: true,
      maxlength: 2048,
      default: undefined,
    },
  },
  { timestamps: true, collection: "teahouses" }
);

teaHouseSchema.index({ "location.city": 1 });
teaHouseSchema.index({ specialty: 1 });
teaHouseSchema.index({ vibe: 1 });

export const TeaHouse = mongoose.model("TeaHouse", teaHouseSchema);
