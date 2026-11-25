/**
 * Revisión estática de accesibilidad y capas sobre el código de las pantallas (F3f).
 * No reemplaza la prueba con TalkBack en el teléfono (F4), pero impide volver a los errores de la v1.
 */
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

function archivos(dir: string): string[] {
  return readdirSync(dir).flatMap(n => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? archivos(p) : /\.tsx?$/.test(n) && !n.endsWith('.test.ts') ? [p] : [];
  });
}

const UI = [...archivos('src/app'), ...archivos('src/components')];
const fuente = (p: string) => readFileSync(p, 'utf8');

/** Etiquetas de apertura de un componente (desde `<Nombre` hasta el `>` que cierra la etiqueta). */
function etiquetas(texto: string, nombre: string): string[] {
  const r: string[] = [];
  const re = new RegExp(`<${nombre}[\\s>]`, 'g');
  for (let m = re.exec(texto); m; m = re.exec(texto)) {
    let prof = 0;
    let i = m.index + 1;
    for (; i < texto.length; i++) {
      const c = texto[i];
      if (c === '{') prof++;
      else if (c === '}') prof--;
      else if (c === '>' && prof === 0 && texto[i - 1] !== '=') break;
    }
    r.push(texto.slice(m.index, i + 1));
  }
  return r;
}

test('todo Pressable declara su rol para TalkBack', () => {
  for (const p of UI) {
    for (const e of etiquetas(fuente(p), 'Pressable')) {
      assert.match(e, /accessibilityRole=/, `${p}: Pressable sin accessibilityRole:\n${e.slice(0, 160)}`);
    }
  }
});

test('nunca se apaga la escala de letra del sistema', () => {
  for (const p of UI) assert.doesNotMatch(fuente(p), /allowFontScaling=\{false\}/, p);
});

test('los topes de escala son excepciones acotadas (≤ 1,5) y no tocan el texto corrido', () => {
  for (const p of UI) {
    for (const m of fuente(p).matchAll(/maxFontSizeMultiplier=\{([\d.]+)\}/g)) {
      assert.ok(Number(m[1]) >= 1.4 && Number(m[1]) <= 1.5, `${p}: tope ${m[1]}`);
    }
  }
});

test('capas: pantallas y componentes no importan Firebase, AsyncStorage, notificaciones ni sensores', () => {
  for (const p of UI) assert.doesNotMatch(fuente(p), /firebase|AsyncStorage|expo-notifications|expo-sensors/, p);
});

test('sin console.log en el código de la app', () => {
  for (const p of [...UI, ...archivos('src/hooks'), ...archivos('src/services')]) assert.doesNotMatch(fuente(p), /console\.log/, p);
});

test('las listas que crecen usan FlatList con keyExtractor', () => {
  for (const p of UI) {
    for (const e of etiquetas(fuente(p), 'FlatList')) assert.match(e, /keyExtractor=/, p);
  }
});

test('todo el texto pasa por components/Texto.tsx y todo campo por Campo.tsx (tamaño de letra elegido y tope)', () => {
  for (const p of UI) {
    if (p.endsWith('Texto.tsx') || p.endsWith('Campo.tsx')) continue;
    const imp = fuente(p).match(/import \{([^}]*)\} from 'react-native'/)?.[1] ?? '';
    const nombres = imp.split(',').map(n => n.trim());
    assert.ok(!nombres.includes('Text'), `${p}: importa Text de react-native`);
    assert.ok(!nombres.includes('TextInput'), `${p}: importa TextInput de react-native`);
  }
});
