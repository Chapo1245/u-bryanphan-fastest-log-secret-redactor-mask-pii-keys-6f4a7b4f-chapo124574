# Fastest Log Secret Redactor: Mask PII & Keys

![bounty](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f.svg)
![rank](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/Chapo1245/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f-chapo124574/rank.svg)
![reward](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/Chapo1245/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f-chapo124574/reward.svg)

Entry for the [bounty](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f):
scrub API keys, email addresses and 16-digit card numbers from a log file
in pure Node.js (standard library only), least CPU wins.

## How it works

`main.ts` reads the single file in `/input` (or `$MAKEFUN_INPUT_DIR`),
applies the brief's three patterns to the whole text with `replace` and
the `g` flag, in the brief's order — keys, then emails on the text with
the keys already replaced, then cards on the text with both replaced —
and writes the result to `/output` (or `$MAKEFUN_OUTPUT_DIR`). Every
other byte is preserved exactly, including CR LF line ends and a missing
final line end.

The patterns are used exactly as written in the brief, so every reading
the brief pins down holds by construction: a key match can start inside
a word (`disk_usage_bytes_total` becomes `di[KEY]`), an email's domain
gives back characters until a dot and two letters can end it
(`a@b.co1` becomes `[EMAIL]1`), and a card glued to an email's last
letter is still caught once the email has become `[EMAIL]`.

## Where the speed comes from

The encoding, not the patterns. The input is valid UTF-8 and every
character the patterns name is ASCII, so the file is read and written
as latin1: one byte becomes one character and back, byte for byte. A
multi-byte UTF-8 character turns into two to four latin1 characters,
none of which is an ASCII letter, digit or underscore, so no pattern
can match inside one and the card pattern's word boundaries fall
exactly where they fall on the decoded text. The output is
byte-identical to decoding as UTF-8, applying the same three `replace`
calls and encoding back — verified locally against that reference on
trap cases, 3,000 fuzzed inputs and a synthetic 1.6 MB dense log —
without paying for UTF-8 validation and re-encoding of the whole log.
On that synthetic log the latin1 pipeline ran about 27% faster than
the plain UTF-8 three-replace reference (median of interleaved runs).

Variants measured and rejected locally: quick `includes` guards before
each pass (the hidden logs are dense, so the guards only add scans),
unrolling the card pattern and non-capturing the key alternation (both
within noise of the brief's exact patterns, so the exact patterns stay).

## Run

```sh
node main.ts
```

Reads `/input/<id>.in`, writes `/output/<id>.out`. Node.js 22,
standard library only, no network.
