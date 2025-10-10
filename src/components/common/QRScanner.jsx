import React, { useEffect, useRef, useState } from "react";
import { BrowserMultiFormatReader } from "@zxing/browser";
import { BarcodeFormat, DecodeHintType } from "@zxing/library";

const QRScanner = ({ onScan, onError }) => {
    const videoRef = useRef(null);
    const [result, setResult] = useState("");
    const [error, setError] = useState("");
    const [isScanning, setIsScanning] = useState(true);

    useEffect(() => {
        const hints = new Map();
        hints.set(DecodeHintType.POSSIBLE_FORMATS, [
            BarcodeFormat.QR_CODE,
            BarcodeFormat.CODE_128,
            BarcodeFormat.CODE_39,
            BarcodeFormat.EAN_13,
            BarcodeFormat.EAN_8,
            BarcodeFormat.UPC_A,
            BarcodeFormat.UPC_E,
        ]);

        const codeReader = new BrowserMultiFormatReader(hints);
        let active = true;

        const startScanner = async () => {
            try {
                const devices = await BrowserMultiFormatReader.listVideoInputDevices();
                if (!devices.length) throw new Error("Không tìm thấy camera nào!");
                const deviceId = devices[0].deviceId;

                await codeReader.decodeFromVideoDevice(
                    deviceId,
                    videoRef.current,
                    (result, err) => {
                        if (result && active) {
                            const text = result.getText();
                            setResult(text);
                            setIsScanning(false);
                            onScan?.(text);
                            active = false;
                            codeReader.stopContinuousDecode(); // ✅ dừng quét
                        }

                        if (err && !(err.name === "NotFoundException")) {
                            console.error("Lỗi đọc QR/Barcode:", err);
                        }
                    }
                );
            } catch (err) {
                const msg = "Không thể truy cập camera: " + err.message;
                setError(msg);
                setIsScanning(false);
                onError?.(err);
            }
        };

        if (isScanning) startScanner();

        return () => {
            active = false;
            try {
                codeReader.stopContinuousDecode();
                codeReader.stopStreams(); // ✅ đảm bảo dừng camera
            } catch (e) {
                console.warn("Cleanup warning:", e.message);
            }
        };
    }, [isScanning, onScan, onError]);

    const handleRestart = () => {
        setResult("");
        setError("");
        setIsScanning(true);
    };

    return (
        <div className="flex flex-col items-center">
            <video
                ref={videoRef}
                className="w-80 h-60 bg-black rounded-lg"
                playsInline
                muted
                autoPlay
            ></video>

            {result && (
                <div className="mt-4 p-4 bg-green-100 rounded-lg w-full max-w-md text-center">
                    <p className="text-lg font-semibold">✅ Đã quét:</p>
                    <p className="break-all">{result}</p>
                    <button
                        onClick={handleRestart}
                        className="mt-2 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                    >
                        Quét lại
                    </button>
                </div>
            )}

            {error && (
                <div className="mt-4 p-4 bg-red-100 rounded-lg w-full max-w-md text-center">
                    <p className="text-lg font-semibold">Lỗi:</p>
                    <p>{error}</p>
                    <button
                        onClick={handleRestart}
                        className="mt-2 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                    >
                        Thử lại
                    </button>
                </div>
            )}
        </div>
    );
};

export default QRScanner;
