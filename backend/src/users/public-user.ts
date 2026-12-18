import { Db, User } from '../database/models';

/** Только безопасные поля: логин и хеш пароля никогда не уходят клиенту */
export function toPublicUser(user: User, db: Db) {
  return {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    role: user.role,
    status: user.status,
    groupId: user.groupId,
    groupName: db.groups.find((g) => g.id === user.groupId)?.name,
  };
}
