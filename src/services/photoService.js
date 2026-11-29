import JSZip from 'jszip';

const ALLOWED_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp'];

function getMimeType(filename) {
  const lower = filename.toLowerCase();
  if (lower.endsWith('.png')) return 'image/png';
  if (lower.endsWith('.webp')) return 'image/webp';
  return 'image/jpeg';
}

function getBaseName(path) {
  return path.split('/').pop() || path;
}

function getStem(filename) {
  const dotIdx = filename.lastIndexOf('.');
  return dotIdx > 0 ? filename.slice(0, dotIdx) : filename;
}

function normalizeIdKey(str) {
  return (str || '').toLowerCase().replace(/[\s_-]+/g, '').trim();
}

/**
 * Strip optional leading serial-number prefix like "1-", "10 - ", "19 - " from a filename stem.
 */
function stripSerialPrefix(stem) {
  return stem.replace(/^\d+\s*-\s*/, '').trim();
}

function classifyZipEntry(fullPath, fileName) {
  const lowerPath = fullPath.toLowerCase();
  const stem = getStem(fileName).trim();

  // Check if entry is a signature:
  // 1) inside signatures/ or signs/ folder
  // 2) ends with _sign, -sign, " sign", _signature, " signature", or " S" / "_S" / "-S"
  const inSignFolder =
    lowerPath.includes('/signatures/') ||
    lowerPath.startsWith('signatures/') ||
    lowerPath.includes('/signs/') ||
    lowerPath.startsWith('signs/');

  const signSuffixMatch =
    stem.match(/^(.+?)[_\-\s]+(sign|signature)$/i) ||
    stem.match(/^(.+?)\s+S$/i) ||
    stem.match(/^(.+?)[_\-]S$/i);

  if (signSuffixMatch) {
    const basePart = signSuffixMatch[1].trim();
    const withoutPrefix = stripSerialPrefix(basePart);
    return {
      kind: 'signature',
      empKey: normalizeIdKey(basePart),
      strippedKey: normalizeIdKey(withoutPrefix),
    };
  }

  if (inSignFolder) {
    const withoutPrefix = stripSerialPrefix(stem);
    return {
      kind: 'signature',
      empKey: normalizeIdKey(stem),
      strippedKey: normalizeIdKey(withoutPrefix),
    };
  }

  const photoSuffixMatch = stem.match(/^(.+?)[_\-\s]+(photo)$/i);
  const basePart = photoSuffixMatch ? photoSuffixMatch[1].trim() : stem;
  const withoutPrefix = stripSerialPrefix(basePart);

  return {
    kind: 'photo',
    empKey: normalizeIdKey(basePart),
    strippedKey: normalizeIdKey(withoutPrefix),
  };
}

/**
 * Extract valid image files from a ZIP archive into { fileName, fullPath, stem, kind, empKey, strippedKey, dataUrl }.
 */
export async function extractPhotosFromZip(zipFile) {
  const zip = await JSZip.loadAsync(zipFile);
  const extracted = [];

  const entries = Object.values(zip.files).filter((entry) => {
    if (entry.dir) return false;
    const base = getBaseName(entry.name);
    if (base.startsWith('._') || entry.name.includes('__MACOSX')) return false;
    const lower = base.toLowerCase();
    return ALLOWED_EXTENSIONS.some((ext) => lower.endsWith(ext));
  });

  for (const entry of entries) {
    const fileName = getBaseName(entry.name);
    const base64 = await entry.async('base64');
    const mime = getMimeType(fileName);
    const classification = classifyZipEntry(entry.name, fileName);

    extracted.push({
      fileName,
      fullPath: entry.name,
      stem: getStem(fileName),
      kind: classification.kind,
      empKey: classification.empKey,
      strippedKey: classification.strippedKey,
      dataUrl: `data:${mime};base64,${base64}`,
    });
  }

  return extracted;
}

/**
 * Match extracted photos and signatures to employee records by filename or Employee ID.
 * Supports exact "<EmployeeID>.jpg", "<EmployeeID>_sign.jpg", and serial-prefixed "<num> - <EmployeeID>[ S].jpg".
 */
export function matchPhotosToEmployees(employees = [], extractedItems = []) {
  const usedPaths = new Set();
  let matchedCount = 0;
  let matchedSignCount = 0;
  const missingPhotoIds = [];

  const photos = extractedItems.filter((item) => item.kind === 'photo');
  const signatures = extractedItems.filter((item) => item.kind === 'signature');

  const findMatch = (pool, empIdNorm, targetFileNorm, targetStemNorm) => {
    if (targetFileNorm) {
      const byFile = pool.find(
        (p) =>
          p.fileName.toLowerCase() === targetFileNorm ||
          p.empKey === targetStemNorm ||
          p.strippedKey === targetStemNorm
      );
      if (byFile) return byFile;
    }
    if (!empIdNorm) return null;

    // Exact or serial-prefix-stripped match against Employee ID
    return (
      pool.find((p) => p.empKey === empIdNorm || p.strippedKey === empIdNorm) ||
      null
    );
  };

  const updatedRows = employees.map((emp) => {
    const empIdNorm = normalizeIdKey(emp.id);
    const targetPhotoNorm = (emp.photoFileName || '').trim().toLowerCase();
    const targetPhotoStemNorm = targetPhotoNorm
      ? normalizeIdKey(getStem(targetPhotoNorm))
      : '';
    const targetSignNorm = (emp.signatureFileName || '').trim().toLowerCase();
    const targetSignStemNorm = targetSignNorm
      ? normalizeIdKey(getStem(targetSignNorm))
      : '';

    const photoMatch = findMatch(
      photos,
      empIdNorm,
      targetPhotoNorm,
      targetPhotoStemNorm
    );
    const signMatch = findMatch(
      signatures,
      empIdNorm,
      targetSignNorm,
      targetSignStemNorm
    );

    const next = { ...emp };

    if (photoMatch) {
      usedPaths.add(photoMatch.fullPath);
      matchedCount += 1;
      next.photo = photoMatch.dataUrl;
      next.photoFileName = photoMatch.fileName;
    } else if (emp.photo) {
      matchedCount += 1;
    } else if (emp.id) {
      missingPhotoIds.push(emp.id);
    }

    if (signMatch) {
      usedPaths.add(signMatch.fullPath);
      matchedSignCount += 1;
      next.signature = signMatch.dataUrl;
      next.signatureFileName = signMatch.fileName;
    } else if (emp.signature) {
      matchedSignCount += 1;
    }

    return next;
  });

  const unmatchedFiles = extractedItems
    .filter((item) => !usedPaths.has(item.fullPath))
    .map((item) => item.fileName);

  return {
    updatedRows,
    matchedCount,
    matchedSignCount,
    missingPhotoIds,
    unmatchedFiles,
  };
}
