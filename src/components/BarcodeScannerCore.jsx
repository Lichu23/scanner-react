import { useEffect, useRef } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import './BarcodeScannerCore.css';

/**
 * Core barcode scanner component - handles only the camera view and scanning logic
 * @param {string} cameraId - Selected camera ID
 * @param {Function} onScan - Callback when barcode is scanned (decodedText, decodedResult)
 * @param {Function} onError - Callback when error occurs
 * @param {boolean} isScanning - Whether scanner is active
 * @param {Function} onScanningChange - Callback to update scanning state
 */
const BarcodeScannerCore = ({
  cameraId,
  onScan,
  onError,
  isScanning,
  onScanningChange
}) => {
  const html5QrcodeRef = useRef(null);
  const scannerIdRef = useRef('barcode-reader-' + Math.random().toString(36).substr(2, 9));
  const isMountedRef = useRef(true);

  // Initialize scanner instance once
  useEffect(() => {
    html5QrcodeRef.current = new Html5Qrcode(scannerIdRef.current);
    isMountedRef.current = true;

    return () => {
      isMountedRef.current = false;
      if (html5QrcodeRef.current) {
        try {
          const state = html5QrcodeRef.current.getState();
          if (state === 2) { // State 2 means scanning
            html5QrcodeRef.current.stop().catch(err =>
              console.error('Error stopping scanner on unmount:', err)
            );
          }
        } catch (err) {
          // Scanner might not be initialized
        }
      }
    };
  }, []);

  // Handle start/stop scanning
  useEffect(() => {
    const handleSuccess = (decodedText, decodedResult) => {
      if (onScan && isMountedRef.current) {
        onScan(decodedText, decodedResult);
      }
    };

    const handleError = (errorMessage) => {
      // Ignore common non-critical errors that occur during initialization
      const ignoredErrors = [
        'NotFoundException',
        'IndexSizeError',
        'source width is 0',
        'source height is 0',
        'getImageData'
      ];

      const shouldIgnore = ignoredErrors.some(err =>
        errorMessage.includes(err)
      );

      if (!shouldIgnore && onError && isMountedRef.current) {
        onError(errorMessage);
      }
    };

    const startScanner = async () => {
      if (!cameraId || !html5QrcodeRef.current || !isMountedRef.current) {
        return;
      }

      try {
        // Check if already scanning
        const state = html5QrcodeRef.current.getState();
        if (state === 2) {
          console.log('Scanner already running');
          return;
        }
      } catch (err) {
        // State check failed, continue with start
      }

      const config = {
        fps: 10,
        qrbox: function(viewfinderWidth, viewfinderHeight) {
          // Ensure we have valid dimensions
          if (viewfinderWidth <= 0 || viewfinderHeight <= 0) {
            return { width: 250, height: 150 }; // Fallback dimensions
          }

          const minEdge = Math.min(viewfinderWidth, viewfinderHeight);
          const qrboxEdge = Math.floor(minEdge * 0.75);

          // Ensure minimum size of 50px (html5-qrcode requirement)
          const minSize = 50;
          const width = Math.max(qrboxEdge, minSize);
          const height = Math.max(Math.floor(qrboxEdge * 0.6), minSize);

          return {
            width: width,
            height: height
          };
        },
        aspectRatio: 2.1
      };

      try {
        await html5QrcodeRef.current.start(
          cameraId,
          config,
          handleSuccess,
          handleError
        );

        if (isMountedRef.current) {
          console.log('Scanner started successfully');
        }
      } catch (err) {
        console.error('Start error:', err);
        if (isMountedRef.current) {
          if (onError) {
            onError(`Failed to start scanner: ${err.message || err}`);
          }
          if (onScanningChange) {
            onScanningChange(false);
          }
        }
      }
    };

    const stopScanner = async () => {
      if (!html5QrcodeRef.current) {
        return;
      }

      try {
        const state = html5QrcodeRef.current.getState();
        if (state === 2) { // Scanning
          await html5QrcodeRef.current.stop();
          console.log('Scanner stopped');
        }
      } catch (err) {
        console.error('Stop error:', err);
      }
    };

    if (isScanning) {
      startScanner();
    } else {
      stopScanner();
    }

    // Cleanup when dependencies change
    return () => {
      if (!isScanning && html5QrcodeRef.current) {
        try {
          const state = html5QrcodeRef.current.getState();
          if (state === 2) {
            html5QrcodeRef.current.stop().catch(err =>
              console.error('Cleanup stop error:', err)
            );
          }
        } catch (err) {
          // Ignore cleanup errors
        }
      }
    };
  }, [cameraId, isScanning, onScan, onError, onScanningChange]);

  return (
    <div className="barcode-scanner-core">
      <div id={scannerIdRef.current} className="scanner-view"></div>
    </div>
  );
};

export default BarcodeScannerCore;
