# 🔍 Barcode Scanner React

A modern, modular barcode and QR code scanner built with React and html5-qrcode. Features a clean architecture with reusable hooks and components.

![Barcode Scanner Demo](./public/images/reference.png)

## ✨ Features

- 📱 **Responsive Design** - Works seamlessly on desktop, tablet, and mobile
- 🎯 **Modular Architecture** - Easy to integrate into any React application
- 🔄 **Debounce Scanning** - Configurable delay to prevent duplicate scans
- 📷 **Camera Selection** - Choose from available cameras with auto-detection of back camera
- 🎨 **Modern UI** - Clean, intuitive interface with smooth animations
- 🔊 **Audio Feedback** - Beep sound on successful scan
- 📦 **Compact Camera View** - Optimized for minimal screen space

## 🚀 Quick Start

### Installation

```bash
npm install
```

### Run Development Server

```bash
npm run dev
```

### Build for Production

```bash
npm run build
```

## 📁 Project Structure

```
src/
├── components/
│   ├── BarcodeScannerCore.jsx      # Core scanner component (camera view)
│   ├── BarcodeScannerCore.css      # Scanner styles
│   ├── CameraSelector.jsx          # Camera selection component
│   ├── CameraSelector.css          # Camera selector styles
│   ├── BarcodeScanner.jsx          # Legacy full-featured component
│   └── BarcodeScanner.css          # Legacy component styles
├── hooks/
│   ├── useBarcodeScanner.js        # Hook for scan results with debounce
│   └── useCameraSelector.js        # Hook for camera selection
├── App.jsx                          # Example implementation
└── App.css                          # App styles
```

## 🎯 Usage

### Basic Implementation

The modular architecture allows you to use only what you need. Here's how to integrate the scanner into your app:

#### 1. Import Required Components and Hooks

```jsx
import { useState } from 'react';
import BarcodeScannerCore from './components/BarcodeScannerCore';
import CameraSelector from './components/CameraSelector';
import useBarcodeScanner from './hooks/useBarcodeScanner';
import useCameraSelector from './hooks/useCameraSelector';
```

#### 2. Set Up State and Hooks

```jsx
function YourComponent() {
  const [isScanning, setIsScanning] = useState(false);

  // Camera selection hook
  const {
    cameras,
    selectedCamera,
    setSelectedCamera,
    isLoading,
    error
  } = useCameraSelector();

  // Barcode scanner hook with 1500ms debounce
  const {
    lastScannedValue,
    handleScan,
    canScan,
    resetScan
  } = useBarcodeScanner(1500);

  // Handle scan results
  const handleScanResult = (decodedText, decodedResult) => {
    handleScan(decodedText, decodedResult);
    // Add your custom logic here (e.g., beep sound, vibration)
  };

  // Rest of your component...
}
```

#### 3. Render the Components

```jsx
return (
  <div>
    {/* Camera Selector */}
    <CameraSelector
      cameras={cameras}
      selectedCamera={selectedCamera}
      onCameraChange={setSelectedCamera}
      disabled={isScanning}
    />

    {/* Start/Stop Button */}
    <button onClick={() => setIsScanning(!isScanning)}>
      {isScanning ? 'Stop' : 'Start'} Scanning
    </button>

    {/* Scanner Component */}
    {isScanning && (
      <BarcodeScannerCore
        cameraId={selectedCamera}
        onScan={handleScanResult}
        onError={(err) => console.error(err)}
        isScanning={isScanning}
        onScanningChange={setIsScanning}
      />
    )}

    {/* Display Scanned Value */}
    {lastScannedValue && (
      <div>
        <h3>Scanned: {lastScannedValue.text}</h3>
        <p>Format: {lastScannedValue.format}</p>
        <p>Time: {lastScannedValue.timestamp}</p>
        <button onClick={resetScan}>Clear</button>
      </div>
    )}
  </div>
);
```

## 🔧 API Reference

### `useBarcodeScanner(scanDelay)`

Custom hook for managing barcode scan results with debounce functionality.

**Parameters:**
- `scanDelay` (number, optional): Delay in milliseconds before accepting new scans. Default: `1000`

**Returns:**
```typescript
{
  lastScannedValue: {
    text: string,
    format: string,
    timestamp: string
  } | null,
  handleScan: (decodedText: string, decodedResult: object) => void,
  canScan: boolean,
  resetScan: () => void
}
```

**Example:**
```jsx
const { lastScannedValue, handleScan, canScan, resetScan } = useBarcodeScanner(2000);
```

---

### `useCameraSelector()`

Custom hook for camera selection and management.

**Returns:**
```typescript
{
  cameras: Array<{id: string, label: string}>,
  selectedCamera: string,
  setSelectedCamera: (cameraId: string) => void,
  isLoading: boolean,
  error: string | null
}
```

**Example:**
```jsx
const { cameras, selectedCamera, setSelectedCamera } = useCameraSelector();
```

---

### `<BarcodeScannerCore />`

Core scanner component that handles the camera view and scanning logic.

**Props:**
| Prop | Type | Required | Description |
|------|------|----------|-------------|
| `cameraId` | string | Yes | Selected camera ID |
| `onScan` | function | Yes | Callback when barcode is scanned: `(decodedText, decodedResult) => void` |
| `onError` | function | No | Callback when error occurs: `(errorMessage) => void` |
| `isScanning` | boolean | Yes | Whether scanner is active |
| `onScanningChange` | function | Yes | Callback to update scanning state: `(isScanning) => void` |

