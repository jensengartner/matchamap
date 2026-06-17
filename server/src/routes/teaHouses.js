import { Router } from "express";
import { z } from "zod";
import { TeaHouse } from "../models/TeaHouse.js";
import { escapeRegex } from "../lib/escapeRegex.js";

export const teaHouseRouter = Router();

const coordinatesSchema = z
  .object({
    lat: z.number().min(-90).max(90),
    lng: z.number().min(-180).max(180),
  })
  .optional();

const createBodySchema = z.object({
  name: z.string().min(1).max(200),
  location: z
    .object({
      address: z.string().max(500).optional(),
      city: z.string().max(200).optional(),
      coordinates: coordinatesSchema,
    })
    .optional(),
  specialty: z.array(z.string().min(1).max(80)).optional().default([]),
  vibe: z.array(z.string().min(1).max(80)).optional().default([]),
  rating: z.number().min(0).max(5).optional(),
  isHiddenGem: z.boolean().optional(),
  isClosed: z.boolean().optional(),
  coverImageUrl: z.string().trim().max(2048).optional(),
});

const patchBodySchema = z.object({
  name: z.string().min(1).max(200).optional(),
  location: z
    .object({
      address: z.string().max(500).optional(),
      city: z.string().max(200).optional(),
      coordinates: z
        .union([
          z.object({
            lat: z.number().min(-90).max(90),
            lng: z.number().min(-180).max(180),
          }),
          z.null(),
        ])
        .optional(),
    })
    .optional(),
  specialty: z.array(z.string().min(1).max(80)).optional(),
  vibe: z.array(z.string().min(1).max(80)).optional(),
  rating: z.number().min(0).max(5).optional(),
  isHiddenGem: z.boolean().optional(),
  isClosed: z.boolean().optional(),
  coverImageUrl: z.string().max(2048).optional(),
});

function parseQueryBool(value, defaultValue) {
  if (value === undefined || value === "") return defaultValue;
  if (value === "true" || value === "1") return true;
  if (value === "false" || value === "0") return false;
  return defaultValue;
}

teaHouseRouter.get("/", async (req, res, next) => {
  try {
    const { city, specialty, vibe, q } = req.query;
    const includeClosed = parseQueryBool(req.query.includeClosed, false);

    const filter = {};

    if (!includeClosed) {
      filter.isClosed = false;
    }

    if (city && String(city).trim()) {
      const safe = escapeRegex(String(city).trim());
      filter["location.city"] = new RegExp(safe, "i");
    }

    if (specialty && String(specialty).trim()) {
      filter.specialty = new RegExp(
        `^${escapeRegex(String(specialty).trim())}$`,
        "i"
      );
    }

    if (vibe && String(vibe).trim()) {
      filter.vibe = new RegExp(
        `^${escapeRegex(String(vibe).trim())}$`,
        "i"
      );
    }

    if (q && String(q).trim()) {
      const safe = escapeRegex(String(q).trim());
      filter.name = new RegExp(safe, "i");
    }

    const items = await TeaHouse.find(filter).sort({ updatedAt: -1 }).lean();
    res.json(items);
  } catch (err) {
    next(err);
  }
});

teaHouseRouter.get("/:id", async (req, res, next) => {
  try {
    const doc = await TeaHouse.findById(req.params.id).lean();
    if (!doc) {
      res.status(404).json({ error: "Not found" });
      return;
    }
    res.json(doc);
  } catch (err) {
    next(err);
  }
});

teaHouseRouter.post("/", async (req, res, next) => {
  try {
    const parsed = createBodySchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Validation failed", issues: parsed.error.flatten() });
      return;
    }
    const body = parsed.data;
    const doc = await TeaHouse.create({
      name: body.name,
      location: {
        address: body.location?.address ?? "",
        city: body.location?.city ?? "",
        coordinates:
          body.location?.coordinates?.lat != null &&
          body.location?.coordinates?.lng != null
            ? {
                lat: body.location.coordinates.lat,
                lng: body.location.coordinates.lng,
              }
            : undefined,
      },
      specialty: body.specialty ?? [],
      vibe: body.vibe ?? [],
      rating: body.rating ?? 0,
      isHiddenGem: body.isHiddenGem ?? false,
      isClosed: body.isClosed ?? false,
      coverImageUrl:
        body.coverImageUrl && body.coverImageUrl.length > 0
          ? body.coverImageUrl
          : undefined,
    });
    res.status(201).json(doc.toObject());
  } catch (err) {
    next(err);
  }
});

teaHouseRouter.patch("/:id", async (req, res, next) => {
  try {
    const parsed = patchBodySchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Validation failed", issues: parsed.error.flatten() });
      return;
    }
    const body = parsed.data;
    const $set = {};
    const $unset = {};

    if (body.name !== undefined) $set.name = body.name;
    if (body.specialty !== undefined) $set.specialty = body.specialty;
    if (body.vibe !== undefined) $set.vibe = body.vibe;
    if (body.rating !== undefined) $set.rating = body.rating;
    if (body.isHiddenGem !== undefined) $set.isHiddenGem = body.isHiddenGem;
    if (body.isClosed !== undefined) $set.isClosed = body.isClosed;
    if (body.coverImageUrl !== undefined) {
      $set.coverImageUrl =
        body.coverImageUrl.length > 0 ? body.coverImageUrl : "";
    }

    if (body.location !== undefined) {
      if (body.location.address !== undefined) {
        $set["location.address"] = body.location.address;
      }
      if (body.location.city !== undefined) {
        $set["location.city"] = body.location.city;
      }
      if (body.location.coordinates !== undefined) {
        if (body.location.coordinates === null) {
          $unset["location.coordinates"] = "";
        } else if (
          body.location.coordinates.lat != null &&
          body.location.coordinates.lng != null
        ) {
          $set["location.coordinates"] = {
            lat: body.location.coordinates.lat,
            lng: body.location.coordinates.lng,
          };
        }
      }
    }

    const update = {};
    if (Object.keys($set).length) update.$set = $set;
    if (Object.keys($unset).length) update.$unset = $unset;

    if (Object.keys(update).length === 0) {
      res.status(400).json({ error: "No valid fields to update" });
      return;
    }

    const doc = await TeaHouse.findByIdAndUpdate(
      req.params.id,
      update,
      { new: true, runValidators: true }
    );

    if (!doc) {
      res.status(404).json({ error: "Not found" });
      return;
    }
    res.json(doc.toObject());
  } catch (err) {
    next(err);
  }
});

teaHouseRouter.delete("/:id", async (req, res, next) => {
  try {
    const doc = await TeaHouse.findByIdAndDelete(req.params.id);
    if (!doc) {
      res.status(404).json({ error: "Not found" });
      return;
    }
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});
