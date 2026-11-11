import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import SectionCard from "./SectionCard";
import Avatar from "./Avatar";

function Field({ id, label, children }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id} className="text-[13px] font-semibold">{label}</Label>
      {children}
    </div>
  );
}

export default function ProfileSection({ user, onChange }) {
  const [form, setForm] = useState({ name: user.name, title: user.title, phone: user.phone, bio: user.bio });
  const [message, setMessage] = useState("");
  const fileRef = useRef(null);
  const set = (k) => (e) => { setForm((f) => ({ ...f, [k]: e.target.value })); setMessage(""); };

  function pickPhoto(e) {
    const file = e.target.files?.[0];
    if (file) onChange({ photo: URL.createObjectURL(file) });
  }

  function save(e) {
    e.preventDefault();
    if (!form.name.trim()) return setMessage("error:Full name is required.");
    // TODO: send `form` to your API
    onChange(form);
    setMessage("ok:Profile updated.");
  }

  return (
    <SectionCard title="Profile Settings" description="Update your photo and personal details.">
      <form onSubmit={save} className="space-y-5">
        <div className="flex items-center gap-4">
          <Avatar name={form.name || user.name} src={user.photo} className="h-16 w-16 text-lg" />
          <div>
            <input ref={fileRef} type="file" accept="image/*" onChange={pickPhoto} className="sr-only" aria-label="Upload profile photo" />
            <Button type="button" variant="outline" onClick={() => fileRef.current?.click()}>Change Photo</Button>
            <p className="mt-1 text-xs text-muted-foreground">JPG or PNG, shown only in this browser for now.</p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="p-name" label="Full Name"><Input id="p-name" value={form.name} onChange={set("name")} className="h-10" /></Field>
          <Field id="p-title" label="Role / Title"><Input id="p-title" value={form.title} onChange={set("title")} className="h-10" /></Field>
          <Field id="p-email" label="Email"><Input id="p-email" value={user.email} readOnly className="h-10 bg-muted/50" /></Field>
          <Field id="p-phone" label="Phone Number"><Input id="p-phone" type="tel" value={form.phone} onChange={set("phone")} className="h-10" /></Field>
        </div>

        <Field id="p-bio" label="Bio">
          <textarea id="p-bio" rows={3} value={form.bio} onChange={set("bio")} className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring" />
        </Field>

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-end">
          {message && (
            <p role="status" className={`text-sm ${message.startsWith("error") ? "text-red-600" : "text-green-600"}`}>{message.slice(message.indexOf(":") + 1)}</p>
          )}
          <Button type="submit" className="h-11 w-full sm:w-auto">Update Profile</Button>
        </div>
      </form>
    </SectionCard>
  );
}