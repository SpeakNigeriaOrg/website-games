/** One spelling for looking up: small letters, tone marks and dots kept, no punctuation; l’ọ́jà and lọ́jà are the same word. bank.py has the same rule. */
export const plain = (t) => t.normalize('NFC').toLowerCase().replace(/<[^>]+>/g, '').replace(/[’‘'ʼ]/g, '').replace(/[^\p{L}\p{M}\s-]/gu, ' ').replace(/\s+/g, ' ').trim();
