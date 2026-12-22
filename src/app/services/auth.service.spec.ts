import { TestBed } from '@angular/core/testing';
import { Auth, OAuthCredential, User, UserCredential } from '@angular/fire/auth';
import { AuthService } from './auth.service';

interface AuthServiceTestHooks {
  signInWithGoogle(): Promise<UserCredential>;
  reauthenticateWithGoogle(user: User): Promise<UserCredential>;
  credentialFromResult(userCredential: UserCredential): OAuthCredential | null;
}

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
    const service = TestBed.inject(AuthService);
    const hooks = service as unknown as AuthServiceTestHooks;
    const reauthenticate = spyOn(hooks, 'reauthenticateWithGoogle').and.returnValue(Promise.resolve(userCredential));
    spyOn(hooks, 'credentialFromResult').and.returnValue(googleCredential);
    await service.ensureCalendarAccess();

    expect(reauthenticate).toHaveBeenCalledWith(authUser);
    expect(gapiMock.client.setToken).toHaveBeenCalledWith({ access_token: 'calendar-access-token' });
  });

  it('does not reauthenticate again while the cached Google token is valid', async () => {
    const googleCredential = { accessToken: 'calendar-access-token' } as OAuthCredential;
    const service = TestBed.inject(AuthService);
    const hooks = service as unknown as AuthServiceTestHooks;
    spyOn(hooks, 'signInWithGoogle').and.returnValue(Promise.resolve(userCredential));
    const reauthenticate = spyOn(hooks, 'reauthenticateWithGoogle').and.returnValue(Promise.resolve(userCredential));
    spyOn(hooks, 'credentialFromResult').and.returnValue(googleCredential);
    await service.login();
    await service.ensureCalendarAccess();

    expect(reauthenticate).not.toHaveBeenCalled();
    expect(gapiMock.client.setToken).toHaveBeenCalledWith({ access_token: 'calendar-access-token' });
  });
});
