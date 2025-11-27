"use client";

import { Amplify } from "aws-amplify";
import { useEffect } from "react";

// Ambil variable
const userPoolId = "us-east-1_Co2WXz6xB";
const clientId = "3hck4nblqcvj2j7h6sis1rt9f2";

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