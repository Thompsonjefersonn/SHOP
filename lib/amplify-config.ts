"use client"

import { Amplify } from "aws-amplify"

export function configureAmplify() {
  Amplify.configure({
    Auth: {
      Cognito: {
        // 1. Masukkan User Pool ID (Contoh: us-east-1_AbCdEf)
        userPoolId: process.env.NEXT_PUBLIC_COGNITO_USER_POOL_ID || "", 
        
        // 2. Masukkan App Client ID (Contoh: 5gth6...)
        userPoolClientId: process.env.NEXT_PUBLIC_COGNITO_CLIENT_ID || "", 
      },
    },
  })
}