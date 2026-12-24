import { Injectable } from '@angular/core';
import { Auth, GoogleAuthProvider, OAuthCredential, reauthenticateWithPopup, signInWithPopup, signOut, user, User, UserCredential } from '@angular/fire/auth';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

declare let gapi: any;

const SCOPE = 'https://www.googleapis.com/auth/calendar';
const DISCOVERY_DOCS = ['https://www.googleapis.com/discovery/v1/apis/calendar/v3/rest'];
const CALENDAR_TOKEN_LIFETIME = 55 * 60 * 1000;

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private clientReady: Promise<void>;
  private calendarAccessToken: string | null = null;
  private calendarTokenUserId: string | null = null;
  private calendarTokenExpiresAt = 0;

  constructor(
    private _auth: Auth,
  ) {
    this.clientReady = this.initClient();
  }

  private initClient(): Promise<void> {
    return new Promise((resolve, reject) => {
      gapi.load('client:auth2', {
        callback: async () => {
          try {
            await gapi.client.init({
              apiKey: environment.firebase.apiKey,
              clientId: environment.firebase.clientId,
              discoveryDocs: DISCOVERY_DOCS,
              scope: SCOPE,
            });
            await gapi.client.load('calendar', 'v3');
            resolve();
          } catch (error) {
            reject(error);
          }
        },
        onerror: (error: unknown) => reject(error),
        timeout: 10000,
        ontimeout: () => reject(new Error('Google API client initialization timed out')),
      });
    });
  }

  async login(): Promise<UserCredential> {
    const userCredential = await this.signInWithGoogle();
    this.cacheCalendarAccessToken(userCredential);
    return userCredential;
  }

  async logout(): Promise<void> {
    await signOut(this._auth);
    this.clearCalendarAccessToken();
  }

  async ensureCalendarAccess(): Promise<void> {
    await this.clientReady;

    const currentUser = this._auth.currentUser;
    if (!currentUser) {
      throw new Error('A signed-in user is required to access Google Calendar');
    }

    if (
      this.calendarAccessToken &&
      this.calendarTokenUserId === currentUser.uid &&
      Date.now() < this.calendarTokenExpiresAt
    ) {
      gapi.client.setToken({ access_token: this.calendarAccessToken });
      return;
    }

    const userCredential = await this.reauthenticateWithGoogle(currentUser);
    this.cacheCalendarAccessToken(userCredential);
    if (!this.calendarAccessToken) {
      throw new Error('Google did not provide an access token for Calendar');
    }
    gapi.client.setToken({ access_token: this.calendarAccessToken });
  }

  private googleProvider(): GoogleAuthProvider {
    const provider = new GoogleAuthProvider();
    provider.addScope(SCOPE);
    return provider;
  }

  private cacheCalendarAccessToken(userCredential: UserCredential): void {
    const credential = this.credentialFromResult(userCredential);
    this.calendarAccessToken = credential?.accessToken ?? null;
    this.calendarTokenUserId = this.calendarAccessToken ? userCredential.user.uid : null;
    this.calendarTokenExpiresAt = this.calendarAccessToken ? Date.now() + CALENDAR_TOKEN_LIFETIME : 0;
  }

  private clearCalendarAccessToken(): void {
    this.calendarAccessToken = null;
    this.calendarTokenUserId = null;
    this.calendarTokenExpiresAt = 0;
  }

  protected signInWithGoogle(): Promise<UserCredential> {
    return signInWithPopup(this._auth, this.googleProvider());
  }

  protected reauthenticateWithGoogle(currentUser: User): Promise<UserCredential> {
    return reauthenticateWithPopup(currentUser, this.googleProvider());
  }

  protected credentialFromResult(userCredential: UserCredential): OAuthCredential | null {
    return GoogleAuthProvider.credentialFromResult(userCredential);
  }

  get user$(): Observable<User | null> {
    return user(this._auth);
  }
}
