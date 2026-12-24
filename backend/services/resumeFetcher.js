import axios from 'axios';
import http from 'node:http';
import https from 'node:https';
import { createSafeLookup, validateResumeUrl } from '../utils/urlSafety.js';

const safeLookup = createSafeLookup();

const httpAgent = new http.Agent({
  lookup: safeLookup,
  keepAlive: false
});

const httpsAgent = new https.Agent({
  lookup: safeLookup,
  keepAlive: false
});

export async function fetchResume(url) {
  try {
    if (!url || typeof url !== 'string') {
      throw new Error('Invalid resume URL: URL must be a non-empty string');
    }

    const downloadUrls = [url];

    // Handle Google Drive
    const parsedUrl = new URL(url);
    if (parsedUrl.hostname === 'drive.google.com' || parsedUrl.hostname.endsWith('.drive.google.com')) {
      const fileId = url.match(/\/d\/([a-zA-Z0-9_-]+)/)?.[1] || parsedUrl.searchParams.get('id');
      if (fileId) {
        downloadUrls.splice(0, downloadUrls.length,
          `https://drive.google.com/uc?export=download&id=${encodeURIComponent(fileId)}&confirm=t`,
          `https://drive.usercontent.google.com/download?id=${encodeURIComponent(fileId)}&export=download&confirm=t`
        );
      }
    }

    // Handle Dropbox
    if (parsedUrl.hostname === 'dropbox.com' || parsedUrl.hostname.endsWith('.dropbox.com')) {
      downloadUrls[0] = url.replace('?dl=0', '?dl=1');
    }

    let lastError;
    for (const downloadUrl of downloadUrls) {
      try {
        // Validate final URL after rewriting.
        validateResumeUrl(downloadUrl);

        const response = await axios.get(downloadUrl, {
          responseType: 'arraybuffer',
          timeout: 20000,
          maxContentLength: 10 * 1024 * 1024,
          maxBodyLength: 10 * 1024 * 1024,
          maxRedirects: 3,
          httpAgent,
          httpsAgent,
          beforeRedirect: (options, responseDetails) => {
            let redirectUrl = options.href;
            if (!redirectUrl && options.protocol && options.hostname) {
              redirectUrl = `${options.protocol}//${options.hostname}${options.path || ''}`;
            }
            if (!redirectUrl && responseDetails?.headers?.location) {
              try {
                redirectUrl = new URL(responseDetails.headers.location, downloadUrl).toString();
              } catch {
                redirectUrl = responseDetails.headers.location;
              }
            }
            if (redirectUrl) validateResumeUrl(redirectUrl);
          },
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
          }
        });

        const buffer = Buffer.from(response.data);
        const mimeType = response.headers['content-type'] || 'application/octet-stream';
        const preview = buffer.subarray(0, 512).toString('utf8').trimStart();
        const isHtml = mimeType.includes('text/html') || /^<!doctype html|^<html/i.test(preview);
        if (isHtml) {
          lastError = new Error('Google Drive returned a preview/confirmation page instead of the resume file');
          continue;
        }

        return { success: true, buffer, mimeType };
      } catch (error) {
        lastError = error;
      }
    }

    throw lastError || new Error('Resume download failed');
  } catch (error) {
    let genericReason = 'network error';
    const msg = error.message || '';
    if (msg.includes('blocked') || msg.includes('Invalid resume URL') || msg.includes('private')) {
      genericReason = 'blocked url: private address or unsupported scheme';
    } else if (msg.includes('preview/confirmation page')) {
      genericReason = 'Google Drive returned a preview page instead of the file';
    } else if (error.response?.status) {
      genericReason = `http ${error.response.status}`;
    } else if (msg.includes('timeout') || error.code === 'ECONNABORTED') {
      genericReason = 'request timeout';
    } else if (msg.includes('maxContentLength') || msg.includes('maxBodyLength')) {
      genericReason = 'response size limit exceeded';
    } else if (msg.includes('maxRedirects')) {
      genericReason = 'too many redirects';
    }

    return {
      success: false,
      buffer: null,
      error: genericReason
    };
  }
}

