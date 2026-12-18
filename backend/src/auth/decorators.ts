import { createParamDecorator, ExecutionContext, SetMetadata } from '@nestjs/common';
import { Role } from '../database/models';

/** Маршрут доступен без токена */
export const Public = () => SetMetadata('public', true);

/** Маршрут доступен только перечисленным ролям */
export const Roles = (...roles: Role[]) => SetMetadata('roles', roles);

/** Текущий пользователь (его кладёт в запрос AuthGuard) */
export const CurrentUser = createParamDecorator(
  (_: unknown, context: ExecutionContext) => context.switchToHttp().getRequest().user,
);
