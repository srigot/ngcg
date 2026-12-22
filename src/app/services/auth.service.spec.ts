import { TestBed } from '@angular/core/testing';
import { Auth, GoogleAuthProvider, OAuthCredential, User, UserCredential } from '@angular/fire/auth';
import * as firebaseAuth from '@angular/fire/auth';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let gapiMock: any;
  let authUser: User;
  let userCredential: UserCredential;

  beforeEach(() => {
    authUser = { uid: 'user-id' } as User;
    userCredential = { user: authUser } as UserCredential;
    gapiMock = {
      load: jasmine.createSpy('load').and.callFake((_modules, options) => options.callback()),
      client: {
        init: jasmine.createSpy('init').and.returnValue(Promise.resolve()),
        load: jasmine.createSpy('load').and.returnValue(Promise.resolve()),
        setToken: jasmine.createSpy('setToken'),
      },
    };
    (window as any).gapi = gapiMock;

    TestBed.configureTestingModule({
      providers: [
        { provide: Auth, useValue: { currentUser: authUser } },
      ],
    });
  });

  afterEach(() => {
    delete (window as any).gapi;
  });

  it('should be created', () => {
    const service: AuthService = TestBed.inject(AuthService);
    expect(service).toBeTruthy();
  });

  it('uses the gapi.load timeout callback option', () => {
    TestBed.inject(AuthService);

    const loadOptions = gapiMock.load.calls.mostRecent().args[1];
    expect(loadOptions.timeout).toBe(10000);
    expect(typeof loadOptions.ontimeout).toBe('function');
    expect(loadOptions.timeout_callback).toBeUndefined();
  });

  it('reauthenticates a persisted Firebase user and sets the Google Calendar token', async () => {
    const googleCredential = { accessToken: 'calendar-access-token' } as OAuthCredential;
    spyOn(firebaseAuth, 'reauthenticateWithPopup').and.returnValue(Promise.resolve(userCredential));
    spyOn(GoogleAuthProvider, 'credentialFromResult').and.returnValue(googleCredential);

    const service = TestBed.inject(AuthService);
    await service.ensureCalendarAccess();

    expect(firebaseAuth.reauthenticateWithPopup).toHaveBeenCalledWith(
      authUser,
      jasmine.any(GoogleAuthProvider),
    );
    expect(gapiMock.client.setToken).toHaveBeenCalledWith({ access_token: 'calendar-access-token' });
  });

  it('does not reauthenticate again while the cached Google token is valid', async () => {
    const googleCredential = { accessToken: 'calendar-access-token' } as OAuthCredential;
    spyOn(firebaseAuth, 'signInWithPopup').and.returnValue(Promise.resolve(userCredential));
    spyOn(firebaseAuth, 'reauthenticateWithPopup').and.returnValue(Promise.resolve(userCredential));
    spyOn(GoogleAuthProvider, 'credentialFromResult').and.returnValue(googleCredential);

    const service = TestBed.inject(AuthService);
    await service.login();
    await service.ensureCalendarAccess();

    expect(firebaseAuth.reauthenticateWithPopup).not.toHaveBeenCalled();
    expect(gapiMock.client.setToken).toHaveBeenCalledWith({ access_token: 'calendar-access-token' });
  });
});
