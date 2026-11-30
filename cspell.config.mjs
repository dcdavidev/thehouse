import recommended from '@dcdavidev/cspell-config/configs/recommended';

export default {
  ...recommended,
  words: [...recommended.words, 'libc'],
};
