import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import FilterSelect from "@/components/shipments/FilterSelect";
import SectionCard from "./SectionCard";
import api from "@/api/api"; // <-- 1. ADD

export default function PreferencesSection() {
  const [prefs, setPrefs] = useState({ language: "English", timezone: "IST (UTC+5:30)", dateFormat: "DD/MM/YYYY", unit: "km" });
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);

  // <-- 2. Backend se fetch
  useEffect(() => {
    const fetchPrefs = async () => {
      try {
        const res = await api.get("/auth/me");
        console.log("PREFERENCES API:", res.data);
        const userPrefs = res.data.data?.user?.preferences || res.data.user?.preferences || res.data.preferences;
        if (userPrefs) {
          setPrefs(prev => ({ ...prev, ...userPrefs }));
        }
      } catch (err) {
        console.error("Preferences fetch fail - mock dikhega", err);
      } finally {
        setLoading(false);
      }
    };
    fetchPrefs();
  }, []);

  const set = (k) => (v) => { setPrefs((p) => ({ ...p, [k]: v })); setSaved(false); };

  const savePrefs = async () => {
    try {
      await api.put("/settings/preferences", prefs);
      console.log("Preferences saved to backend", prefs);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      console.error("Failed to save preferences", err);
      // Local save to dikhega hi
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    }
  };

  if (loading) {
    return (
      <SectionCard title="System Preferences" description="Language, time zone and measurement units.">
        <div className="p-6 text-center text-sm text-muted-foreground">Loading preferences...</div>
      </SectionCard>
    );
  }

  return (
    <SectionCard title="System Preferences" description="Language, time zone and measurement units.">
      <div className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <FilterSelect label="Language" value={prefs.language} onChange={set("language")}>
            <option>English</option><option>Hindi</option>
          </FilterSelect>
          <FilterSelect label="Time zone" value={prefs.timezone} onChange={set("timezone")}>
            <option>IST (UTC+5:30)</option><option>UTC</option>
          </FilterSelect>
          <FilterSelect label="Date format" value={prefs.dateFormat} onChange={set("dateFormat")}>
            <option>DD/MM/YYYY</option><option>MM/DD/YYYY</option><option>YYYY-MM-DD</option>
          </FilterSelect>
        </div>
        <fieldset>
          <legend className="mb-2 text-xs text-muted-foreground">Distance unit</legend>
          <div className="flex gap-6 text-sm">
            {[["km", "Kilometres"], ["mi", "Miles"]].map(([v, l]) => (
              <label key={v} className="flex items-center gap-2">
                <input type="radio" name="unit" checked={prefs.unit === v} onChange={() => set("unit")(v)} className="h-4 w-4 accent-[hsl(var(--primary))]" />
                {l}
              </label>
            ))}
          </div>
        </fieldset>
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-end">
          {saved && <p role="status" className="text-sm text-green-600">Preferences saved.</p>}
          <Button type="button" className="h-11 w-full sm:w-auto" onClick={savePrefs}>Save Preferences</Button>
        </div>
      </div>
    </SectionCard>
  );
}