// Loaded on demand: PDF text is extracted in the browser, so the file itself never leaves it.
import { getDocument, GlobalWorkerOptions } from 'pdfjs-dist/legacy/build/pdf.mjs';
import PdfWorker from 'pdfjs-dist/legacy/build/pdf.worker.mjs?worker';

const MAX_PAGES = 10;

export async function pdfToText(file) {
  GlobalWorkerOptions.workerPort ??= new PdfWorker();
  const task = getDocument({ data: new Uint8Array(await file.arrayBuffer()) });
  try {
    const doc = await task.promise;
    const pages = [];
    for (let n = 1; n <= Math.min(doc.numPages, MAX_PAGES); n += 1) {
      const { items } = await (await doc.getPage(n)).getTextContent();
      pages.push(items.map((item) => (item.str ?? '') + (item.hasEOL ? '\n' : '')).join(''));
    }
    return pages.join('\n').trim();
  } finally {
    await task.destroy();
  }
}
