import { dirname } from 'path';
import { fileURLToPath } from 'url';
import { FlatCompat } from '@eslint/eslintrc';

const compat = new FlatCompat({ baseDirectory: dirname(fileURLToPath(import.meta.url)) });

const config = [
  { ignores: ['.next/**', 'node_modules/**', 'next-env.d.ts', 'public/**'] },   // public/lab/esp32 는 옮겨 온 실험대 원본(정적 JS)
  ...compat.extends('next/core-web-vitals', 'next/typescript'),
];

export default config;
