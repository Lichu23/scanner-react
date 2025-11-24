import { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import useBarcodeScanner from '../hooks/useBarcodeScanner';
import './BarcodeScanner.css';

const BarcodeScanner = () => {
  const [cameras, setCameras] = useState([]);
  const [selectedCamera, setSelectedCamera] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [error, setError] = useState(null);
  const [scanDelay, setScanDelay] = useState(1000); // Configurable scan delay

  const html5QrcodeRef = useRef(null);
  const { lastScannedValue, handleScan, canScan, resetScan } = useBarcodeScanner(scanDelay);

  // Initialize scanner and get cameras
  useEffect(() => {
    // Create Html5Qrcode instance
    html5QrcodeRef.current = new Html5Qrcode("reader");

    // Get available cameras
    Html5Qrcode.getCameras()
      .then((devices) => {
        if (devices && devices.length) {
          setCameras(devices);
          console.log('Available cameras:', devices);

          // Auto-select back camera if available
          const backCamera = devices.find(device =>
            device.label.toLowerCase().includes('back') ||
            device.label.toLowerCase().includes('rear') ||
            device.label.toLowerCase().includes('environment')
          );
          setSelectedCamera(backCamera ? backCamera.id : devices[0].id);
        } else {
          setError('No cameras found');
        }
      })
      .catch((err) => {
        console.error('Error getting cameras:', err);
        setError('Failed to access cameras. Please allow camera permissions.');
      });

    // Cleanup on unmount
    return () => {
      if (html5QrcodeRef.current && isScanning) {
        html5QrcodeRef.current
          .stop()
          .catch((err) => console.error('Error stopping scanner:', err));
      }
    };
  }, []);

  const onScanSuccess = (decodedText, decodedResult) => {
    console.log('Scanned:', decodedText, decodedResult);

    // Use the hook's handleScan function with debounce
    handleScan(decodedText, decodedResult);

    // Play beep sound only if scan was accepted
    if (canScan) {
      playBeep();
    }

    // Optional: Auto-stop after scan
    // stopScanning();
  };

  const onScanError = (errorMessage) => {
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

    if (!shouldIgnore) {
      console.warn('Scan error:', errorMessage);
    }
  };

  const playBeep = () => {
    try {
      const audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBSuBzvLZiTYIGGS57+mjUBELTKXh8bllHAU2jdXzzn0vBSp+zPLaizsIHGm98OadTxALTqjj8bdkHQU5kdny0IMwBSh7yPDajDwJHGu+8OWhURAMUKvm8LhlHQU8k9v01IMwBSl8yfDbjDwJHm3A8emiUhEMUrDn8bllHgU+ld301YUyBSqAy/HcjT0KH2/B8uekUxINVLPo8rxnHwZBltz12IY1Byh5yO/dkT8NJnXG8N6PTg0KVrbn8sJoIQZEnN31');
      audio.play();
    } catch (e) {
      console.log(e)
      // Ignore audio errors
    }
  };

  const startScanning = async () => {
    if (!selectedCamera) {
      setError('Please select a camera');
      return;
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
          height: height // Rectangular for barcodes
        };
      },
      aspectRatio: 1.777778 // 16:9
    };

    try {
      await html5QrcodeRef.current.start(
        selectedCamera,
        config,
        onScanSuccess,
        onScanError
      );
      setIsScanning(true);
      setError(null);
      console.log('Scanner started successfully');
    } catch (err) {
      console.error('Start error:', err);
      setError(`Failed to start scanner: ${err.message || err}`);
    }
  };

  const stopScanning = async () => {
    try {
      await html5QrcodeRef.current.stop();
      setIsScanning(false);
      console.log('Scanner stopped');
    } catch (err) {
      console.error('Stop error:', err);
      setError(`Failed to stop scanner: ${err.message || err}`);
    }
  };

  const clearResult = () => {
    resetScan();
  };

  return (
    <div className="scanner-container">
      <h1 className="scanner-title">🔍 QR Code & Barcode Scanner</h1>

      <div className="controls">
        <div className="select-group">
          <label htmlFor="camera-select" className="label">
            📷 Select Camera:
          </label>
          <select
            id="camera-select"
            value={selectedCamera}
            onChange={(e) => setSelectedCamera(e.target.value)}
            disabled={isScanning}
            className="camera-select"
          >
            {cameras.length === 0 ? (
              <option>Loading cameras...</option>
            ) : (
              cameras.map((camera, index) => (
                <option key={camera.id} value={camera.id}>
                  {camera.label || `Camera ${index + 1}`}
                </option>
              ))
            )}
          </select>
        </div>

        <div className="button-group">
          {!isScanning ? (
            <button
              onClick={startScanning}
              disabled={!selectedCamera}
              className="start-button"
            >
              ▶️ Start Scanning
            </button>
          ) : (
            <button onClick={stopScanning} className="stop-button">
              ⏹️ Stop Scanning
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="error">
          ⚠️ {error}
        </div>
      )}

      <div id="reader" className="reader"></div>

      {!canScan && (
        <div className="debounce-indicator">
          ⏳ Processing scan... Ready in {scanDelay / 1000}s
        </div>
      )}

      {lastScannedValue && (
        <div className="result">
          <div className="result-header">
            <h3 className="result-title">✅ Scanned Result</h3>
            <button onClick={clearResult} className="clear-button">
              ✕
            </button>
          </div>
          <p className="scanned-text">{lastScannedValue.text}</p>
          <div className="result-meta">
            <span className="format-text">Format: {lastScannedValue.format}</span>
            <span className="timestamp-text">Time: {lastScannedValue.timestamp}</span>
          </div>
        </div>
      )}

      <div className="instructions">
        <h3>📋 Instructions:</h3>
        <ul>
          <li>Select your camera (back camera recommended)</li>
          <li>Click "Start Scanning" to begin</li>
          <li>Hold the barcode/QR code horizontally</li>
          <li>Keep it centered in the scanning box</li>
          <li>Ensure good lighting and steady hands</li>
        </ul>
      </div>
    </div>
  );
};

export default BarcodeScanner;
