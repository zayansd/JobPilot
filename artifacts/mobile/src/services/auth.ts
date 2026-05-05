import { auth, googleProvider } from '../lib/firebase';
import { signInWithCredential, GoogleAuthProvider, User } from 'firebase/auth';
import * as AuthSession from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';

WebBrowser.maybeCompleteAuthSession();

export async function signInWithGoogle(): Promise<User | null> {
  try {
    const redirectUri = AuthSession.makeRedirectUri({
      useProxy: true,
    });

    const request = new AuthSession.AuthRequest({
      clientId: process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID!,
      scopes: ['openid', 'profile', 'email'],
      responseType: AuthSession.ResponseType.Token,
      redirectUri,
      additionalParameters: {},
      prompt: AuthSession.Prompt.SelectAccount,
    });

    const result = await request.promptAsync({
      authorizationEndpoint: 'https://accounts.google.com/oauth/v2/auth',
    });

    if (result.type === 'success' && result.params.access_token) {
      const credential = GoogleAuthProvider.credential(null, result.params.access_token);
      const userCredential = await signInWithCredential(auth, credential);
      return userCredential.user;
    }

    return null;
  } catch (error) {
    console.error('Google Sign-In error:', error);
    return null;
  }
}

export async function signOutFromFirebase() {
  await auth.signOut();
}