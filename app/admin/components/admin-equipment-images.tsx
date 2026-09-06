"use client";

import { ChangeEvent, useState } from "react";
import { adminDeleteImage, adminPresignImage, adminRegisterImage, adminUploadImage, ApiError, EquipmentImageRecord } from "../../../lib/api";

type ImageRecord = EquipmentImageRecord;
const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const ACCEPTED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

export default function AdminEquipmentImages({ equipmentId, initialImages = [] }: { equipmentId: string; initialImages?: ImageRecord[] }) {
  const [images, setImages] = useState<ImageRecord[]>(initialImages);
  const [file, setFile] = useState<File>();
  const [altText, setAltText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  function chooseFile(event: ChangeEvent<HTMLInputElement>) {
    setFile(event.target.files?.[0]);
    setError("");
    setMessage("");
  }

  async function upload() {
    const csrf = sessionStorage.getItem("camera-rental-csrf");
    if (!csrf) { window.location.href = "/admin/login"; return; }
    if (!file) { setError("Choose a JPEG, PNG, or WebP image first."); return; }
    if (!ACCEPTED_TYPES.has(file.type)) { setError("Only JPEG, PNG, and WebP images are supported."); return; }
    if (file.size === 0 || file.size > MAX_IMAGE_BYTES) { setError("Images must be between 1 byte and 10 MB."); return; }
    if (!altText.trim()) { setError("Add a short description for the image."); return; }
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const presigned = await adminPresignImage(csrf, equipmentId, file.type);
      await adminUploadImage(csrf, presigned, file);
      const response = await adminRegisterImage(csrf, equipmentId, { storageKey: presigned.storageKey, altText: altText.trim(), isCover: images.length === 0, sortOrder: images.length });
      const image = response.data;
      setImages((current) => [...current, image]);
      setFile(undefined);
      setAltText("");
      setMessage("Image uploaded and registered.");
    } catch (requestError) {
      setError(requestError instanceof ApiError ? requestError.message : "Could not upload this image.");
    } finally {
      setBusy(false);
    }
  }

  async function remove(image: ImageRecord) {
    const csrf = sessionStorage.getItem("camera-rental-csrf");
    if (!csrf) { window.location.href = "/admin/login"; return; }
    if (!window.confirm(`Remove ${image.altText}?`)) return;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await adminDeleteImage(csrf, equipmentId, image.id);
      setImages((current) => current.filter((item) => item.id !== image.id));
      setMessage("Image removed.");
    } catch (requestError) {
      setError(requestError instanceof ApiError ? requestError.message : "Could not remove this image.");
    } finally {
      setBusy(false);
    }
  }

  return <section className="image-manager" aria-labelledby="equipment-images-heading">
    <div className="detail-card-heading"><div><h2 id="equipment-images-heading">Images</h2><p>Upload a clear product image and describe it for screen-reader users.</p></div></div>
    <div className="image-upload-grid">
      <label>Image file<input type="file" accept="image/jpeg,image/png,image/webp" onChange={chooseFile} disabled={busy} /></label>
      <label>Alt text<input value={altText} onChange={(event) => setAltText(event.target.value)} maxLength={240} placeholder="Sony A7 IV body, front view" disabled={busy} /></label>
    </div>
    <div className="form-actions"><button className="button button-primary" type="button" onClick={upload} disabled={busy}>{busy ? "Uploading…" : "Upload image"}</button><span className="form-hint">JPEG, PNG, or WebP up to 10 MB.</span></div>
    {error ? <p className="form-error" role="alert">{error}</p> : null}
    {message ? <p className="form-hint" role="status">{message}</p> : null}
    {images.length ? <ul className="image-list">{[...images].sort((a, b) => a.sortOrder - b.sortOrder).map((image) => <li key={image.id} className="image-list-item"><img src={image.url} alt={image.altText} /><div><strong>{image.altText}</strong><small>{image.isCover ? "Cover image" : "Catalog image"}</small></div><button className="text-button danger" type="button" onClick={() => remove(image)} disabled={busy}>Remove</button></li>)}</ul> : <p className="empty-state">No images registered yet.</p>}
  </section>;
}
