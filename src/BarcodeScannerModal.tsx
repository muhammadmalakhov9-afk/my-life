import React, { useEffect, useRef, useState } from 'react';
import { Camera, X, Keyboard, AlertCircle } from 'lucide-react';

interface BarcodeScannerModalProps {
  onDetected: (barcode: string) => void;
  onClose: () => void;
}

export const BarcodeScannerModal: React.FC<BarcodeScannerModalProps> = ({
  onDetected,
  onClose,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [manualCode, setManualCode] = useState('');
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [autoScanSupported, setAutoScanSupported] = useState(false);

  useEffect(() => {
    let stream: MediaStream | null = null;
    let intervalId: number | null = null;
    let cancelled = false;

    async function startCamera() {
      try {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
          setCameraError('Камера недоступна в этом браузере. Введите штрихкод вручную ниже.');
          return;
        }

        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' } },
          audio: false,
        });

        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }

        // Проверяем поддержку встроенного детектора штрихкодов
        const DetectorClass = (window as unknown as { BarcodeDetector?: new (opts: { formats: string[] }) => { detect: (source: HTMLVideoElement) => Promise<Array<{ rawValue?: string }>> } }).BarcodeDetector;

        if (DetectorClass && videoRef.current) {
          setAutoScanSupported(true);
          const detector = new DetectorClass({
            formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e', 'code_128'],
          });

          intervalId = window.setInterval(async () => {
            if (!videoRef.current || videoRef.current.readyState < 2) return;
            try {
              const barcodes = await detector.detect(videoRef.current);
              const found = barcodes.find((b) => b.rawValue)?.rawValue;
              if (found) {
                if (intervalId) clearInterval(intervalId);
                onDetected(found);
              }
            } catch {
              // Игнорируем единичные ошибки кадра
            }
          }, 450);
        }
      } catch {
        setCameraError('Не удалось получить доступ к камере. Проверьте разрешения Safari или введите код вручную.');
      }
    }

    startCamera();

    return () => {
      cancelled = true;
      if (intervalId) clearInterval(intervalId);
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [onDetected]);

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = manualCode.replace(/\D/g, '');
    if (cleaned.length >= 4) {
      onDetected(cleaned);
    }
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-sheet">
        <div className="modal-header">
          <div className="modal-title-row">
            <Camera size={20} className="text-accent" />
            <h3>Сканер штрихкода</h3>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Закрыть">
            <X size={20} />
          </button>
        </div>

        <div className="scanner-viewport">
          {cameraError ? (
            <div className="scanner-fallback">
              <AlertCircle size={28} className="text-muted" />
              <p>{cameraError}</p>
            </div>
          ) : (
            <>
              <video ref={videoRef} playsInline muted className="scanner-video" />
              <div className="scanner-frame">
                <div className="scanner-line" />
              </div>
              <p className="scanner-hint">
                {autoScanSupported
                  ? 'Наведите камеру на штрихкод упаковки'
                  : 'Наведите камеру на упаковку и введите цифры штрихкода ниже'}
              </p>
            </>
          )}
        </div>

        <form onSubmit={handleManualSubmit} className="manual-barcode-form">
          <label className="field-label">
            <Keyboard size={15} />
            <span>Цифры штрихкода с упаковки</span>
          </label>
          <div className="input-row">
            <input
              type="text"
              inputMode="numeric"
              placeholder="Например: 4607065001234"
              value={manualCode}
              onChange={(e) => setManualCode(e.target.value)}
              className="text-input"
            />
            <button type="submit" className="primary-btn" disabled={manualCode.replace(/\D/g, '').length < 4}>
              Найти
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
