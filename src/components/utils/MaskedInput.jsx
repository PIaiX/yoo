"use client";

import { forwardRef, useCallback, useLayoutEffect, useRef } from "react";

/**
 * Замена `react-input-mask`.
 *
 * Оригинал вызывал `ReactDOM.findDOMNode`, удалённый в React 19 (его
 * использует Next.js) — страницы входа/корзины/адресов падали с
 * «o.findDOMNode is not a function».
 *
 * Маска форматируется в capture-фазе события `input`, поэтому значение
 * успевает нормализоваться до обработчиков `onChange` (включая
 * react-hook-form).
 *
 * `9` — цифра, `a` — буква, `*` — любой символ.
 */

const TOKENS = { 9: /\d/, a: /[a-zа-яё]/i, "*": /./ };

const isEditable = (char) => Boolean(TOKENS[char]);

/**
 * Идём по маске и значению одновременно: литералы маски (`+`, `7`, `(`…)
 * «съедают» только сами себя, а токены забирают подходящие символы.
 * Так литерал `7` в `+7(...)` не попадает в номер (был баг: каждая цифра
 * добавляла лишнюю 7).
 */
const extractChars = (value, mask) => {
  const chars = [];
  const raw = String(value ?? "");
  let vi = 0;

  for (let mi = 0; mi < mask.length && vi < raw.length; mi += 1) {
    const token = mask[mi];

    if (isEditable(token)) {
      while (vi < raw.length && !TOKENS[token].test(raw[vi])) vi += 1;
      if (vi < raw.length) {
        chars.push(raw[vi]);
        vi += 1;
      }
    } else if (raw[vi] === token) {
      vi += 1;
    }
  }

  // остаток цифр за пределами маски игнорируем (маска задаёт формат)
  return chars;
};

export const applyMask = (value, mask) => {
  if (!mask) return value;

  let chars = extractChars(value, mask);

  // «8 912…» для масок вида +7(...): отбрасываем ведущую восьмёрку
  if (
    chars[0] === "8" &&
    mask.replace(/[^9a*]/g, "").length === chars.length - 1 &&
    /^\+7/.test(mask)
  ) {
    chars = chars.slice(1);
  }

  let result = "";
  let index = 0;

  for (const token of mask) {
    if (index >= chars.length) break;
    if (isEditable(token)) {
      result += chars[index];
      index += 1;
    } else {
      result += token;
    }
  }

  return result;
};

const MaskedInput = forwardRef(function MaskedInput(
  { mask, defaultValue, inputMode = "tel", type = "tel", ...rest },
  ref
) {
  const innerRef = useRef(null);

  const setRefs = useCallback(
    (node) => {
      innerRef.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    },
    [ref]
  );

  useLayoutEffect(() => {
    const node = innerRef.current;
    if (!node) return;
    if (node.value && node.value !== applyMask(node.value, mask)) {
      node.value = applyMask(node.value, mask);
    }
  }, [mask]);

  const handleInput = (event) => {
    const node = event.target;
    const formatted = applyMask(node.value, mask);

    if (node.value !== formatted) {
      const caretAtEnd = node.selectionStart === node.value.length;
      node.value = formatted;
      if (caretAtEnd) {
        try {
          node.setSelectionRange(formatted.length, formatted.length);
        } catch (error) {
          // не все типы input поддерживают выделение
        }
      }
    }
  };

  return (
    <input
      ref={setRefs}
      type={type}
      inputMode={inputMode}
      onInputCapture={handleInput}
      defaultValue={defaultValue ? applyMask(defaultValue, mask) : defaultValue}
      {...rest}
    />
  );
});

export default MaskedInput;
