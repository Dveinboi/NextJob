import zlib from 'zlib';

/**
 * Robust document text extractor for Resumes.
 * Supports:
 * 1. Plain text / Markdown / JSON
 * 2. PDF text extraction (decompresses FlateDecode streams and parses text blocks)
 * 3. Fallback character extraction
 */

export const extractTextFromBuffer = async (buffer, mimeType = '', originalName = '') => {
  if (!buffer || buffer.length === 0) {
    return '';
  }

  const isPdf =
    mimeType === 'application/pdf' ||
    (originalName && originalName.toLowerCase().endsWith('.pdf')) ||
    buffer.slice(0, 5).toString('ascii') === '%PDF-';

  if (!isPdf) {
    // Treat as plain text / UTF-8
    return buffer.toString('utf-8').trim();
  }

  // --- PDF Text Extraction ---
  try {
    const rawPdf = buffer.toString('binary');
    let extractedText = '';

    // Find and decompress FlateDecode streams
    const streamRegex = /stream\r?\n([\s\S]*?)\r?\nendstream/g;
    let match;

    while ((match = streamRegex.exec(rawPdf)) !== null) {
      const streamBytes = Buffer.from(match[1], 'binary');
      let decompressed = '';

      try {
        const inflated = zlib.inflateSync(streamBytes);
        decompressed = inflated.toString('utf-8');
      } catch (_) {
        try {
          const rawInflated = zlib.inflateRawSync(streamBytes);
          decompressed = rawInflated.toString('utf-8');
        } catch (_) {
          decompressed = streamBytes.toString('utf-8');
        }
      }

      // Extract text inside Tj and TJ operators
      // Example: (Hello World) Tj  or  [(Hello) -20 (World)] TJ
      const tjRegex = /\(([^)]+)\)\s*Tj/g;
      let tjMatch;
      while ((tjMatch = tjRegex.exec(decompressed)) !== null) {
        extractedText += ' ' + tjMatch[1];
      }

      const tjArrayRegex = /\[([^\]]+)\]\s*TJ/g;
      let arrayMatch;
      while ((arrayMatch = tjArrayRegex.exec(decompressed)) !== null) {
        const innerItems = arrayMatch[1];
        const innerStrings = innerItems.match(/\(([^)]+)\)/g) || [];
        const combined = innerStrings.map((s) => s.slice(1, -1)).join('');
        if (combined) {
          extractedText += ' ' + combined;
        }
      }
    }

    // Clean up extracted text
    const cleaned = extractedText
      .replace(/\\([()\\])/g, '$1') // unescape \( \) \\
      .replace(/\s+/g, ' ')
      .trim();

    if (cleaned.length > 50) {
      return cleaned;
    }

    // Fallback: extract printable strings from the binary buffer
    const asciiMatches = buffer.toString('ascii').match(/[A-Za-z0-9\s.,!?:;@#$%&()/-]{4,}/g) || [];
    const filteredAscii = asciiMatches
      .filter((s) => !s.startsWith('/Filter') && !s.startsWith('/Length') && !s.startsWith('/Font'))
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim();

    return filteredAscii.length > 30 ? filteredAscii : 'Unable to extract text from PDF directly. Please paste resume text if needed.';
  } catch (err) {
    console.warn('PDF extraction notice:', err.message);
    return buffer.toString('utf-8').slice(0, 3000);
  }
};
