import React, { useEffect, useRef, useState, useCallback } from "react";
import { BrowserMultiFormatReader } from "@zxing/browser";

const QRScanner = ({ onScan, onError }) => {
    const videoRef = useRef(null);
    const canvasRef = useRef(null);
    const captureCanvasRef = useRef(null);
    const beepRef = useRef(null);
    const codeReaderRef = useRef(null);
    const animationFrameRef = useRef(null);
    const lastScanTimeRef = useRef(0);

    const [error, setError] = useState("");
    const [isScanning, setIsScanning] = useState(true);
    const [scanQuality, setScanQuality] = useState(0);
    const [cameraDevices, setCameraDevices] = useState([]);
    const [selectedDeviceId, setSelectedDeviceId] = useState("");
    const [isMobile, setIsMobile] = useState(false);
    const [showCameraSelector, setShowCameraSelector] = useState(false);

    // Debounce scan để tránh scan liên tục
    const SCAN_DEBOUNCE_MS = 800;
    const MIN_SCAN_QUALITY = 0.7;

    // Detect mobile device
    useEffect(() => {
        const checkMobile = () => {
            const mobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
            setIsMobile(mobile);
            setShowCameraSelector(!mobile); // Hiển thị selector trên desktop
        };

        checkMobile();
        window.addEventListener('resize', checkMobile);

        return () => {
            window.removeEventListener('resize', checkMobile);
        };
    }, []);

    // Lấy danh sách camera và chọn camera mặc định
    const getCameraDevices = useCallback(async () => {
        try {
            const devices = await BrowserMultiFormatReader.listVideoInputDevices();
            setCameraDevices(devices);

            if (devices.length === 0) {
                throw new Error("Không tìm thấy camera nào.");
            }

            // Tự động chọn camera dựa trên platform
            let defaultDevice = devices[0];

            if (isMobile) {
                // Trên mobile: ưu tiên camera sau
                const backCamera = devices.find(device =>
                    device.label.toLowerCase().includes("back") ||
                    device.label.toLowerCase().includes("rear") ||
                    (device.label.includes("2") && devices.length > 1) || // Thường camera sau là index 1
                    device.label.toLowerCase().includes("environment")
                );

                if (backCamera) {
                    defaultDevice = backCamera;
                } else if (devices.length > 1) {
                    // Nếu không tìm thấy camera sau, thử chọn camera thứ 2
                    defaultDevice = devices[1];
                }
            } else {
                // Trên desktop: ưu tiên camera có độ phân giải cao hơn
                // (thường camera chính có label rõ ràng hơn)
                const hdCamera = devices.find(device =>
                    device.label.toLowerCase().includes("hd") ||
                    device.label.toLowerCase().includes("face") ||
                    device.label.toLowerCase().includes("camera") ||
                    !device.label.toLowerCase().includes("virtual") // Tránh camera ảo
                );

                if (hdCamera) {
                    defaultDevice = hdCamera;
                }
            }

            setSelectedDeviceId(defaultDevice.deviceId);
            return devices;

        } catch (err) {
            console.error("Lỗi khi lấy danh sách camera:", err);
            setError("Không thể truy cập danh sách camera.");
            return [];
        }
    }, [isMobile]);

    // Sử dụng useCallback để tránh recreate function
    const drawOverlay = useCallback((ctx, points, canvas, quality = 1) => {
        if (!points || points.length < 2) {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            return;
        }

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Màu sắc dựa trên chất lượng scan
        const qualityColor = quality > MIN_SCAN_QUALITY ? "#00ff66" : "#ffaa00";
        const shadowColor = quality > MIN_SCAN_QUALITY ? "#00ff66" : "#ffaa00";

        ctx.strokeStyle = qualityColor;
        ctx.shadowBlur = 15;
        ctx.shadowColor = shadowColor;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(points[0].x, points[0].y);

        for (let i = 1; i < points.length; i++) {
            ctx.lineTo(points[i].x, points[i].y);
        }

        ctx.closePath();
        ctx.stroke();

        // Vẽ điểm chất lượng
        if (quality > 0) {
            ctx.fillStyle = qualityColor;
            ctx.font = "14px Arial";
            ctx.fillText(`Quality: ${Math.round(quality * 100)}%`, points[0].x, points[0].y - 10);
        }
    }, [MIN_SCAN_QUALITY]);

    const syncCanvasSize = useCallback(() => {
        const video = videoRef.current;
        const canvas = canvasRef.current;
        const captureCanvas = captureCanvasRef.current;

        if (video && canvas && video.videoWidth > 0 && video.videoHeight > 0) {
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            captureCanvas.width = video.videoWidth;
            captureCanvas.height = video.videoHeight;
        }
    }, []);

    // Tính toán chất lượng scan
    const calculateScanQuality = useCallback((points, canvas) => {
        if (!points || points.length < 2) return 0;

        let minX = points[0].x, maxX = points[0].x;
        let minY = points[0].y, maxY = points[0].y;

        points.forEach(point => {
            minX = Math.min(minX, point.x);
            maxX = Math.max(maxX, point.x);
            minY = Math.min(minY, point.y);
            maxY = Math.max(maxY, point.y);
        });

        const area = (maxX - minX) * (maxY - minY);
        const totalArea = canvas.width * canvas.height;
        const areaRatio = area / totalArea;

        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;
        const centroidX = (minX + maxX) / 2;
        const centroidY = (minY + maxY) / 2;
        const distanceToCenter = Math.sqrt(
            Math.pow(centroidX - centerX, 2) + Math.pow(centroidY - centerY, 2)
        );
        const maxDistance = Math.sqrt(Math.pow(centerX, 2) + Math.pow(centerY, 2));
        const centerScore = 1 - (distanceToCenter / maxDistance);

        const quality = Math.min(1,
            (Math.min(1, areaRatio * 3) * 0.6) +
            (centerScore * 0.4)
        );

        return quality;
    }, []);

    // Chụp hình từ video và decode từ ảnh tĩnh
    const captureAndDecode = useCallback(async () => {
        const video = videoRef.current;
        const captureCanvas = captureCanvasRef.current;
        const ctx = captureCanvas.getContext('2d');

        if (!video || video.readyState !== video.HAVE_ENOUGH_DATA) {
            return null;
        }

        try {
            ctx.drawImage(video, 0, 0, captureCanvas.width, captureCanvas.height);

            return new Promise((resolve) => {
                captureCanvas.toBlob(async (blob) => {
                    if (!blob) {
                        resolve(null);
                        return;
                    }

                    try {
                        const imageBitmap = await createImageBitmap(blob);
                        const decodedResult = await codeReaderRef.current.decodeFromImageBitmap(imageBitmap);
                        resolve(decodedResult);
                    } catch (error) {
                        console.log("Lỗi decode từ ảnh:", error);
                        resolve(null);
                    }
                }, 'image/jpeg', 0.9);
            });
        } catch (error) {
            console.error("Lỗi capture image:", error);
            return null;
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

        if (videoRef.current && videoRef.current.srcObject) {
            const tracks = videoRef.current.srcObject.getTracks();
            tracks.forEach(track => {
                track.stop();
            });
            videoRef.current.srcObject = null;
        }

        const canvas = canvasRef.current;
        if (canvas) {
            const ctx = canvas.getContext('2d');
            ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
    }, []);

    // Optimized scan handler với capture image
    const handleScanResult = useCallback(async (result) => {
        const now = Date.now();

        if (now - lastScanTimeRef.current < SCAN_DEBOUNCE_MS) {
            return;
        }

        const canvas = canvasRef.current;
        const quality = calculateScanQuality(result.resultPoints, canvas);
        setScanQuality(quality);

        if (quality < MIN_SCAN_QUALITY) {
            animationFrameRef.current = requestAnimationFrame(() => {
                const ctx = canvas.getContext('2d');
                drawOverlay(ctx, result.resultPoints, canvas, quality);
            });
            return;
        }

        lastScanTimeRef.current = now;

        try {
            const capturedResult = await captureAndDecode(result.resultPoints);
            const finalResult = capturedResult || result;
            const text = finalResult.getText();

            if (text) {
                animationFrameRef.current = requestAnimationFrame(() => {
                    const ctx = canvas.getContext('2d');
                    drawOverlay(ctx, result.resultPoints, canvas, quality);
                });

                beepRef.current?.play().catch(() => { });
                onScan?.(text);
            }
        } catch (error) {
            console.error("Lỗi trong quá trình scan:", error);
        }
    }, [onScan, drawOverlay, calculateScanQuality, captureAndDecode, SCAN_DEBOUNCE_MS, MIN_SCAN_QUALITY]);

    // Main scanner effect
    useEffect(() => {
        if (!isScanning || !selectedDeviceId) return;

        let active = true;
        codeReaderRef.current = new BrowserMultiFormatReader();

        const startScanner = async () => {
            try {
                const video = videoRef.current;

                const handleLoadedMetadata = () => {
                    if (active) {
                        syncCanvasSize();
                    }
                };

                video.addEventListener('loadedmetadata', handleLoadedMetadata, { once: true });

                await codeReaderRef.current.decodeFromVideoDevice(
                    selectedDeviceId,
                    video,
                    (result, err) => {
                        if (!active) return;

                        if (result) {
                            handleScanResult(result);
                        } else {
                            if (!err || err.name === "NotFoundException") {
                                animationFrameRef.current = requestAnimationFrame(() => {
                                    const canvas = canvasRef.current;
                                    const ctx = canvas.getContext('2d');
                                    ctx.clearRect(0, 0, canvas.width, canvas.height);
                                    setScanQuality(0);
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
                    setError("Không thể khởi động camera: " + err.message);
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
    }, [isScanning, selectedDeviceId, onError, handleScanResult, syncCanvasSize, cleanup]);

    // Khởi tạo camera devices khi component mount
    useEffect(() => {
        getCameraDevices();
    }, [getCameraDevices]);

    // Xử lý resume/pause scanner
    const handleToggleScan = useCallback(() => {
        if (isScanning) {
            setIsScanning(false);
            cleanup();
        } else {
            setError("");
            setIsScanning(true);
            lastScanTimeRef.current = 0;
            setScanQuality(0);
        }
    }, [isScanning, cleanup]);

    // Xử lý thay đổi camera
    const handleDeviceChange = (event) => {
        setSelectedDeviceId(event.target.value);
        setIsScanning(false);
        cleanup();

        // Khởi động lại scanner sau khi đổi camera
        setTimeout(() => {
            setIsScanning(true);
        }, 100);
    };

    // Toggle camera selector trên mobile
    const toggleCameraSelector = () => {
        setShowCameraSelector(!showCameraSelector);
    };

    return (
        <div className="relative w-full max-w-md mx-auto">
            {/* Camera Selector - Hiển thị trên desktop hoặc khi mobile toggle */}
            {(showCameraSelector && cameraDevices.length > 1) && (
                <div className="mb-4 p-3 bg-white border border-gray-200 rounded-lg">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        📷 Chọn camera:
                    </label>
                    <select
                        value={selectedDeviceId}
                        onChange={handleDeviceChange}
                        className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 text-sm"
                        disabled={isScanning}
                    >
                        {cameraDevices.map(device => (
                            <option key={device.deviceId} value={device.deviceId}>
                                {device.label || `Camera ${device.deviceId.slice(0, 8)}`}
                            </option>
                        ))}
                    </select>
                </div>
            )}

            {/* Video Container */}
            <div className="relative aspect-[3/4] w-full overflow-hidden rounded-xl bg-black">
                <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-full h-full object-cover"
                />

                {/* Canvas Overlay */}
                {isScanning && (
                    <canvas
                        ref={canvasRef}
                        className="absolute top-0 left-0 w-full h-full pointer-events-none"
                    />
                )}

                {/* Hidden capture canvas */}
                <canvas
                    ref={captureCanvasRef}
                    className="hidden"
                />

                {/* Static Overlay với chỉ báo chất lượng */}
                <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-56 h-56 border-2 border-white/30 rounded-lg relative">
                        {scanQuality > 0 && (
                            <div className="absolute -top-8 left-0 right-0 text-center">
                                <div className={`text-sm font-semibold ${scanQuality > MIN_SCAN_QUALITY ? 'text-green-400' : 'text-yellow-400'
                                    }`}>
                                    {Math.round(scanQuality * 100)}%
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Scan Status */}
                <div className="absolute bottom-3 left-0 right-0 text-center text-white text-sm">
                    {isScanning ?
                        (scanQuality > MIN_SCAN_QUALITY ?
                            "✅ Sẵn sàng quét!" :
                            "📸 Di chuyển đến vùng sáng hơn...") :
                        "⏸️ Scanner đã tạm dừng"}
                </div>

                {/* Control Buttons */}
                <div className="absolute top-3 right-3 flex flex-col gap-2">
                    {/* Toggle Scan Button */}
                    <button
                        onClick={handleToggleScan}
                        className="px-3 py-2 bg-black/50 text-white rounded-lg text-sm hover:bg-black/70 transition-colors"
                    >
                        {isScanning ? "⏸️ Dừng" : "▶️ Quét"}
                    </button>

                    {/* Camera Switch Button (chỉ hiện trên mobile) */}
                    {isMobile && cameraDevices.length > 1 && (
                        <button
                            onClick={toggleCameraSelector}
                            className="px-3 py-2 bg-black/50 text-white rounded-lg text-sm hover:bg-black/70 transition-colors"
                        >
                            {showCameraSelector ? "📷 Ẩn" : "📷 Đổi"}
                        </button>
                    )}
                </div>

                {/* Platform Indicator */}
                <div className="absolute top-3 left-3 px-2 py-1 bg-black/50 text-white rounded text-xs">
                    {isMobile ? "📱 Mobile" : "💻 Desktop"}
                </div>
            </div>

            {/* Camera Selector cho Mobile (khi toggle) */}
            {isMobile && showCameraSelector && cameraDevices.length > 1 && (
                <div className="mt-3 p-3 bg-white border border-gray-200 rounded-lg">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Chọn camera:
                    </label>
                    <select
                        value={selectedDeviceId}
                        onChange={handleDeviceChange}
                        className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 text-sm"
                    >
                        {cameraDevices.map(device => (
                            <option key={device.deviceId} value={device.deviceId}>
                                {device.label.includes("back") || device.label.includes("rear") ?
                                    "📷 Camera Sau" :
                                    device.label.includes("front") || device.label.includes("face") ?
                                        "🤳 Camera Trước" :
                                        device.label || `Camera ${device.deviceId.slice(0, 8)}`}
                            </option>
                        ))}
                    </select>
                </div>
            )}

            {/* Beep Sound */}
            <audio
                ref={beepRef}
                src="https://actions.google.com/sounds/v1/cartoon/wood_plank_flicks.ogg"
                preload="auto"
            />

            {/* Quality Indicator */}
            {scanQuality > 0 && (
                <div className="mt-2 w-full bg-gray-200 rounded-full h-2">
                    <div
                        className={`h-2 rounded-full transition-all duration-300 ${scanQuality > MIN_SCAN_QUALITY ? 'bg-green-500' : 'bg-yellow-500'
                            }`}
                        style={{ width: `${scanQuality * 100}%` }}
                    ></div>
                </div>
            )}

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

            {/* Platform-specific Tips */}
            <div className="mt-2 text-xs text-gray-500 text-center">
                {isMobile ?
                    "💡 Mẹo: Dùng camera sau để quét rõ hơn" :
                    "💡 Mẹo: Chọn camera có chất lượng tốt nhất"}
            </div>
        </div>
    );
};

export default React.memo(QRScanner);