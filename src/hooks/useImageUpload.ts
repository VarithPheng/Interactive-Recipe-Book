// Photo for the recipe form: validate, compress to JPEG, preview, and upload as soon as it is picked.
// The preview object URL is created in an effect and revoked in its cleanup.
import { useCallback, useEffect, useRef, useState } from 'react';
import { uploadPhoto } from '@/api/upload';
import { errorMessage } from '@/lib/errors';
import { compressImage, validateImage } from '@/lib/image';

export function useImageUpload() {
  const [blob, setBlob] = useState<Blob | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const uploadRef = useRef<Promise<string> | null>(null);

  useEffect(() => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    // Object URLs are an external resource: create here, revoke in cleanup.
    // oxlint-disable-next-line react/set-state-in-effect
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [blob]);

  const startUpload = useCallback((b: Blob) => {
    const promise = uploadPhoto(b);
    uploadRef.current = promise;
    promise.catch((err: unknown) => {
      if (uploadRef.current === promise) {
        uploadRef.current = null;
        setError(errorMessage(err, 'The photo could not be uploaded.'));
      }
    });
  }, []);

  const select = useCallback(
    async (file: File) => {
      const problem = validateImage(file);
      if (problem) {
        setError(problem);
        return;
      }
      setError(null);
      setProcessing(true);
      try {
        const resized = await compressImage(file);
        setBlob(resized);
        startUpload(resized);
      } catch (err) {
        setError(errorMessage(err, 'This image could not be read.'));
      } finally {
        setProcessing(false);
      }
    },
    [startUpload],
  );

  const clear = useCallback(() => {
    uploadRef.current = null;
    setBlob(null);
    setError(null);
  }, []);

  const getUploadedUrl = useCallback(async (): Promise<string | null> => {
    if (!blob) return null;
    if (!uploadRef.current) {
      setError(null);
      startUpload(blob); // the earlier attempt failed: try once more
    }
    return uploadRef.current;
  }, [blob, startUpload]);

  return {
    hasNewPhoto: blob !== null,
    previewUrl: blob ? previewUrl : null,
    error,
    processing,
    select,
    clear,
    getUploadedUrl,
  };
}
