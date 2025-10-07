// 📁 src/services/publicationService.ts

import { PNormale, PCommerciale, Publication } from "../types/types";
import { getToken } from "./AuthService";

// GET toutes les publications
export const getAllPublications = async (): Promise<Publication[]> => {
  try {
    console.log("➡️ GET /PNormales");

    const normaleRes = await fetch("https://localhost:7087/PNormales");
    if (!normaleRes.ok) throw new Error("Erreur GET PNormale");
    const normales: PNormale[] = await normaleRes.json();

    console.log("➡️ GET /PCommerciales");

    const commercialeRes = await fetch("https://localhost:7087/PCommerciales");
    if (!commercialeRes.ok) throw new Error("Erreur GET PCommerciale");
    const commerciales: PCommerciale[] = await commercialeRes.json();

    const all: Publication[] = [...normales, ...commerciales];
    console.log("✅ Total publications :", all.length);

    return all;
  } catch (error) {
    console.error("❌ Erreur API :", error);
    return [];
  }
};

// POST d'une publication normale (protégée)
export const ajouterPNormale = async (publication: Partial<PNormale>) => {
  try {
    const token = getToken();
    const response = await fetch("https://localhost:7087/PNormales/add", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(publication),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(
        `Erreur création publication : ${JSON.stringify(errorData)}`
      );
    }

    console.log("✅ Publication normale ajoutée !");
    return await response.json();
  } catch (error) {
    console.error("❌", error);
    throw error;
  }
};

// POST d'une publication commerciale (protégée)
export const ajouterPCommerciale = async (
  publication: Partial<PCommerciale>
) => {
  try {
    const token = getToken();
    const response = await fetch("https://localhost:7087/PCommerciales/add", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(publication),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(
        `Erreur création publication : ${JSON.stringify(errorData)}`
      );
    }

    console.log("✅ Publication commerciale ajoutée !");
    return await response.json();
  } catch (error) {
    console.error("❌", error);
    throw error;
  }
};

export const createPublication = async (
  data: Partial<PNormale | PCommerciale>,
  isCommerciale: boolean
): Promise<any> => {
  const token = getToken();
  const endpoint = isCommerciale
    ? "https://localhost:7087/PCommerciales/add"
    : "https://localhost:7087/PNormales/add";

  const res = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });

  if (!res.ok) {
    const error = await res.text();
    throw new Error(error);
  }

  return await res.json();
};
