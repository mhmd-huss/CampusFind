import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { createReport } from "../services/reportService.js";
import {
  Camera,
  MapPin,
  CalendarDays,
  CheckCircle2,
  Upload,
} from "lucide-react";

const categories = [
  "Electronics",
  "Accessories",
  "Personal Items",
  "Stationery",
  "Clothing",
  "Books",
  "Other",
];

export default function ReportItem() {
  const [searchParams] = useSearchParams();

  const initialType =
    searchParams.get("type") === "Found" ? "Found" : "Lost";

  const [formData, setFormData] = useState(() => ({
        type: initialType,
        title: "",
        category: "",
        description: "",
        location: "",
        date: "",
        contact: "",
      }));

  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  function handleImageChange(event) {
    const file = event.target.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be less than 5 MB.");
      return;
    }

    setError("");
    setImage(file);
    setImagePreview(URL.createObjectURL(file));
  }


async function handleSubmit(event) {
  event.preventDefault();
  setError("");

  if (
    !formData.title.trim() ||
    !formData.category ||
    !formData.description.trim() ||
    !formData.location.trim() ||
    !formData.date ||
    !formData.contact.trim()
  ) {
    setError("Please complete all required fields.");
    return;
  }

  // Create FormData to send text fields and the image
  const data = new FormData();

  data.append("type", formData.type);
  data.append("title", formData.title.trim());
  data.append("category", formData.category);
  data.append("description", formData.description.trim());
  data.append("location", formData.location.trim());
  data.append("date", formData.date);
  data.append("contact", formData.contact.trim());

  // Add the image only when the student selects one
  if (image) {
    data.append("image", image);
  }

  try {
    setIsSubmitting(true);

    // Send the form to the Express backend
    const result = await createReport(data);

    console.log("Created report:", result.report);

    // Show the success screen only after a successful response
    setSubmitted(true);

  } catch (error) {
    console.error("Report submission error:", error);

    setError(error.message || "Something went wrong. Please try again.");

  } finally {
    setIsSubmitting(false);
  }
}


  function resetForm() {
    setFormData({
      type: initialType,
      title: "",
      category: "",
      description: "",
      location: "",
      date: "",
      contact: "",
    });

    setImage(null);
    setImagePreview("");
    setSubmitted(false);
    setError("");
  }

  if (submitted) {
    return (
      <div className="report-form-page">
        <div className="report-success">
          <div className="success-icon">
            <CheckCircle2 size={38} />
          </div>

          <span className="eyebrow">REPORT SUBMITTED</span>
          <h1>Your report is ready!</h1>
          <p>
            Your {formData.type.toLowerCase()} item report has been
            submitted successfully and is awaiting administrator review.
          </p>

          <div className="success-summary">
            <span>ITEM</span>
            <strong>{formData.title}</strong>

            <span>REPORT TYPE</span>
            <strong>{formData.type}</strong>

            <span>LOCATION</span>
            <strong>{formData.location}</strong>
          </div>

          <button className="report-submit-button" onClick={resetForm}>
            Submit another report
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="report-form-page">
      <div className="report-form-heading">
        <div>
          <span className="eyebrow">CAMPUS COMMUNITY</span>
          <h1>Report an item</h1>
          <p>
            Help reunite lost belongings with their owners. Provide as much
            detail as possible.
          </p>
        </div>
      </div>

      <form className="report-form" onSubmit={handleSubmit}>
        <section className="form-section">
          <div className="form-section-heading">
            <div>
              <span className="section-number">01</span>
              <h2>Report information</h2>
            </div>
            <p>First, tell us what happened.</p>
          </div>

          <label className="form-label">What are you reporting?</label>

          <div className="report-type-options">
            <button
              type="button"
              className={`type-option ${formData.type === "Lost" ? "active" : ""}`}
              onClick={() =>
                setFormData((previous) => ({
                  ...previous,
                  type: "Lost",
                }))
              }
            >
              <span className="type-option-icon lost-icon">?</span>
              <span>
                <strong>I lost something</strong>
                <small>Report an item you cannot find</small>
              </span>
            </button>

            <button
              type="button"
              className={`type-option ${formData.type === "Found" ? "active" : ""}`}
              onClick={() =>
                setFormData((previous) => ({
                  ...previous,
                  type: "Found",
                }))
              }
            >
              <span className="type-option-icon found-icon">✓</span>
              <span>
                <strong>I found something</strong>
                <small>Help someone recover their item</small>
              </span>
            </button>
          </div>

          <div className="form-fields-grid">
            <div className="form-field">
              <label htmlFor="item-title">Item name *</label>
              <input
                id="item-title"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="e.g. Black leather wallet"
                maxLength={80}
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="item-category">Category *</label>
              <select
                id="item-category"
                name="category"
                value={formData.category}
                onChange={handleChange}
                required
              >
                <option value="">Select a category</option>
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="item-description">Description *</label>
            <textarea
              id="item-description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Describe the item, including its color, brand, distinctive features, or anything that could help identify it..."
              rows={5}
              maxLength={1000}
              required
            />
            <small className="field-hint">
              {formData.description.length}/1000 characters
            </small>
          </div>
        </section>

        <section className="form-section">
          <div className="form-section-heading">
            <div>
              <span className="section-number">02</span>
              <h2>When and where?</h2>
            </div>
            <p>Help narrow down the search.</p>
          </div>

          <div className="form-fields-grid">
            <div className="form-field">
              <label htmlFor="item-location">
                <MapPin size={15} /> Location *
              </label>
              <input
                id="item-location"
                name="location"
                value={formData.location}
                onChange={handleChange}
                placeholder="e.g. Main Library"
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="item-date">
                <CalendarDays size={15} /> Date *
              </label>
              <input
                id="item-date"
                name="date"
                type="date"
                value={formData.date}
                onChange={handleChange}
                max={new Date().toISOString().split("T")[0]}
                required
              />
            </div>
          </div>
        </section>

        <section className="form-section">
          <div className="form-section-heading">
            <div>
              <span className="section-number">03</span>
              <h2>Photo and contact</h2>
            </div>
            <p>Optional details that can help.</p>
          </div>

          <div className="form-field">
            <label>Item photo</label>

            <label className="image-upload-area">
              {imagePreview ? (
                <img
                  className="upload-preview"
                  src={imagePreview}
                  alt="Selected item"
                />
              ) : (
                <>
                  <span className="upload-icon">
                    <Camera size={23} />
                  </span>
                  <strong>Upload an item photo</strong>
                  <span>Click to browse · PNG, JPG up to 5 MB</span>
                </>
              )}

              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                hidden
              />
            </label>

            {image && (
              <div className="selected-file">
                <span>{image.name}</span>
                <button
                  type="button"
                  onClick={() => {
                    setImage(null);
                    setImagePreview("");
                  }}
                >
                  Remove
                </button>
              </div>
            )}
          </div>

          <div className="form-field">
            <label htmlFor="item-contact">Contact information *</label>
            <input
              id="item-contact"
              name="contact"
              value={formData.contact}
              onChange={handleChange}
              placeholder="Your university email or preferred contact"
              required
            />
            <small className="field-hint">
              This will help other students contact you about the report.
            </small>
          </div>
        </section>

        {error && <div className="form-error">{error}</div>}

        <div className="form-footer">
          <p>Fields marked with * are required.</p>

          <button
              type="submit"
              className="report-submit-button"
              disabled={isSubmitting}
            >
              <Upload size={17} />
              {isSubmitting ? "Submitting..." : "Submit report"}
            </button>
        </div>
      </form>
    </div>
  );
}
