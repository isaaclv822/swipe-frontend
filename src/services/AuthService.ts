import axios from "axios";

interface LoginResponse {
  token: string;
}

// interface RegisterStandardData {
//   nom: string;
//   prenom: string;
//   userName: string;
//   motDePasse: string;
//   adresseMail: string;
//   numeroDeTelephone?: string;
// }

// interface RegisterEntrepriseData {
//   nom: string;
//   siret: string;
//   statutJuridique: string;
// }

type PublicationResponse = any;

export const login = async (email: string, password: string): Promise<string> => {
  try {
    const response = await axios.post<LoginResponse>(`https://localhost:7087/Authentification/login`, {
      email,
      password,
    });

    const token = response.data.token;
    localStorage.setItem("token", token);
    return token;
  } catch (error: any) {
    console.error("Erreur AuthService:", error.response?.data || error.message);
    throw error;
  }
};

export const getToken = (): string | null => {
  return localStorage.getItem("token");
};

export const logout = (): void => {
  localStorage.removeItem("token");
};

export const isLoggedIn = (): boolean => {
  return !!localStorage.getItem("token");
};

// export const registerStandard = async (data: RegisterStandardData): Promise<boolean> => {
//   try {
//     const response = await axios.post(`https://localhost:7087/Authentification/register`, data);
//     return response.status === 200;
//   } catch (error: any) {
//     console.error("Erreur d'inscription standard:", error.response?.data || error.message);
//     return false;
//   }
// };
export const registerStandard = async (data: {
  nom: string;
  prenom: string;
  userName: string;
  password: string;
  email: string;
  phoneNumber: string;
}): Promise<boolean> => {
  try {
    console.log("Payload envoyé:", JSON.stringify(data, null, 2));
    const response = await axios.post("https://localhost:7087/Authentification/register", data, {
      headers: {
        "Content-Type": "application/json",
      },
    });

    return response.status === 200;
  } catch (error: any) {
    if (error.response) {
      console.error("Erreur d'inscription standard:", error.response.status, error.response.data);
      alert(`Erreur ${error.response.status}: ${JSON.stringify(error.response.data)}`);
    } else {
      console.error("Erreur d'inscription standard:", error.message);
      alert(`Erreur: ${error.message}`);
    }
    return false;
  }
};

export const registerEntreprise = async (data: {
  nom: string;
  siret: string;
  statutJuridique: string;
}): Promise<boolean> => {
  try {
    const token = localStorage.getItem("token");  

    const response = await axios.post(
      `https://localhost:7087/entreprises/add`,
      data,
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: token ? `Bearer ${token}` : "", 
        },
      }
    );

    return response.status === 200;
  } catch (error: any) {
    console.error("Erreur d'inscription entreprise:", error.response?.data || error.message);
    return false;
  }
};
export const createPublication = async (
  data: Partial<any>,
  isCommerciale: boolean
): Promise<PublicationResponse> => {
  const token = getToken();
  const endpoint = isCommerciale
    ? `https://localhost:7087/PCommerciales/add`
    : `https://localhost:7087/PNormales/add`;

  try {
    const response = await axios.post<PublicationResponse>(endpoint, data, {
      headers: {
        "Content-Type": "application/json",
        Authorization: `${token}`,
      },
    });
    return response.data;
  } catch (error: any) {
    console.error("Erreur création publication:", error.response?.data || error.message);
    throw error;
  }
};
