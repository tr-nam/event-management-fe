import React, { useEffect, useRef, useState, useCallback } from "react";
import { BrowserMultiFormatReader } from "@zxing/browser";

const QRScanner = ({ onScan, onError }) => {
    const videoRef = useRef(null);
    const canvasRef = useRef(null);
    const beepRef = useRef(null);
    const codeReaderRef = useRef(null);
    const animationFrameRef = useRef(null);
    const lastScanTimeRef = useRef(0);

    const [error, setError] = useState("");
    const [isScanning, setIsScanning] = useState(true);

    // Debounce scan để tránh scan liên tục
    const SCAN_DEBOUNCE_MS = 500;

    // Sử dụng useCallback để tránh recreate function
    const drawOverlay = useCallback((ctx, points, canvas) => {
        if (!points || points.length < 2) {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            return;
        }

        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.strokeStyle = "#00ff66";
        ctx.shadowBlur = 15;
        ctx.shadowColor = "#00ff66";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(points[0].x, points[0].y);

        for (let i = 1; i < points.length; i++) {
            ctx.lineTo(points[i].x, points[i].y);
        }

        ctx.closePath();
        ctx.stroke();
    }, []);

    const syncCanvasSize = useCallback(() => {
        const video = videoRef.current;
        const canvas = canvasRef.current;

        if (video && canvas && video.videoWidth > 0 && video.videoHeight > 0) {
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
        }
    }, []);

    // Cleanup resources
    const cleanup = useCallback(() => {
        if (animationFrameRef.current) {
            cancelAnimationFrame(animationFrameRef.current);
        }

        if (codeReaderRef.current) {
            try {
                codeReaderRef.current.reset();
            } catch (e) {
                console.warn("Cleanup warning:", e.message);
            }
        }

        // Stop video tracks
        if (videoRef.current && videoRef.current.srcObject) {
            const tracks = videoRef.current.srcObject.getTracks();
            tracks.forEach(track => {
                track.stop();
            });
            videoRef.current.srcObject = null;
        }

        // Clear canvas
        const canvas = canvasRef.current;
        if (canvas) {
            const ctx = canvas.getContext('2d');
            ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
    }, []);

    // Optimized scan handler với requestAnimationFrame
    const handleScanResult = useCallback((result) => {
        const now = Date.now();

        // Debounce scan
        if (now - lastScanTimeRef.current < SCAN_DEBOUNCE_MS) {
            return;
        }

        lastScanTimeRef.current = now;

        const text = result.getText();
        if (text) {
            // Vẽ overlay trong animation frame
            animationFrameRef.current = requestAnimationFrame(() => {
                const canvas = canvasRef.current;
                const ctx = canvas.getContext('2d');
                drawOverlay(ctx, result.resultPoints, canvas);
            });

            // Play beep sound
            beepRef.current?.play().catch(() => { });

            // Gọi callback
            onScan?.(text);
        }
    }, [onScan, drawOverlay]);

    // Main scanner effect
    useEffect(() => {
        if (!isScanning) return;

        let active = true;
        codeReaderRef.current = new BrowserMultiFormatReader();

        const startScanner = async () => {
            try {
                const devices = await BrowserMultiFormatReader.listVideoInputDevices();
                const backCamera = devices.find((d) =>
                    d.label.toLowerCase().includes("back")
                ) || devices[0];

                if (!backCamera) {
                    throw new Error("Không tìm thấy camera.");
                }

                const video = videoRef.current;

                // Event listener hiệu quả hơn
                const handleLoadedMetadata = () => {
                    if (active) {
                        syncCanvasSize();
                    }
                };

                video.addEventListener('loadedmetadata', handleLoadedMetadata, { once: true });

                await codeReaderRef.current.decodeFromVideoDevice(
                    backCamera.deviceId,
                    video,
                    (result, err) => {
                        if (!active) return;

                        if (result) {
                            handleScanResult(result);
                        } else {
                            // Chỉ clear canvas khi cần thiết
                            if (!err || err.name === "NotFoundException") {
                                animationFrameRef.current = requestAnimationFrame(() => {
                                    const canvas = canvasRef.current;
                                    const ctx = canvas.getContext('2d');
                                    ctx.clearRect(0, 0, canvas.width, canvas.height);
                                });
                            }
                        }

                        if (err && err.name !== "NotFoundException") {
                            console.warn("Lỗi quét:", err);
                        }
                    }
                );

            } catch (err) {
                if (active) {
                    console.error("Lỗi camera:", err);
                    setError("Không thể truy cập camera.");
                    onError?.(err);
                    setIsScanning(false);
                }
            }
        };

        startScanner();

        return () => {
            active = false;
            cleanup();
        };
    }, [isScanning, onError, handleScanResult, syncCanvasSize, cleanup]);

    // Xử lý resume/pause scanner
    const handleToggleScan = useCallback(() => {
        if (isScanning) {
            setIsScanning(false);
            cleanup();
        } else {
            setError("");
            setIsScanning(true);
            lastScanTimeRef.current = 0;
        }
    }, [isScanning, cleanup]);

    // Throttle resize handler
    useEffect(() => {
        const handleResize = () => {
            syncCanvasSize();
        };

        const throttledResize = () => {
            if (animationFrameRef.current) {
                cancelAnimationFrame(animationFrameRef.current);
            }
            animationFrameRef.current = requestAnimationFrame(handleResize);
        };

        window.addEventListener('resize', throttledResize);
        return () => {
            window.removeEventListener('resize', throttledResize);
            if (animationFrameRef.current) {
                cancelAnimationFrame(animationFrameRef.current);
            }
        };
    }, [syncCanvasSize]);

    return (
        <div className="relative w-full max-w-md mx-auto">
            {/* Video Container */}
            <div className="relative aspect-[3/4] w-full overflow-hidden rounded-xl bg-black">
                <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-full h-full object-cover"
                />

                {/* Canvas Overlay - chỉ render khi scanning */}
                {isScanning && (
                    <canvas
                        ref={canvasRef}
                        className="absolute top-0 left-0 w-full h-full pointer-events-none"
                    />
                )}

                {/* Static Overlay */}
                <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-56 h-56 border-2 border-white/30 rounded-lg"></div>
                </div>

                {/* Scan Status */}
                <div className="absolute bottom-3 left-0 right-0 text-center text-white text-sm">
                    {isScanning ? "📸 Căn mã vào khung để quét..." : "⏸️ Scanner đã tạm dừng"}
                </div>

                {/* Control Button */}
                <button
                    onClick={handleToggleScan}
                    className="absolute top-3 right-3 px-3 py-2 bg-black/50 text-white rounded-lg text-sm hover:bg-black/70 transition-colors"
                >
                    {isScanning ? "⏸️ Dừng" : "▶️ Quét"}
                </button>
            </div>

            {/* Beep Sound - preload nhẹ hơn */}
            <audio
                ref={beepRef}
                src="https://actions.google.com/sounds/v1/cartoon/wood_plank_flicks.ogg"
                preload="auto"
            />

            {/* Error Display */}
            {error && (
                <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg text-center">
                    <p className="text-red-600 font-semibold">{error}</p>
                    <button
                        onClick={handleToggleScan}
                        className="mt-2 px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 transition-colors text-sm"
                    >
                        Thử lại
                    </button>
                </div>
            )}

            {/* Performance Tips */}
            <div className="mt-2 text-xs text-gray-500 text-center">
                💡 Mẹo: Giữ máy ổn định để quét nhanh hơn
            </div>
        </div>
    );
};

// Memo để tránh re-render không cần thiết
export default React.memo(QRScanner);