**Example:**
```jsx
<BarcodeScannerCore
  cameraId={selectedCamera}
  onScan={(text, result) => console.log('Scanned:', text)}
  onError={(err) => console.error('Error:', err)}
  isScanning={isScanning}
  onScanningChange={setIsScanning}
/>
```

---

### `<CameraSelector />`

Camera selection dropdown component.

**Props:**
| Prop | Type | Required | Description |
|------|------|----------|-------------|
| `cameras` | Array | Yes | List of available cameras |
| `selectedCamera` | string | Yes | Currently selected camera ID |
| `onCameraChange` | function | Yes | Callback when camera selection changes: `(cameraId) => void` |
| `disabled` | boolean | No | Whether the selector is disabled. Default: `false` |

**Example:**
```jsx
<CameraSelector
  cameras={cameras}
  selectedCamera={selectedCamera}
  onCameraChange={(id) => setSelectedCamera(id)}
  disabled={isScanning}
/>
```

## 🎨 Customization

### Camera Size

The camera view is responsive and compact by default. You can customize the size by modifying `BarcodeScannerCore.css`:

```css
.scanner-view {
  height: 180px; /* Desktop */
}

@media (max-width: 768px) {
  .scanner-view {
    height: 140px; /* Mobile */
  }
}
```

### Scan Delay

Adjust the debounce delay when using the hook:

```jsx
// 2 second delay
const { lastScannedValue, handleScan } = useBarcodeScanner(2000);
```

### Styling

All components use isolated CSS files. You can:
1. Modify existing CSS files
2. Override styles with your own CSS
3. Use CSS modules or styled-components

## 📱 Responsive Breakpoints

- **Desktop**: 1025px and above (380x180px camera)
- **Tablet**: 769px - 1024px (340x160px camera)
- **Mobile**: 481px - 768px (300x140px camera)
- **Small Mobile**: 480px and below (280x130px camera)

## 🔊 Audio Feedback

The example implementation includes a beep sound on successful scan. You can customize or remove it:

```jsx
const playBeep = () => {
  const audio = new Audio('path/to/your/sound.mp3');
  audio.play();
};
```

## 🧪 Testing with Reference Image

A reference barcode image is included in `public/images/reference.png`. Use this to test the scanner without a physical barcode.

## 📝 Example Implementations

### Minimal Integration

```jsx
import { useState } from 'react';
import BarcodeScannerCore from './components/BarcodeScannerCore';
import useBarcodeScanner from './hooks/useBarcodeScanner';
import useCameraSelector from './hooks/useCameraSelector';

function MinimalScanner() {
  const [isScanning, setIsScanning] = useState(false);
  const { selectedCamera } = useCameraSelector();
  const { lastScannedValue, handleScan } = useBarcodeScanner();

  return (
    <div>
      <button onClick={() => setIsScanning(!isScanning)}>
        {isScanning ? 'Stop' : 'Start'}
      </button>

      {isScanning && (
        <BarcodeScannerCore
          cameraId={selectedCamera}
          onScan={handleScan}
          isScanning={isScanning}
          onScanningChange={setIsScanning}
        />
      )}

      {lastScannedValue && <p>{lastScannedValue.text}</p>}
    </div>
  );
}
```

### Full-Featured Implementation

See `src/App.jsx` for a complete example with:
- Reference image display
- Camera selection UI
- Error handling
- Debounce indicator
- Styled result display
- Instructions section

## 🛠️ Technologies Used

- **React** 19.2.0
- **html5-qrcode** 2.3.8 - QR/Barcode scanning library
- **Vite** - Build tool and dev server

## 📄 License

MIT License - Feel free to use this in your projects!

## 🤝 Contributing

Contributions are welcome! Feel free to:
- Report bugs
- Suggest new features
- Submit pull requests

## 💡 Tips

1. **Best Camera**: The hook automatically selects the back camera for better scanning
2. **Lighting**: Ensure good lighting conditions for optimal scanning
3. **Distance**: Keep the barcode 10-30cm from the camera
4. **Orientation**: Hold barcodes horizontally for best results
5. **Performance**: The scanner runs at 10 FPS for optimal performance vs battery life

## 🐛 Troubleshooting

### Camera not detected
- Ensure camera permissions are granted
- Check browser compatibility (Chrome, Firefox, Safari recommended)
- Try refreshing the page

### Scanning not working
- Improve lighting conditions
- Clean camera lens
- Hold barcode steady
- Try different distances

### "minimum size of 'config.qrbox' dimension value is 50px" error
- This has been fixed in the latest version
- The scanner now ensures qrbox is always at least 50x50px
- If you still see this, ensure you're using the updated `BarcodeScannerCore.jsx`

### "IndexSizeError: source width is 0" or "getImageData" errors
- These are temporary initialization errors that occur while the video stream is starting
- They are automatically ignored and don't affect scanner functionality
- The scanner will work normally once the video stream is ready
- If scanning doesn't work after a few seconds, try:
  - Stopping and restarting the scanner
  - Refreshing the page
  - Checking camera permissions

### Performance issues
- Reduce FPS in `BarcodeScannerCore.jsx` (line 42: `fps: 10`)
- Decrease camera resolution
- Close other apps/tabs

---

Made with ❤️ using React and html5-qrcode
