import { useState } from 'react';
import BarcodeScannerCore from './components/BarcodeScannerCore';
import CameraSelector from './components/CameraSelector';
import useBarcodeScanner from './hooks/useBarcodeScanner';
import useCameraSelector from './hooks/useCameraSelector';
import './App.css';

function App() {
  const [isScanning, setIsScanning] = useState(false);

  // Use the camera selector hook
  const { cameras, selectedCamera, setSelectedCamera, isLoading, error: cameraError } = useCameraSelector();

  // Use the barcode scanner hook with 1500ms debounce
  const { lastScannedValue, handleScan, canScan, resetScan } = useBarcodeScanner(1500);

  const playBeep = () => {
    try {
      const audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBSuBzvLZiTYIGGS57+mjUBELTKXh8bllHAU2jdXzzn0vBSp+zPLaizsIHGm98OadTxALTqjj8bdkHQU5kdny0IMwBSh7yPDajDwJHGu+8OWhURAMUKvm8LhlHQU8k9v01IMwBSl8yfDbjDwJHm3A8emiUhEMUrDn8bllHgU+ld301YUyBSqAy/HcjT0KH2/B8uekUxINVLPo8rxnHwZBltz12IY1Byh5yO/dkT8NJnXG8N6PTg0KVrbn8sJoIQZEnN31');
      audio.play();
    } catch (e) {
      console.log('Audio error:', e);
    }
  };

  const handleScanResult = (decodedText, decodedResult) => {
    // Process the scan through the hook
    handleScan(decodedText, decodedResult);

    // Play beep sound
    if (canScan) {
      playBeep();
    }
  };

  const handleError = (errorMessage) => {
    console.error('Scanner error:', errorMessage);
  };

  const toggleScanning = () => {
    setIsScanning(!isScanning);
  };

  return (
    <div className="app-container">
      <header className="app-header">
        <h1 className="app-title">🔍 Barcode Scanner</h1>
      </header>

      <main className="app-main">
        {/* Camera Selector */}
        <div className="controls-section">
          {isLoading ? (
            <p className="loading-text">Loading cameras...</p>
          ) : cameraError ? (
            <div className="error-message">⚠️ {cameraError}</div>
          ) : (
            <CameraSelector
              cameras={cameras}
              selectedCamera={selectedCamera}
              onCameraChange={setSelectedCamera}
              disabled={isScanning}
            />
          )}

          <button
            onClick={toggleScanning}
            disabled={!selectedCamera || isLoading}
            className={`scan-button ${isScanning ? 'scanning' : ''}`}
          >
            {isScanning ? '⏹️ Stop' : '▶️ Start'}
          </button>
        </div>

        {/* Scanner */}
        {isScanning && (
          <div className="scanner-section">
            <BarcodeScannerCore
              cameraId={selectedCamera}
              onScan={handleScanResult}
              onError={handleError}
              isScanning={isScanning}
              onScanningChange={setIsScanning}
            />
          </div>
        )}

        {/* Scanned Value */}
        {lastScannedValue && (
          <div className="result-section">
            <div className="result-header">
              <h3 className="result-title">✅ Scanned</h3>
              <button onClick={resetScan} className="clear-btn">✕</button>
            </div>
            <p className="result-value">{lastScannedValue.text}</p>
            <div className="result-meta">
              <span className="meta-badge">{lastScannedValue.format}</span>
              <span className="meta-badge">{lastScannedValue.timestamp}</span>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
