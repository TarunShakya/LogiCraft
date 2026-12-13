import { useState, useRef } from "react";
import { Camera, Upload, Trash2, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import api from "@/api/api";

export default function ProfilePhotoUpload() {
  const { user, setUser } = useAuth();
  // Local me save taaki refresh ke baad bhi photo rahe
  const [photo, setPhoto] = useState(() => localStorage.getItem("logicraft_profile_photo") || user?.photo || "");
  const [preview, setPreview] = useState(photo);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef(null);

  const handleFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) return alert("Sirf image file select karo!");
    if (file.size > 2 * 1024 * 1024) return alert("Photo 2MB se chhoti honi chahiye!");
    const reader = new FileReader();
    reader.onload = () => setPreview(reader.result);
    reader.readAsDataURL(file);
  };

  const handleSave = async () => {
    if (!preview || preview === photo) return alert("Pehle nayi photo select karo!");
    setUploading(true);
    try {
      // 1. Local me save - turant dikhegi
      localStorage.setItem("logicraft_profile_photo", preview);
      // 2. Backend ko bhejo (agar backend me route nahi hai toh bhi frontend kaam karega)
      try { await api.put("/auth/profile", { photo: preview }); } catch (e) { /* backend optional */ }
      setPhoto(preview);
      if (setUser) setUser({ ...user, photo: preview });
      window.dispatchEvent(new Event("profile-photo-updated"));
      alert("Profile photo updated!");
    } catch (e) {
      alert("Upload failed!");
    } finally { setUploading(false); }
  };

  const handleRemove = () => {
    setPreview(""); setPhoto("");
    localStorage.removeItem("logicraft_profile_photo");
    if (setUser) setUser({ ...user, photo: "" });
    window.dispatchEvent(new Event("profile-photo-updated"));
  };

  return (
    <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
      <div className="relative">
        {preview ? (
          <img src={preview} alt="Profile" className="h-24 w-24 rounded-full object-cover ring-4 ring-[#EFF6FF]" />
        ) : (
          <div className="flex h-24 w-24 items-center justify-center rounded-full bg-[#EFF6FF]"><User className="h-10 w-10 text-[#2563EB]" /></div>
        )}
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="absolute -bottom-1 -right-1 rounded-full bg-[#2563EB] p-2 text-white shadow hover:bg-[#1D4ED8]"
        >
          <Camera className="h-4 w-4" />
        </button>
        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />
      </div>
      <div className="space-y-2">
        <div>
          <p className="font-semibold">{user?.name || "User"}</p>
          <p className="text-xs text-muted-foreground">{user?.email || ""} • JPG / PNG, max 2MB</p>
        </div>
        <div className="flex gap-2">
          <Button type="button" onClick={() => fileRef.current?.click()} variant="outline" className="h-9 text-xs">Choose Photo</Button>
          <Button type="button" onClick={handleSave} disabled={!preview || preview === photo || uploading} className="h-9 gap-1.5 text-xs"><Upload className="h-3.5 w-3.5" />{uploading ? "Saving..." : "Save Photo"}</Button>
          {preview && <Button type="button" onClick={handleRemove} variant="ghost" className="h-9 gap-1.5 text-xs text-red-500"><Trash2 className="h-3.5 w-3.5" /> Remove</Button>}
        </div>
        {preview && preview !== photo && <p className="text-xs text-[#F59E0B]">Preview dikh raha hai - Save Photo dabao!</p>}
      </div>
    </div>
  );
}