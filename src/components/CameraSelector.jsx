import './CameraSelector.css';

/**
 * Camera selector component
 * @param {Array} cameras - List of available cameras
 * @param {string} selectedCamera - Currently selected camera ID
 * @param {Function} onCameraChange - Callback when camera selection changes
 * @param {boolean} disabled - Whether the selector is disabled
 */
const CameraSelector = ({ cameras, selectedCamera, onCameraChange, disabled = false }) => {
  return (
    <div className="camera-selector-container">
      <label htmlFor="camera-select" className="camera-label">
        📷 Select Camera:
      </label>
      <select
        id="camera-select"
        value={selectedCamera}
        onChange={(e) => onCameraChange(e.target.value)}
        disabled={disabled}
        className="camera-select-dropdown"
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
  );
};

export default CameraSelector;
