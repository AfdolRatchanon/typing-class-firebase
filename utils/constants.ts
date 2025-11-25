
import { KeyConfig } from '../types';

export const KEYBOARD_LAYOUT: KeyConfig[][] = [
  // Row 1
  [
    { key: '`', code: 'Backquote', finger: 'lp', labelEn: '`', labelTh: '_', shiftEn: '~', shiftTh: '%' },
    { key: '1', code: 'Digit1', finger: 'lp', labelEn: '1', labelTh: 'ๅ', shiftEn: '!', shiftTh: '+' },
    { key: '2', code: 'Digit2', finger: 'lr', labelEn: '2', labelTh: '/', shiftEn: '@', shiftTh: '๑' },
    { key: '3', code: 'Digit3', finger: 'lm', labelEn: '3', labelTh: '-', shiftEn: '#', shiftTh: '๒' },
    { key: '4', code: 'Digit4', finger: 'li', labelEn: '4', labelTh: 'ภ', shiftEn: '$', shiftTh: '๓' },
    { key: '5', code: 'Digit5', finger: 'li', labelEn: '5', labelTh: 'ถ', shiftEn: '%', shiftTh: '๔' },
    { key: '6', code: 'Digit6', finger: 'ri', labelEn: '6', labelTh: 'ุ', shiftEn: '^', shiftTh: 'ู' },
    { key: '7', code: 'Digit7', finger: 'ri', labelEn: '7', labelTh: 'ึ', shiftEn: '&', shiftTh: '฿' },
    { key: '8', code: 'Digit8', finger: 'rm', labelEn: '8', labelTh: 'ค', shiftEn: '*', shiftTh: '๕' },
    { key: '9', code: 'Digit9', finger: 'rr', labelEn: '9', labelTh: 'ต', shiftEn: '(', shiftTh: '๖' },
    { key: '0', code: 'Digit0', finger: 'rp', labelEn: '0', labelTh: 'จ', shiftEn: ')', shiftTh: '๗' },
    { key: '-', code: 'Minus', finger: 'rp', labelEn: '-', labelTh: 'ข', shiftEn: '_', shiftTh: '๘' },
    { key: '=', code: 'Equal', finger: 'rp', labelEn: '=', labelTh: 'ช', shiftEn: '+', shiftTh: '๙' },
    { key: 'Backspace', code: 'Backspace', finger: 'rp', labelEn: 'Bksp', labelTh: 'Bksp' }
  ],
  // Row 2
  [
    { key: 'Tab', code: 'Tab', finger: 'lp', labelEn: 'Tab', labelTh: 'Tab' },
    { key: 'q', code: 'KeyQ', finger: 'lp', labelEn: 'q', labelTh: 'ๆ', shiftEn: 'Q', shiftTh: '๐' },
    { key: 'w', code: 'KeyW', finger: 'lr', labelEn: 'w', labelTh: 'ไ', shiftEn: 'W', shiftTh: '"' },
    { key: 'e', code: 'KeyE', finger: 'lm', labelEn: 'e', labelTh: 'ำ', shiftEn: 'E', shiftTh: 'ฎ' },
    { key: 'r', code: 'KeyR', finger: 'li', labelEn: 'r', labelTh: 'พ', shiftEn: 'R', shiftTh: 'ฑ' },
    { key: 't', code: 'KeyT', finger: 'li', labelEn: 't', labelTh: 'ะ', shiftEn: 'T', shiftTh: 'ธ' },
    { key: 'y', code: 'KeyY', finger: 'ri', labelEn: 'y', labelTh: 'ั', shiftEn: 'Y', shiftTh: 'ํ' },
    { key: 'u', code: 'KeyU', finger: 'ri', labelEn: 'u', labelTh: 'ี', shiftEn: 'U', shiftTh: '๊' },
    { key: 'i', code: 'KeyI', finger: 'rm', labelEn: 'i', labelTh: 'ร', shiftEn: 'I', shiftTh: 'ณ' },
    { key: 'o', code: 'KeyO', finger: 'rr', labelEn: 'o', labelTh: 'น', shiftEn: 'O', shiftTh: 'ฯ' },
    { key: 'p', code: 'KeyP', finger: 'rp', labelEn: 'p', labelTh: 'ย', shiftEn: 'P', shiftTh: 'ญ' },
    { key: '[', code: 'BracketLeft', finger: 'rp', labelEn: '[', labelTh: 'บ', shiftEn: '{', shiftTh: 'ฐ' },
    { key: ']', code: 'BracketRight', finger: 'rp', labelEn: ']', labelTh: 'ล', shiftEn: '}', shiftTh: ',' },
    { key: '\\', code: 'Backslash', finger: 'rp', labelEn: '\\', labelTh: 'ฃ', shiftEn: '|', shiftTh: 'ฅ' }
  ],
  // Row 3
  [
    { key: 'CapsLock', code: 'CapsLock', finger: 'lp', labelEn: 'Caps', labelTh: 'Caps' },
    { key: 'a', code: 'KeyA', finger: 'lp', labelEn: 'a', labelTh: 'ฟ', shiftEn: 'A', shiftTh: 'ฤ' },
    { key: 's', code: 'KeyS', finger: 'lr', labelEn: 's', labelTh: 'ห', shiftEn: 'S', shiftTh: 'ฆ' },
    { key: 'd', code: 'KeyD', finger: 'lm', labelEn: 'd', labelTh: 'ก', shiftEn: 'D', shiftTh: 'ฏ' },
    { key: 'f', code: 'KeyF', finger: 'li', labelEn: 'f', labelTh: 'ด', shiftEn: 'F', shiftTh: 'โ' },
    { key: 'g', code: 'KeyG', finger: 'li', labelEn: 'g', labelTh: 'เ', shiftEn: 'G', shiftTh: 'ฌ' },
    { key: 'h', code: 'KeyH', finger: 'ri', labelEn: 'h', labelTh: '้', shiftEn: 'H', shiftTh: '็' },
    { key: 'j', code: 'KeyJ', finger: 'ri', labelEn: 'j', labelTh: '่', shiftEn: 'J', shiftTh: '๋' },
    { key: 'k', code: 'KeyK', finger: 'rm', labelEn: 'k', labelTh: 'า', shiftEn: 'K', shiftTh: 'ษ' },
    { key: 'l', code: 'KeyL', finger: 'rr', labelEn: 'l', labelTh: 'ส', shiftEn: 'L', shiftTh: 'ศ' },
    { key: ';', code: 'Semicolon', finger: 'rp', labelEn: ';', labelTh: 'ว', shiftEn: ':', shiftTh: 'ซ' },
    { key: "'", code: 'Quote', finger: 'rp', labelEn: "'", labelTh: 'ง', shiftEn: '"', shiftTh: '.' },
    { key: 'Enter', code: 'Enter', finger: 'rp', labelEn: 'Enter', labelTh: 'Enter' }
  ],
  // Row 4
  [
    { key: 'ShiftLeft', code: 'ShiftLeft', finger: 'lp', labelEn: 'Shift', labelTh: 'Shift' },
    { key: 'z', code: 'KeyZ', finger: 'lp', labelEn: 'z', labelTh: 'ผ', shiftEn: 'Z', shiftTh: '(' },
    { key: 'x', code: 'KeyX', finger: 'lr', labelEn: 'x', labelTh: 'ป', shiftEn: 'X', shiftTh: ')' },
    { key: 'c', code: 'KeyC', finger: 'lm', labelEn: 'c', labelTh: 'แ', shiftEn: 'C', shiftTh: 'ฉ' },
    { key: 'v', code: 'KeyV', finger: 'li', labelEn: 'v', labelTh: 'อ', shiftEn: 'V', shiftTh: 'ฮ' },
    { key: 'b', code: 'KeyB', finger: 'li', labelEn: 'b', labelTh: 'ิ', shiftEn: 'B', shiftTh: 'ฺ' },
    { key: 'n', code: 'KeyN', finger: 'ri', labelEn: 'n', labelTh: 'ื', shiftEn: 'N', shiftTh: '์' },
    { key: 'm', code: 'KeyM', finger: 'ri', labelEn: 'm', labelTh: 'ท', shiftEn: 'M', shiftTh: '?' },
    { key: ',', code: 'Comma', finger: 'rm', labelEn: ',', labelTh: 'ม', shiftEn: '<', shiftTh: 'ฒ' },
    { key: '.', code: 'Period', finger: 'rr', labelEn: '.', labelTh: 'ใ', shiftEn: '>', shiftTh: 'ฬ' },
    { key: '/', code: 'Slash', finger: 'rp', labelEn: '/', labelTh: 'ฝ', shiftEn: '?', shiftTh: 'ฦ' },
    { key: 'ShiftRight', code: 'ShiftRight', finger: 'rp', labelEn: 'Shift', labelTh: 'Shift' }
  ],
  // Row 5
  [
    { key: ' ', code: 'Space', finger: 't', labelEn: '', labelTh: '' }
  ]
];

// Helper to flatten map for O(1) lookup
export const CHAR_TO_KEY_MAP: Record<string, KeyConfig> = {};
KEYBOARD_LAYOUT.forEach(row => {
  row.forEach(keyCfg => {
    // English mapping
    CHAR_TO_KEY_MAP[keyCfg.labelEn] = keyCfg;
    if (keyCfg.shiftEn) CHAR_TO_KEY_MAP[keyCfg.shiftEn] = keyCfg;
    // Thai mapping
    if (keyCfg.labelTh) CHAR_TO_KEY_MAP[keyCfg.labelTh] = keyCfg;
    if (keyCfg.shiftTh) CHAR_TO_KEY_MAP[keyCfg.shiftTh] = keyCfg;
    
    // Explicit mapping for Spacebar (since labels are empty)
    if (keyCfg.code === 'Space') {
        CHAR_TO_KEY_MAP[' '] = keyCfg;
    }
  });
});
