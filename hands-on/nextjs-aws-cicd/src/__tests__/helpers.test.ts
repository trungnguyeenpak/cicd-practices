import { add, greet } from '../utils/helpers';

describe('helpers', () => {
  test('add() returns correct sum', () => {
    expect(add(2, 3)).toBe(5);
    expect(add(-1, 1)).toBe(0);
  });

  test('greet() returns greeting string', () => {
    expect(greet('World')).toBe('Hello, World!');
    expect(greet('CI/CD')).toBe('Hello, CI/CD!');
  });
});
