// Fastest Log Secret Redactor: mask API keys, emails and card numbers.
//
// The three brief patterns are applied to the whole text with replace and
// the g flag, in the brief's order: keys first, then emails on the text
// with the keys already replaced, then cards on the text with both
// replaced. Every other byte is written back exactly as it was read.
//
// Speed comes from the encoding, not from changing the patterns. The
// input is valid UTF-8 and every character the patterns name is ASCII,
// so the file is read and written as latin1: one byte becomes one
// character and back, byte for byte. A multi-byte UTF-8 character turns
// into two to four latin1 characters, none of which is an ASCII letter,
// digit or underscore, so no pattern can match inside one and the card
// pattern's word boundaries fall exactly where they fall on the decoded
// text. The result is byte-identical to decoding as UTF-8, applying the
// same three replace calls and encoding back, without paying for UTF-8
// validation and re-encoding of the whole log.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const inputDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const name = readdirSync(inputDir)[0];
const text = readFileSync(inputDir + '/' + name, 'latin1');

const redacted = text
  .replace(/(sk|pk|mfk)_[A-Za-z0-9_-]{12,}/g, '[KEY]')
  .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, '[EMAIL]')
  .replace(/\b(?:\d{4}[- ]?){3}\d{4}\b/g, '[CARD]');

writeFileSync(outputDir + '/' + name.replace(/\.in$/, '.out'), redacted, 'latin1');
