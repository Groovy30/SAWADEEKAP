"use client";

import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import friends from "../data/friends";

async function compressImage(file, maxWidth = 1080, quality = 0.8) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const reader = new FileReader();
    reader.onload = (e) => {
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        canvas.toBlob(
          (blob) => (blob ? resolve(blob) : reject(new Error("Compression failed"))),
          "image/jpeg",
          quality
        );
      };
      img.onerror = reject;
      img.src = e.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function getStoragePath(imageUrl) {
  if (!imageUrl) return null;
  const marker = "/object/public/locket/";
  const idx = imageUrl.indexOf(marker);
  if (idx === -1) return imageUrl.split("/").pop() || null;
  return decodeURIComponent(imageUrl.slice(idx + marker.length).split("?")[0]);
}

export default function LocketFeed({ onBack }) {
  const [photos, setPhotos] = useState([]);
  const [senderId, setSenderId] = useState(friends[0]?.id || "ara");
  const [caption, setCaption] = useState("");
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState("");
  const [showModal, setShowModal] = useState(false);

  const loadPhotos = async () => {
    const { data, error: fetchError } = await supabase
      .from("locket_photos")
      .select("*")
      .order("created_at", { ascending: false });

    if (fetchError) {
      console.error("Fetch failed:", fetchError.message);
      return;
    }
    if (data) setPhotos(data);
  };

  useEffect(() => {
    loadPhotos();
  }, []);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const handleFileChange = (e) => {
    const picked = e.target.files?.[0];
    if (!picked) return;
    if (preview) URL.revokeObjectURL(preview);
    setFile(picked);
    setPreview(URL.createObjectURL(picked));
    setError("");
  };

  const deletePhoto = async (photo) => {
    if (deletingId) return;
    if (!window.confirm("Delete this photo?")) return;

    setDeletingId(photo.id);
    try {
      const { data, error: deleteError } = await supabase
        .from("locket_photos")
        .delete()
        .eq("id", photo.id)
        .select();

      if (deleteError || !data?.length) {
        console.log("Delete failed:", deleteError?.message ?? "no row deleted");
        window.alert("Couldn't delete the photo.");
        return;
      }

      setPhotos((current) => current.filter((p) => p.id !== photo.id));

      const storagePath = getStoragePath(photo.image_url);
      if (storagePath) {
        const { error: fileError } = await supabase.storage
          .from("locket")
          .remove([storagePath]);
        if (fileError) console.log("File delete failed:", fileError.message);
      }
    } finally {
      setDeletingId(null);
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file || uploading) return;

    setUploading(true);
    setError("");

    try {
      const friend = friends.find((f) => f.id === senderId) || friends[0];
      const compressed = await compressImage(file);
      const fileName = `${Date.now()}-${friend.id}.jpg`;

      const { error: uploadError } = await supabase.storage
        .from("locket")
        .upload(fileName, compressed, { contentType: "image/jpeg" });

      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage
        .from("locket")
        .getPublicUrl(fileName);

      const { error: insertError } = await supabase
        .from("locket_photos")
        .insert({
          sender_id: friend.id,
          sender_name: friend.name,
          tile_bg: friend.tileBg,
          caption: caption.trim(),
          image_url: urlData.publicUrl,
        });

      if (insertError) throw insertError;

      await loadPhotos();
      if (preview) URL.revokeObjectURL(preview);
      setFile(null);
      setPreview("");
      setCaption("");
      setShowModal(false);
    } catch {
      setError("Upload failed. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#141414] text-white flex flex-col">
      <header className="w-full px-6 sm:px-14 py-5 flex items-center justify-between border-b border-white/10">
        <button
          type="button"
          onClick={onBack}
          className="text-xs tracking-[0.2em] uppercase text-[#b3b3b3] hover:text-white transition-colors cursor-pointer"
        >
          ← Profiles
        </button>
        <span className="text-[#E50914] font-black tracking-[0.06em] text-lg uppercase select-none">
          Locket
        </span>
        <button
          type="button"
          onClick={() => setShowModal(true)}
          className="px-4 py-1.5 bg-[#E50914] hover:bg-[#c11119] rounded-[4px] text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
        >
          + Drop Photo
        </button>
      </header>

      <section className="flex-1 w-full max-w-5xl mx-auto px-6 py-10">
        {photos.length === 0 ? (
          <div className="text-center py-24 text-[#808080]">
            <p className="text-lg">No snaps yet.</p>
            <p className="text-sm mt-1">Be the first to drop a photo.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {photos.map((photo) => (
              <div
                key={photo.id}
                className="bg-[#1f1f1f] rounded-2xl overflow-hidden border border-white/10 shadow-lg flex flex-col"
              >
                <div className="aspect-square w-full bg-black overflow-hidden">
                  <img
                    src={photo.image_url}
                    alt={photo.caption || `Photo by ${photo.sender_name}`}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: photo.tile_bg || "#E50914" }}
                        />
                        <span className="text-xs font-semibold tracking-wide text-white/90">
                          {photo.sender_name}
                        </span>
                      </div>
                      <button
                        type="button"
                        disabled={deletingId === photo.id}
                        onClick={() => deletePhoto(photo)}
                        className="text-xs text-[#808080] hover:text-[#E50914] disabled:opacity-50 transition-colors cursor-pointer"
                      >
                        {deletingId === photo.id ? "Deleting..." : "Delete"}
                      </button>
                    </div>
                    {photo.caption && (
                      <p className="text-sm text-[#d4d4d4] leading-snug">
                        {photo.caption}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center px-4">
          <div className="w-full max-w-md bg-[#1f1f1f] border border-white/15 rounded-xl p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Drop a Locket photo</h2>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="text-[#b3b3b3] hover:text-white text-xl cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleUpload} className="space-y-4">
              <div>
                <label className="block text-xs text-[#b3b3b3] mb-1.5">
                  Who&apos;s posting?
                </label>
                <select
                  value={senderId}
                  onChange={(e) => setSenderId(e.target.value)}
                  className="w-full h-11 bg-[#333333] rounded-[4px] px-3 text-white outline-none"
                >
                  {friends.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs text-[#b3b3b3] mb-1.5">
                  Photo
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="block w-full text-sm text-[#b3b3b3] file:mr-3 file:py-2 file:px-4 file:rounded-[4px] file:border-0 file:bg-[#333333] file:text-white hover:file:bg-[#444444] cursor-pointer"
                  required
                />
                {preview && (
                  <div className="mt-3 aspect-square w-full max-h-60 rounded-lg overflow-hidden bg-black">
                    <img
                      src={preview}
                      alt="Preview"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs text-[#b3b3b3] mb-1.5">
                  Caption (optional)
                </label>
                <input
                  type="text"
                  maxLength={80}
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  placeholder="Say something..."
                  className="w-full h-11 bg-[#333333] rounded-[4px] px-3 text-white placeholder-[#8c8c8c] outline-none"
                />
              </div>

              {error && <p className="text-sm text-[#e87c03]">{error}</p>}

              <button
                type="submit"
                disabled={uploading || !file}
                className="w-full h-11 bg-[#E50914] hover:bg-[#c11119] disabled:opacity-60 rounded-[4px] font-semibold transition-colors cursor-pointer"
              >
                {uploading ? "Uploading..." : "Post to Locket"}
              </button>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}