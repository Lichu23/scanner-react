import { useState, useEffect } from 'react';
import { Html5Qrcode } from 'html5-qrcode';

/**
 * Custom hook for camera selection
 * @returns {Object} - { cameras, selectedCamera, setSelectedCamera, isLoading, error }
 */
const useCameraSelector = () => {
  const [cameras, setCameras] = useState([]);
  const [selectedCamera, setSelectedCamera] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const getCameras = async () => {
      try {
        setIsLoading(true);
        const devices = await Html5Qrcode.getCameras();

        if (devices && devices.length) {
          setCameras(devices);

          // Auto-select back camera if available
          const backCamera = devices.find(device =>
            device.label.toLowerCase().includes('back') ||
            device.label.toLowerCase().includes('rear') ||
            device.label.toLowerCase().includes('environment')
          );

          setSelectedCamera(backCamera ? backCamera.id : devices[0].id);
          setError(null);
        } else {
          setError('No cameras found');
        }
      } catch (err) {
        console.error('Error getting cameras:', err);
        setError('Failed to access cameras. Please allow camera permissions.');
      } finally {
        setIsLoading(false);
      }
    };

    getCameras();
  }, []);

  return {
    cameras,
    selectedCamera,
    setSelectedCamera,
    isLoading,
    error
  };
};

export default useCameraSelector;
