"use client";

import { FormEvent, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import { GOALS, SUPPORTED_PLATFORMS, type Goal, type Platform } from "@/types/domain";

type FormState = {
  businessName: string;
  brandLogoUrl: string;
  menuWithPrices: string;
  businessDescription: string;
  goal: Goal;
  postingFrequency: "daily" | "weekly";
  onboardingNotes: string;
};

const defaultState: FormState = {
  businessName: "",
  brandLogoUrl: "",
  menuWithPrices: "",
  businessDescription: "",
  goal: "leads",
  postingFrequency: "daily",
  onboardingNotes: "",
};

export function OnboardingForm() {
  const router = useRouter();
  const [form, setForm] = useState<FormState>(defaultState);
  const [platforms, setPlatforms] = useState<Platform[]>(["instagram", "facebook"]);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string>("");

  const canSubmit = useMemo(() => {
    return (
      form.businessName.trim().length > 1 &&
      form.menuWithPrices.trim().length > 4 &&
      form.businessDescription.trim().length > 19 &&
      platforms.length > 0
    );
  }, [form, platforms]);

  const togglePlatform = (platform: Platform) => {
    setPlatforms((prev) =>
      prev.includes(platform) ? prev.filter((item) => item !== platform) : [...prev, platform],
    );
  };

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!canSubmit) {
      return;
    }

    setLoading(true);
    setResult("");

    try {
      const response = await fetch("/api/onboarding", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...form,
          platforms,
        }),
      });

      const payload = (await response.json()) as { message?: string; error?: string };
      if (!response.ok) {
        throw new Error(payload.error ?? "Unable to save onboarding");
      }

      setResult(payload.message ?? "Onboarding saved");
      setForm(defaultState);
      setPlatforms(["instagram", "facebook"]);
      router.push("/admin");
    } catch (error) {
      setResult(error instanceof Error ? error.message : "Unexpected error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="onboarding-card" onSubmit={onSubmit}>
      <h2>Business Onboarding</h2>
      <p>
        Add your business details once. The system uses this to generate daily social media
        content and creative assets.
      </p>

      <label>
        Business Name
        <input
          value={form.businessName}
          onChange={(event) => setForm((prev) => ({ ...prev, businessName: event.target.value }))}
          placeholder="Cafe Sunrise"
          required
        />
      </label>

      <label>
        Brand Logo URL
        <input
          value={form.brandLogoUrl}
          onChange={(event) => setForm((prev) => ({ ...prev, brandLogoUrl: event.target.value }))}
          placeholder="https://..."
        />
      </label>

      <label>
        Menu With Prices
        <textarea
          value={form.menuWithPrices}
          onChange={(event) => setForm((prev) => ({ ...prev, menuWithPrices: event.target.value }))}
          placeholder={"Burger - 8.99\nFries - 3.50\nCold Coffee - 2.99"}
          required
        />
      </label>

      <label>
        Business Description
        <textarea
          value={form.businessDescription}
          onChange={(event) =>
            setForm((prev) => ({ ...prev, businessDescription: event.target.value }))
          }
          placeholder="Describe your business, audience, and what makes your brand unique."
          required
        />
      </label>

      <label>
        Goal
        <select
          value={form.goal}
          onChange={(event) => setForm((prev) => ({ ...prev, goal: event.target.value as Goal }))}
        >
          {GOALS.map((goal) => (
            <option key={goal} value={goal}>
              {goal}
            </option>
          ))}
        </select>
      </label>

      <label>
        Posting Frequency
        <select
          value={form.postingFrequency}
          onChange={(event) =>
            setForm((prev) => ({ ...prev, postingFrequency: event.target.value as "daily" | "weekly" }))
          }
        >
          <option value="daily">Daily</option>
          <option value="weekly">Weekly</option>
        </select>
      </label>

      <fieldset>
        <legend>Platforms</legend>
        <div className="chips">
          {SUPPORTED_PLATFORMS.map((platform) => (
            <button
              key={platform}
              type="button"
              className={platforms.includes(platform) ? "chip active" : "chip"}
              onClick={() => togglePlatform(platform)}
            >
              {platform}
            </button>
          ))}
        </div>
      </fieldset>

      <label>
        Extra Notes
        <textarea
          value={form.onboardingNotes}
          onChange={(event) => setForm((prev) => ({ ...prev, onboardingNotes: event.target.value }))}
          placeholder="Offers, preferred tone, seasonal campaigns, location details..."
        />
      </label>

      {!canSubmit ? (
        <p className="form-hint">
          Fill in business name, menu with prices, and business description to enable saving.
        </p>
      ) : null}

      <button type="submit" disabled={loading} aria-disabled={loading}>
        {loading ? "Saving..." : "Save Onboarding"}
      </button>

      {result ? <p className="result">{result}</p> : null}
    </form>
  );
}
