import { describe, expect, it } from "vitest";
import {
  digitsOnly,
  directionsHref,
  enquiryMessage,
  mapEmbedSrc,
  telHref,
  topicMessage,
  venueWhatsappHref,
  venueWhatsappTopicHref,
  whatsappHref,
} from "./contact";
import { site } from "@/content/site";

describe("digitsOnly", () => {
  it("removes separators and spaces", () => {
    expect(digitsOnly("082-416 155")).toBe("082416155");
  });
});

describe("telHref", () => {
  it("drops the trunk zero from Nepali landlines", () => {
    expect(telHref("082-416155")).toBe("tel:+97782416155");
  });
  it("keeps mobile numbers intact", () => {
    expect(telHref("9857860011")).toBe("tel:+9779857860011");
  });
  it("throws on an empty number", () => {
    expect(() => telHref("--")).toThrow();
  });
  it("builds a valid href for every configured number", () => {
    for (const p of site.phones) {
      expect(telHref(p.digits)).toMatch(/^tel:\+977\d{8,10}$/);
    }
  });
});

describe("whatsappHref", () => {
  it("returns a bare wa.me link without a message", () => {
    expect(whatsappHref("984-3084204")).toBe("https://wa.me/9779843084204");
  });
  it("ignores a whitespace-only message", () => {
    expect(whatsappHref("9843084204", "   ")).toBe("https://wa.me/9779843084204");
  });
  it("URL-encodes the message", () => {
    const href = whatsappHref("9843084204", "Hi & hello? 100%");
    expect(href).toBe("https://wa.me/9779843084204?text=Hi%20%26%20hello%3F%20100%25");
    expect(new URL(href).searchParams.get("text")).toBe("Hi & hello? 100%");
  });
});

describe("enquiryMessage", () => {
  it("asks a question rather than claiming a booking", () => {
    const msg = enquiryMessage("Wedding");
    expect(msg).toContain("ask about holding a wedding");
    expect(msg.toLowerCase()).not.toMatch(/\bbook(ed|ing)?\b|confirm|reserv/);
  });
  it("has a general fallback", () => {
    expect(enquiryMessage()).toContain(site.name);
  });
});

describe("venueWhatsappHref", () => {
  it("uses the configured WhatsApp number and pre-fills the occasion", () => {
    const url = new URL(venueWhatsappHref("Pasni"));
    expect(url.origin + url.pathname).toBe(`https://wa.me/977${site.whatsapp.digits}`);
    expect(url.searchParams.get("text")).toContain("pasni");
  });
});

describe("maps links", () => {
  it("points directions at the verified pin", () => {
    expect(directionsHref()).toBe("https://www.google.com/maps/dir/?api=1&destination=28.1333106,82.2871171");
  });
  it("builds a keyless embed", () => {
    expect(mapEmbedSrc()).toContain("output=embed");
    expect(mapEmbedSrc()).toContain("28.1333106,82.2871171");
  });
});

describe("venueWhatsappTopicHref", () => {
  it("asks about one part of the venue, never books it", () => {
    expect(topicMessage("the residency rooms")).toBe("Namaste! I'd like to ask about the residency rooms at Metro Hospitality.");
    const url = new URL(venueWhatsappTopicHref("the coffee shop"));
    expect(url.pathname).toBe(`/977${site.whatsapp.digits}`);
    expect(url.searchParams.get("text")).toContain("ask about the coffee shop");
  });
});
