import React, { useState, useEffect, useRef } from "react";
import jsQR from "jsqr";

const QRScanner = ({ onScan, onError }) => {
    const videoRef = useRef(null);
    const canvasRef = useRef(null);
    const [result, setResult] = useState("");
    const [error, setError] = useState("");
    const [isScanning, setIsScanning] = useState(true);

    useEffect(() => {
        let stream = null;
        let animationFrameId;

        const startCamera = async () => {
            try {
                stream = await navigator.mediaDevices.getUserMedia({
                    video: { facingMode: "environment" },
                });

                if (videoRef.current) {
                    videoRef.current.srcObject = stream;
                    await videoRef.current.play();
                    scanQRCode();
                }
            } catch (err) {
                const msg = "Không thể truy cập camera: " + err.message;
                setError(msg);
                setIsScanning(false);
                onError?.(err);
            }
        };

        const stopCamera = () => {
            if (stream) {
                stream.getTracks().forEach((track) => track.stop());
            }
            if (animationFrameId) {
                cancelAnimationFrame(animationFrameId);
            }
        };

        const scanQRCode = () => {
            if (!videoRef.current || !canvasRef.current || !isScanning) return;

            const canvas = canvasRef.current;
            const context = canvas.getContext("2d");
            context.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);

            const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
            const code = jsQR(imageData.data, imageData.width, imageData.height);

            if (code) {
                setResult(code.data);
                setIsScanning(false);
                stopCamera();
                onScan?.(code.data); // ✅ Truyền kết quả ra ngoài
            } else {
                animationFrameId = requestAnimationFrame(scanQRCode);
            }
        };

        if (isScanning) startCamera();
        return () => stopCamera();
    }, [isScanning, onScan, onError]);

    const handleRestart = () => {
        setResult("");
        setError("");
        setIsScanning(true);
    };

    return (
        <div className="flex flex-col items-center">
            <div className="relative">
                <video
                    ref={videoRef}
                    className="w-80 h-60 bg-black rounded-lg"
                    playsInline
                ></video>
                <canvas
                    ref={canvasRef}
                    width="320"
                    height="240"
                    className="hidden"
                ></canvas>
            </div>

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
