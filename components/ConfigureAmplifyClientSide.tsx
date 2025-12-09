"use client";

import { Amplify } from "aws-amplify";
import { useEffect } from "react";

// Ambil variable
const userPoolId = process.env.NEXT_PUBLIC_COGNITO_USER_POOL_ID;
const clientId = process.env.NEXT_PUBLIC_COGNITO_CLIENT_ID;

// Config object
const authConfig = {
  Auth: {
    Cognito: {
      userPoolId: userPoolId || "", // Default string kosong biar gak error undefined
      userPoolClientId: clientId || "",
      loginWith: {
        email: true, 
      }
    }
  }
};

// Konfigurasi
Amplify.configure(authConfig, { ssr: true });

export default function ConfigureAmplifyClientSide() {
  // DEBUGGING: Cek apakah env variable terbaca di console browser
  useEffect(() => {
    console.log("Checking Amplify Config:", {
      userPoolId: userPoolId ? "Loaded ✅" : "MISSING ❌",
      clientId: clientId ? "Loaded ✅" : "MISSING ❌",
      fullConfig: authConfig
    });
  }, []);

  return null;
}