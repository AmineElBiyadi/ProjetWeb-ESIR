import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { UserInput } from './userInput.js';

async function errorsFor(body: object): Promise<string[]> {
  const errors = await validate(plainToInstance(UserInput, body));
  return errors.map((error) => error.property);
}

describe('UserInput validation', () => {
  const valid = { firstname: 'Jane', lastname: 'Doe', age: 30, password: 'password1' };

  it('should accept a valid user', async () => {
    expect(await errorsFor(valid)).toEqual([]);
  });

  it('should accept a user without password (profile update)', async () => {
    const { password: _password, ...withoutPassword } = valid;
    expect(await errorsFor(withoutPassword)).toEqual([]);
  });

  it('should reject an age under 18', async () => {
    expect(await errorsFor({ ...valid, age: 15 })).toEqual(['age']);
  });

  it('should reject an empty first name', async () => {
    expect(await errorsFor({ ...valid, firstname: '' })).toEqual(['firstname']);
  });

  it('should reject a password shorter than 8 characters', async () => {
    expect(await errorsFor({ ...valid, password: 'short' })).toEqual(['password']);
  });
});