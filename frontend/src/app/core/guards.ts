import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Role } from '../shared/models';
import { AuthService } from './auth.service';

const redirect = () => inject(Router).parseUrl(inject(AuthService).homeUrl());

export const roleGuard = (role: Role): CanActivateFn => () =>
  inject(AuthService).user()?.role === role ? true : redirect();

export const guestGuard: CanActivateFn = () => (inject(AuthService).user() ? redirect() : true);

export const homeGuard: CanActivateFn = () => redirect();
