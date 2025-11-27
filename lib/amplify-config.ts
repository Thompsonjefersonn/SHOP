"use client"

import { Amplify } from "aws-amplify"

export function configureAmplify() {
  Amplify.configure({
    Auth: {
      Cognito: {
        // 1. Masukkan User Pool ID (Contoh: us-east-1_AbCdEf)
        userPoolId: "us-east-1_Co2WXz6xB", 
        
        // 2. Masukkan App Client ID (Contoh: 5gth6...)
        userPoolClientId: "3hck4nblqcvj2j7h6sis1rt9f2", 
      },
    },
  })
}