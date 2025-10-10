import React, { useEffect, useRef, useState } from "react";
import { BrowserMultiFormatReader } from "@zxing/browser";
import { DecodeHintType, BarcodeFormat } from "@zxing/library";

const QRScanner = ({ onScan, onError }) => {
    const videoRef = useRef(null);
    const [devices, setDevices] = useState([]);
    const [selectedDeviceId, setSelectedDeviceId] = useState(null);
    const [torchOn, setTorchOn] = useState(false);
    const [scanner, setScanner] = useState(null);

    const successSound = useRef(new Audio("/sounds/success.mp3"));

    // ✅ Khởi tạo trình quét
    useEffect(() => {
        const hints = new Map();
        const formats = [
            BarcodeFormat.QR_CODE,
            BarcodeFormat.CODE_128,
            BarcodeFormat.EAN_13,
            BarcodeFormat.EAN_8,
            BarcodeFormat.CODE_39,
            BarcodeFormat.UPC_A,
            BarcodeFormat.UPC_E,
            BarcodeFormat.DATA_MATRIX,
            BarcodeFormat.AZTEC,
        ];
        hints.set(DecodeHintType.POSSIBLE_FORMATS, formats);

        const reader = new BrowserMultiFormatReader(hints);
        setScanner(reader);

        return () => reader?.reset?.();
    }, []);

    // ✅ Lấy danh sách camera
    useEffect(() => {
        if (!scanner) return;

        const getCameras = async () => {
            try {
                const videoDevices = await BrowserMultiFormatReader.listVideoInputDevices();
                setDevices(videoDevices);
                const backCam =
                    videoDevices.find((d) => /back|rear|environment/i.test(d.label)) ||
                    videoDevices[0];
                setSelectedDeviceId(backCam?.deviceId);
            } catch (err) {
                onError?.("Không thể truy cập camera: " + err.message);
            }
        };

        getCameras();
    }, [scanner]);

    // ✅ Bắt đầu quét liên tục
    useEffect(() => {
        if (!scanner || !selectedDeviceId) return;

        let isMounted = true;

        const start = async () => {
            try {
                await scanner.decodeFromVideoDevice(
                    selectedDeviceId,
                    videoRef.current,
                    (result, err) => {
                        if (result && isMounted) {
                            const code = result.getText();
                            successSound.current.play().catch(() => { });
                            onScan?.(code);
                        }
                        if (err && err.name !== "NotFoundException") {
                            console.warn("Scan error:", err);
                        }
                    }
                );
            } catch (err) {
                onError?.("Không thể khởi động camera: " + err.message);
            }
        };

        start();
        return () => {
            isMounted = false;
            scanner.reset();
        };
    }, [selectedDeviceId, scanner, onScan, onError]);

    // ✅ Đèn flash
    const toggleTorch = async () => {
        const track = videoRef.current?.srcObject?.getVideoTracks?.()[0];
        if (!track) return;
        const capabilities = track.getCapabilities?.();
        if (capabilities?.torch) {
            try {
                await track.applyConstraints({ advanced: [{ torch: !torchOn }] });
                setTorchOn(!torchOn);
            } catch (err) {
                console.warn("Không thể bật/tắt đèn:", err);
            }
        } else {
            alert("Thiết bị này không hỗ trợ đèn flash.");
        }
    };

    return (
        <div className="flex flex-col items-center gap-4 w-full">
            {/* Camera */}
            <div className="relative w-full max-w-md aspect-video bg-black rounded-lg overflow-hidden shadow-lg">
                <video
                    ref={videoRef}
                    className="w-full h-full object-cover"
                    playsInline
                    muted
                    autoPlay
                ></video>

                {/* Flash button */}
                <button
                    onClick={toggleTorch}
                    className={`absolute top-3 right-3 px-3 py-1 rounded-lg text-white font-medium ${torchOn ? "bg-yellow-500" : "bg-gray-800/70"
                        }`}
                >
                    {torchOn ? "Tắt đèn" : "Bật đèn"}
                </button>
            </div>

            {/* Camera selector (nếu có nhiều) */}
            {devices.length > 1 && (
                <select
                    value={selectedDeviceId || ""}
                    onChange={(e) => setSelectedDeviceId(e.target.value)}
                    className="mt-2 p-2 border rounded-md bg-white shadow-sm w-full max-w-md"
                >
                    {devices.map((d, i) => (
                        <option key={d.deviceId} value={d.deviceId}>
                            {d.label || `Camera ${i + 1}`}
                        </option>
                    ))}
                </select>
            )}
        </div>
    );
};

export default QRScanner;
