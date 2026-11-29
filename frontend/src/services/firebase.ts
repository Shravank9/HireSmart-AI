import { initializeApp } from 'firebase/app';
import {
  getAuth,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  ConfirmationResult
} from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyA8U8S3_RcFA7_orDbXURAi0vd1rKX54gc",
  authDomain: "hiresmart-ai-516210.firebaseapp.com",
  projectId: "hiresmart-ai-516210",
  storageBucket: "hiresmart-ai-516210.firebasestorage.app",
  messagingSenderId: "745298904902",
  appId: "1:745298904902:web:6a75e81602994044410747",
  measurementId: "G-Z5TC73Y2CT"
};

// Initialize Firebase App
export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);

// Keep confirmation result in memory for current verification
let currentConfirmationResult: ConfirmationResult | null = null;

/**
 * Clean phone number to E.164 format (+919876543210)
 */
export function formatE164(countryCode: string, phone: string): string {
  const cleanCode = countryCode.trim().startsWith('+') ? countryCode.trim() : `+${countryCode.trim()}`;
  const cleanPhone = phone.replace(/\D/g, '');
  return `${cleanCode}${cleanPhone}`;
}

/**
 * Initialize invisible reCAPTCHA verifier attached to a DOM container ID
 */
export function setupRecaptcha(containerId: string = 'recaptcha-container'): RecaptchaVerifier {
  // Ensure container element exists in DOM
  let containerEl = document.getElementById(containerId);
  if (!containerEl) {
    containerEl = document.createElement('div');
    containerEl.id = containerId;
    document.body.appendChild(containerEl);
  }

  // Clear any existing verifier on window if present
  if ((window as any).recaptchaVerifier) {
    try {
      (window as any).recaptchaVerifier.clear();
    } catch { }
  }

  const verifier = new RecaptchaVerifier(auth, containerEl, {
    size: 'invisible',
    callback: () => {
      // reCAPTCHA solved - will allow signInWithPhoneNumber
    },
    'expired-callback': () => {
      console.warn('reCAPTCHA expired. User should try again.');
    }
  });

  (window as any).recaptchaVerifier = verifier;
  return verifier;
}

/**
 * Send real SMS OTP to phone number using Google Firebase Phone Auth
 */
export async function sendFirebasePhoneOtp(
  phoneNumberE164: string,
  containerId: string = 'recaptcha-container'
): Promise<ConfirmationResult> {
  const verifier = setupRecaptcha(containerId);
  try {
    await verifier.render();
  } catch (renderErr) {
    console.warn('reCAPTCHA render notice:', renderErr);
  }
  const confirmationResult = await signInWithPhoneNumber(auth, phoneNumberE164, verifier);
  currentConfirmationResult = confirmationResult;
  return confirmationResult;
}

/**
 * Verify the OTP code sent by Firebase SMS
 */
export async function verifyFirebasePhoneOtp(code: string): Promise<boolean> {
  if (!currentConfirmationResult) {
    throw new Error('No pending phone verification. Please request a new SMS code.');
  }
  const result = await currentConfirmationResult.confirm(code);
  return !!result.user;
}

export function getCurrentConfirmationResult(): ConfirmationResult | null {
  return currentConfirmationResult;
}
