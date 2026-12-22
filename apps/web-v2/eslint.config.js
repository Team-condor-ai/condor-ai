import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
    },
  },
  // El portal del cliente no puede traer nada del equipo, ni siquiera un tipo: así su descarga no lleva código interno
  // y nadie reusa por descuido una consulta que lee tablas completas. Lo compartido vive en disenio/, auth/, chat/ y legal/.
  {
    files: ['src/portal/cliente/**/*.{ts,tsx}', 'src/portal/disenio/Marco.tsx', 'src/portal/chat/{datos,Conversacion}.{ts,tsx}', 'src/portal/legal/{Puerta,MiCuentaLegal,Lector}.tsx', 'src/portal/legal/{datos,terminos}.ts'],
    rules: {
      'no-restricted-imports': ['error', { patterns: [{ group: ['**/staff', '**/staff/**', '**/equipo-chat/**', '**/cotizador/**', '**/BuscadorGlobal'], message: 'Es código del equipo: el portal del cliente no lo puede importar.' }] }],
    },
  },
  {
    files: ['src/portal/cliente/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-syntax': ['error', { selector: "CallExpression[callee.object.name='sb'][callee.property.name='from']", message: 'El portal del cliente lee por funciones (sb.rpc), nunca tablas directo.' }],
    },
  },
])
