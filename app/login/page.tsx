"use client";

import React, { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { AlertCircle } from "lucide-react";
import { useAuth } from "@/lib/auth-context";

console.log("Cognito config (client):", {
  userPoolId: process.env.NEXT_PUBLIC_COGNITO_USER_POOL_ID,
  clientId: process.env.NEXT_PUBLIC_COGNITO_CLIENT_ID,
});

/**
 * Client-only login page using amazon-cognito-identity-js (SRP).
 * - dynamic import used so this file is safe with Next app-router (SSR).
 * - Tokens are stored via loginLocal() in AuthProvider (keystore + setUser).
 */

export default function LoginPage() {
  const router = useRouter();
  const cognitoUserRef = useRef<any | null>(null);
  const { loginLocal } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [needNewPassword, setNeedNewPassword] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  async function doClientLogin(username: string, pwd: string) {
    setError(null);
    setIsLoading(true);

    try {
      // dynamic import to avoid bundler/SSR issues
      const amazon = await import("amazon-cognito-identity-js");

      const poolData = {
        UserPoolId: process.env.NEXT_PUBLIC_COGNITO_USER_POOL_ID || "",
        ClientId: process.env.NEXT_PUBLIC_COGNITO_CLIENT_ID || "",
      };

      if (!poolData.UserPoolId || !poolData.ClientId) {
        throw new Error(
          "Cognito config missing. Check NEXT_PUBLIC_COGNITO_USER_POOL_ID and NEXT_PUBLIC_COGNITO_CLIENT_ID"
        );
      }

      const userPool = new amazon.CognitoUserPool(poolData);

      const authDetails = new amazon.AuthenticationDetails({
        Username: username,
        Password: pwd,
      });

      const cognitoUser = new amazon.CognitoUser({
        Username: username,
        Pool: userPool,
      });

      // save reference if challenge flows required
      cognitoUserRef.current = cognitoUser;

      await new Promise<void>((resolve, reject) => {
        cognitoUser.authenticateUser(authDetails, {
          onSuccess: (session: any) => {
            try {
              const idToken = session.getIdToken().getJwtToken();
              const accessToken = session.getAccessToken().getJwtToken();
              const refreshToken = session.getRefreshToken()?.getToken();

              // update AuthProvider (which will persist tokens and set user)
              loginLocal({
                idToken,
                accessToken,
                refreshToken,
              });

              resolve();
            } catch (e) {
              reject(e);
            }
          },
          onFailure: (err: any) => {
            reject(err);
          },
          newPasswordRequired: (userAttributes: any, requiredAttributes: any) => {
            // show new password UI
            setNeedNewPassword(true);
            setIsLoading(false);
            // keep cognitoUserRef to complete challenge later
            cognitoUserRef.current = cognitoUser;
          },
        });
      });

      // successful login
      setIsLoading(false);
      router.push("/products");
    } catch (err: any) {
      console.error("Login error:", err);
      const msg = err?.message ?? String(err);
      setError(msg);
      setIsLoading(false);
    }
  }

  async function completeNewPassword(newPwd: string) {
    setError(null);
    setIsLoading(true);
    try {
      const amazon = await import("amazon-cognito-identity-js");

      const cognitoUser = cognitoUserRef.current;
      if (!cognitoUser) throw new Error("No cognito user to complete challenge for");

      // complete new password; attributes object can be {} or include attributes
      cognitoUser.completeNewPasswordChallenge(
        newPwd,
        {},
        {
          onSuccess: (session: any) => {
            try {
              const idToken = session.getIdToken().getJwtToken();
              const accessToken = session.getAccessToken().getJwtToken();
              const refreshToken = session.getRefreshToken()?.getToken();

              // persist via AuthProvider
              loginLocal({
                idToken,
                accessToken,
                refreshToken,
              });

              setNeedNewPassword(false);
              setIsLoading(false);
              router.push("/products");
            } catch (e) {
              setIsLoading(false);
              setError("Error handling session after new password");
            }
          },
          onFailure: (err: any) => {
            console.error("completeNewPassword failed", err);
            setError(err?.message ?? "Failed to set new password");
            setIsLoading(false);
          },
        } as any
      );
    } catch (err: any) {
      console.error(err);
      setError(err?.message ?? "Something went wrong");
      setIsLoading(false);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const trimmed = email.trim();
    if (!trimmed || !password) {
      setError("Email and password are required");
      return;
    }
    doClientLogin(trimmed, password);
  }

  function handleNewPasswordSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!newPassword) {
      setError("New password required");
      return;
    }
    completeNewPassword(newPassword);
  }

  return (
    <div className="min-h-screen bg-neutral-50 flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-white rounded-lg border border-border p-8 space-y-6">
        <div className="text-center">
          <h1 className="text-3xl font-bold mb-2">Welcome Back</h1>
          <p className="text-neutral-600">Sign in to your ShopHub account</p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-3 flex gap-3 items-start">
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-red-600">{error}</p>
          </div>
        )}

        {!needNewPassword ? (
          <form onSubmit={handleSubmit} className="space-y-4" aria-describedby={error ? "login-error" : undefined}>
            <div>
              <label className="block text-sm font-medium mb-2">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder="you@example.com"
                required
                autoComplete="email"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder="••••••••"
                required
                autoComplete="current-password"
              />
            </div>

            <Button type="submit" size="lg" className="w-full" disabled={isLoading}>
              {isLoading ? "Signing in..." : "Sign In"}
            </Button>
          </form>
        ) : (
          <form onSubmit={handleNewPasswordSubmit} className="space-y-4">
            <p className="text-sm text-neutral-600">You must set a new password before continuing.</p>
            <div>
              <label className="block text-sm font-medium mb-2">New Password</label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder="New password"
              />
            </div>
            <Button type="submit" size="lg" className="w-full" disabled={isLoading}>
              {isLoading ? "Submitting..." : "Set new password"}
            </Button>
          </form>
        )}

        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-border" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="px-2 bg-white text-neutral-600">Demo Credentials</span>
          </div>
        </div>

        <div className="space-y-2">
          <Button
            type="button"
            variant="outline"
            className="w-full bg-transparent"
            onClick={() => {
              setEmail("user@test.com");
              setPassword("userpassword");
              doClientLogin("user@test.com", "userpassword");
            }}
            disabled={isLoading}
          >
            Demo Customer
          </Button>
          <Button
            type="button"
            variant="outline"
            className="w-full bg-transparent"
            onClick={() => {
              setEmail("admin@test.com");
              setPassword("adminpassword");
              doClientLogin("admin@test.com", "adminpassword");
            }}
            disabled={isLoading}
          >
            Demo Admin
          </Button>
        </div>

        <p className="text-center text-sm text-neutral-600">
          Don't have an account?{" "}
          <Link href="/register" className="text-primary hover:underline font-medium">
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
}
