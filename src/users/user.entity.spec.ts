import { User } from './user.entity.js';

describe('User entity', () => {
  it('should never include the password when serialized to JSON', () => {
    const user = Object.assign(new User(), {
      id: 1,
      lastname: 'Doe',
      firstname: 'John',
      age: 23,
      password: '$2b$10$hash',
    });

    const json = JSON.parse(JSON.stringify(user));

    expect(json.password).toBeUndefined();
    expect(json).toMatchObject({ id: 1, lastname: 'Doe', firstname: 'John', age: 23 });
  });
});