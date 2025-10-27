import React, { useEffect, useRef, useState } from "react";
import { BrowserMultiFormatReader } from "@zxing/browser";
import { NotFoundException } from "@zxing/library";

const QRScanner = ({ onScan, onError, paused = false }) => {
    const videoRef = useRef(null);
    const codeReaderRef = useRef(null);
    const lastResultRef = useRef(null);
    const notFoundTimerRef = useRef(null);

    const [devices, setDevices] = useState([]);
    const [selectedDeviceId, setSelectedDeviceId] = useState(null);
    const [isScanning, setIsScanning] = useState(false);

    useEffect(() => {
        codeReaderRef.current = new BrowserMultiFormatReader();

        const initCameras = async () => {
            try {
                const videoDevices = await BrowserMultiFormatReader.listVideoInputDevices();
                setDevices(videoDevices);
                if (videoDevices.length > 0) {
                    const backCam =
                        videoDevices.find((d) =>
                            /back|rear|environment/i.test(d.label)
                        ) || videoDevices[0];
                    setSelectedDeviceId(backCam.deviceId);
                }
            } catch (err) {
                console.error("Lỗi lấy danh sách camera:", err);
                onError?.(err);
            }
        };
        initCameras();

        return () => stopScanner();
    }, []);

    useEffect(() => {
        if (selectedDeviceId && !paused) startScanner();
        else stopScanner();
        return () => stopScanner();
    }, [selectedDeviceId, paused]);

    const startScanner = async () => {
        stopScanner();
        setIsScanning(true);
        try {
            await codeReaderRef.current.decodeFromVideoDevice(
                selectedDeviceId,
                videoRef.current,
                (result, err) => {
                    if (result) {
                        handleScanResult(result);
                    } else if (err instanceof NotFoundException) {
                        // Khi không thấy mã QR trong khung
                        clearTimeout(notFoundTimerRef.current);
                        notFoundTimerRef.current = setTimeout(() => {
                            // Reset sau khi không thấy mã ~800ms
                            lastResultRef.current = null;
                        }, 800);
                    } else if (err) {
                        console.warn("Decode error:", err.message);
                    }
                }
            );
        } catch (err) {
            console.error("Lỗi khi khởi động camera:", err);
            onError?.(err);
        }
    };

    const stopScanner = () => {
        if (codeReaderRef.current) {
            const stream = codeReaderRef.current.stream;
            if (stream) {
                stream.getTracks().forEach((track) => track.stop());
            }
            if (videoRef.current) {
                videoRef.current.srcObject = null;
            }
            setIsScanning(false);
        }
    };

    const handleScanResult = (result) => {
        const text = result.getText();
        if (!text) return;

        // Ngăn lặp: chỉ xử lý khi khác mã trước đó
        if (lastResultRef.current === text) return;
        lastResultRef.current = text;

        onScan?.(text);
        playBeep();
    };

    const playBeep = () => {
        const audioCtx = new AudioContext();
        const oscillator = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        oscillator.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        oscillator.type = "sine";
        oscillator.frequency.value = 800;
        gainNode.gain.value = 0.1;
        oscillator.start();
        setTimeout(() => {
            oscillator.stop();
            audioCtx.close();
        }, 150);
    };

    return (
        <div className="relative w-full max-w-md mx-auto text-center">
            <div className="relative border-2 rounded-xl overflow-hidden">
                <video
                    ref={videoRef}
                    className="w-full rounded-xl"
                    autoPlay
                    muted
                    playsInline
                />
            </div>

            <div className="mt-4 flex justify-center gap-2">
                <select
                    value={selectedDeviceId || ""}
                    onChange={(e) => setSelectedDeviceId(e.target.value)}
                    className="px-3 py-2 border border-gray-300 rounded-lg"
                >
                    {devices.map((device, i) => (
                        <option key={i} value={device.deviceId}>
                            {device.label || `Camera ${i + 1}`}
                        </option>
                    ))}
                </select>

                <button
                    onClick={() => (isScanning ? stopScanner() : startScanner())}
                    className={`px-4 py-2 rounded-lg font-medium ${isScanning
                        ? "bg-red-500 hover:bg-red-600 text-white"
                        : "bg-green-500 hover:bg-green-600 text-white"
                        }`}
                >
                    {isScanning ? "Dừng" : "Quét"}
                </button>
            </div>
        </div>
    );
};

export default QRScanner;
