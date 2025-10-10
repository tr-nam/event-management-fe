import React, { useEffect, useRef, useState } from "react";
import { BrowserMultiFormatReader } from "@zxing/browser";
import { DecodeHintType, BarcodeFormat } from "@zxing/library";

const QRScanner = ({ onScan, onError }) => {
    const videoRef = useRef(null);
    const [result, setResult] = useState("");
    const [error, setError] = useState("");
    const [isScanning, setIsScanning] = useState(true);
    const [devices, setDevices] = useState([]);
    const [selectedDeviceId, setSelectedDeviceId] = useState(null);
    const [torchOn, setTorchOn] = useState(false);

    useEffect(() => {
        const hints = new Map();
        const formats = [
            BarcodeFormat.QR_CODE,
            BarcodeFormat.CODE_128,
            BarcodeFormat.CODE_39,
            BarcodeFormat.EAN_13,
            BarcodeFormat.EAN_8,
            BarcodeFormat.UPC_A,
            BarcodeFormat.UPC_E,
            BarcodeFormat.ITF,
            BarcodeFormat.DATA_MATRIX,
            BarcodeFormat.AZTEC,
        ];
        hints.set(DecodeHintType.POSSIBLE_FORMATS, formats);

        const codeReader = new BrowserMultiFormatReader(hints);
        let active = true;

        const initDevices = async () => {
            try {
                const videoDevices = await BrowserMultiFormatReader.listVideoInputDevices();
                setDevices(videoDevices);
                if (videoDevices.length) {
                    setSelectedDeviceId((prev) => prev || videoDevices[0].deviceId);
                } else {
                    throw new Error("Không tìm thấy camera nào!");
                }
            } catch (err) {
                setError("Không thể truy cập camera: " + err.message);
            }
        };

        const startScanner = async () => {
            if (!selectedDeviceId) return;
            try {
                await codeReader.decodeFromVideoDevice(
                    selectedDeviceId,
                    videoRef.current,
                    (result, err) => {
                        if (result && active) {
                            const text = result.getText();
                            setResult(text);
                            setIsScanning(false);
                            onScan?.(text);
                            active = false;
                            codeReader.reset();
                        }
                        if (err && !(err.name === "NotFoundException")) {
                            console.error("Lỗi đọc QR/Barcode:", err);
                        }
                    }
                );
            } catch (err) {
                setError("Không thể truy cập camera: " + err.message);
                onError?.(err);
            }
        };

        if (isScanning) {
            initDevices().then(startScanner);
        }

        return () => {
            active = false;
            try {
                codeReader.reset();
            } catch {
                /* ignore */
            }
        };
    }, [isScanning, selectedDeviceId, onScan, onError]);

    // ✅ Bật / tắt đèn flash nếu có hỗ trợ
    const toggleTorch = async () => {
        const track = videoRef.current?.srcObject?.getVideoTracks?.()[0];
        if (!track) return;

        const capabilities = track.getCapabilities?.();
        if (capabilities?.torch) {
            try {
                await track.applyConstraints({
                    advanced: [{ torch: !torchOn }],
                });
                setTorchOn(!torchOn);
            } catch (err) {
                console.warn("Không thể bật/tắt đèn flash:", err);
            }
        } else {
            alert("Thiết bị này không hỗ trợ đèn flash.");
        }
    };

    const handleRestart = () => {
        setResult("");
        setError("");
        setIsScanning(true);
    };

    return (
        <div className="flex flex-col items-center gap-3 p-4">
            <div className="relative">
                <video
                    ref={videoRef}
                    className="w-80 h-60 bg-black rounded-lg"
                    playsInline
                    muted
                    autoPlay
                ></video>

                {/* 🔦 Nút đèn flash */}
                <button
                    onClick={toggleTorch}
                    className={`absolute top-2 right-2 px-3 py-1 rounded text-white ${torchOn ? "bg-yellow-500" : "bg-gray-700"
                        }`}
                >
                    {torchOn ? "Tắt đèn" : "Bật đèn"}
                </button>
            </div>

            {/* 📷 Chọn camera */}
            {devices.length > 1 && (
                <select
                    value={selectedDeviceId || ""}
                    onChange={(e) => setSelectedDeviceId(e.target.value)}
                    className="mt-2 p-2 border rounded-md bg-white shadow-sm"
                >
                    {devices.map((d, i) => (
                        <option key={d.deviceId} value={d.deviceId}>
                            {d.label || `Camera ${i + 1}`}
                        </option>
                    ))}
                </select>
            )}

            {/* ✅ Kết quả */}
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

            {/* ❌ Lỗi */}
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
