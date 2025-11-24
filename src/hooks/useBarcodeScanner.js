import { useState, useRef, useCallback } from 'react';

/**
 * Custom hook for barcode scanning with debounce functionality
 * @param {number} scanDelay - Delay in milliseconds before accepting new scans (default: 1000ms)
 * @returns {Object} - { lastScannedValue, handleScan, canScan, resetScan }
 */
const useBarcodeScanner = (scanDelay = 1000) => {
  const [lastScannedValue, setLastScannedValue] = useState(null);
  const [canScan, setCanScan] = useState(true);
  const timeoutRef = useRef(null);

  const handleScan = useCallback((decodedText, decodedResult) => {
    // Only process scan if enough time has passed since last scan
    if (!canScan) {
      console.log('Scan ignored - debounce active');
      return;
    }

    // Get format name
    let formatName = 'Unknown';
    try {
      if (decodedResult?.result?.format) {
        formatName = decodedResult.result.format.formatName ||
                    decodedResult.result.format.format ||
                    decodedResult.result.format;
      }
    } catch (e) {
      console.log('Format error:', e);
    }

    // Set the scanned value
    setLastScannedValue({
      text: decodedText,
      format: formatName,
      timestamp: new Date().toLocaleTimeString()
    });

    // Disable scanning temporarily
    setCanScan(false);

    // Clear any existing timeout
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    // Re-enable scanning after delay
    timeoutRef.current = setTimeout(() => {
      setCanScan(true);
      console.log('Scanner ready for next scan');
    }, scanDelay);
  }, [canScan, scanDelay]);

  const resetScan = useCallback(() => {
    setLastScannedValue(null);
    setCanScan(true);
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
  }, []);

  return {
    lastScannedValue,
    handleScan,
    canScan,
    resetScan
  };
};

export default useBarcodeScanner;
