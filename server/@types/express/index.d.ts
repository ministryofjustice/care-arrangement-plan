import { Plan } from '../plan';

export declare module 'express-session' {
  // Declare that the session.d.ts will potentially contain these additional fields
  interface SessionData {
    nowInMinutes: number;
    pageHistory: string[];
    previousPage: string;
    lang: string;
    returnUrl?: string;
    continueWithoutSignIn?: boolean;
    oneLoginRequest?: {
      state: string;
      nonce: string;
      codeVerifier: string;
    };
    oneLogin?: {
      sub: string;
      email?: string;
      emailVerified?: boolean;
      idToken: string;
    };
    plans?: Plan[];
  }
}

export declare global {
  namespace Express {
    interface Request {
      flash(type: 'errors'): ValidationError[];
      flash(type: 'errors', message: ValidationError[]): number;
      flash(type: 'formValues'): Record<string, string | string[] | number[]>[];
      flash(type: 'formValues', message: Record<string, string | string[] | number[]>): number;
    }

    interface Locals {
      analyticsEnabled?: boolean;
      analyticsEnvironmentEnabled?: boolean;
      ga4Id?: string;
    }
  }
}
