import { FirstLetterUpperPipe } from './first-letter-upper.pipe';

describe('FirstLetterUpperPipe', () => {
  const pipe = new FirstLetterUpperPipe();

  it('uppercases only the first letter', () => {
    expect(pipe.transform('hello world')).toBe('Hello world');
  });

  it('handles one-letter and empty strings', () => {
    expect(pipe.transform('a')).toBe('A');
    expect(pipe.transform('')).toBe('');
  });
});
