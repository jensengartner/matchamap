import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { createTeaHouse } from "../api.js";

function splitTags(s) {
  if (!s || typeof s !== "string") return [];
  return s
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);
}

export function DiscoverPage() {
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError: setFormError,
    reset,
  } = useForm({
    defaultValues: {
      name: "",
      address: "",
      city: "",
      lat: "",
      lng: "",
      specialty: "",
      vibe: "",
      rating: "",
      coverImageUrl: "",
      isHiddenGem: false,
    },
  });

  async function onSubmit(values) {
    const lat = values.lat === "" ? undefined : Number(values.lat);
    const lng = values.lng === "" ? undefined : Number(values.lng);
    if (
      (values.lat !== "" || values.lng !== "") &&
      (Number.isNaN(lat) || Number.isNaN(lng))
    ) {
      setFormError("root", { message: "Latitude and longitude must be valid numbers." });
      return;
    }
    const rating =
      values.rating === "" ? undefined : Math.min(5, Math.max(0, Number(values.rating)));
    if (values.rating !== "" && Number.isNaN(rating)) {
      setFormError("root", { message: "Rating must be a number between 0 and 5." });
      return;
    }

    try {
      await createTeaHouse({
        name: values.name.trim(),
        location: {
          address: values.address.trim(),
          city: values.city.trim(),
          coordinates:
            lat != null && lng != null && !Number.isNaN(lat) && !Number.isNaN(lng)
              ? { lat, lng }
              : undefined,
        },
        specialty: splitTags(values.specialty),
        vibe: splitTags(values.vibe),
        rating: rating ?? 0,
        isHiddenGem: values.isHiddenGem,
        isClosed: false,
        coverImageUrl: values.coverImageUrl?.trim() || undefined,
      });
      reset();
      navigate("/");
    } catch (e) {
      setFormError("root", { message: e.message || "Could not save" });
    }
  }

  return (
    <div className="page narrow">
      <div className="page-head">
        <h1>Discover a spot</h1>
        <p className="muted">
          Add a tea house or boba shop. Separate tags with commas.
        </p>
      </div>

      <form className="form" onSubmit={handleSubmit(onSubmit)} noValidate>
        <label className="field">
          <span>Name *</span>
          <input
            {...register("name", { required: "Name is required" })}
            autoComplete="organization"
          />
          {errors.name && (
            <span className="field-error">{errors.name.message}</span>
          )}
        </label>

        <label className="field">
          <span>Address</span>
          <input {...register("address")} autoComplete="street-address" />
        </label>

        <label className="field">
          <span>City</span>
          <input {...register("city")} autoComplete="address-level2" />
        </label>

        <div className="field-row">
          <label className="field">
            <span>Latitude (optional)</span>
            <input {...register("lat")} inputMode="decimal" placeholder="45.5" />
          </label>
          <label className="field">
            <span>Longitude (optional)</span>
            <input {...register("lng")} inputMode="decimal" placeholder="-122.6" />
          </label>
        </div>

        <label className="field">
          <span>Photo URL (optional)</span>
          <input
            {...register("coverImageUrl")}
            type="url"
            placeholder="https://…"
            autoComplete="off"
          />
          <span className="field-hint">
            Link to an image (uploads to your own host or image service for now).
          </span>
        </label>

        <label className="field">
          <span>Tea specialty (comma-separated)</span>
          <input
            {...register("specialty")}
            placeholder="gongfu, matcha, oolong"
          />
        </label>

        <label className="field">
          <span>Vibe (comma-separated)</span>
          <input {...register("vibe")} placeholder="cozy, study, date night" />
        </label>

        <label className="field">
          <span>Rating (0–5)</span>
          <input
            {...register("rating")}
            type="number"
            min={0}
            max={5}
            step={0.5}
          />
        </label>

        <label className="field checkbox">
          <input type="checkbox" {...register("isHiddenGem")} />
          <span>Hidden gem</span>
        </label>

        {errors.root && (
          <p className="error" role="alert">
            {errors.root.message}
          </p>
        )}

        <button type="submit" className="btn primary" disabled={isSubmitting}>
          {isSubmitting ? "Saving…" : "Submit spot"}
        </button>
      </form>
    </div>
  );
}
