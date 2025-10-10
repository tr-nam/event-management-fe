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
    const [isScanning, setIsScanning] = useState(false); // Mặc định là false để tránh lỗi ngay khi mount
    const [scanQuality, setScanQuality] = useState(0);
    const [cameraDevices, setCameraDevices] = useState([]);
    const [selectedDeviceId, setSelectedDeviceId] = useState("");
    const [isMobile, setIsMobile] = useState(false);
    const [showCameraSelector, setShowCameraSelector] = useState(false);
    const [isInitializing, setIsInitializing] = useState(false);
    const [hasCameraPermission, setHasCameraPermission] = useState(true);

    // Debounce scan để tránh scan liên tục
    const SCAN_DEBOUNCE_MS = 800;
    const MIN_SCAN_QUALITY = 0.7;

    // Detect mobile device và check permissions
    useEffect(() => {
        const checkMobileAndPermissions = async () => {
            const mobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
            setIsMobile(mobile);
            setShowCameraSelector(!mobile);

            // Kiểm tra quyền camera trên mobile
            if (mobile && navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
                try {
                    // Test camera permission
                    const stream = await navigator.mediaDevices.getUserMedia({ video: true });
                    // Dừng stream test ngay lập tức
                    stream.getTracks().forEach(track => track.stop());
                    setHasCameraPermission(true);
                } catch (err) {
                    console.error("Không có quyền truy cập camera:", err);
                    setHasCameraPermission(false);
                    setError("Ứng dụng cần quyền truy cập camera để hoạt động. Vui lòng cấp quyền trong cài đặt.");
                }
            }
        };

        checkMobileAndPermissions();
    }, []);

    // Lấy danh sách camera với error handling tốt hơn
    const getCameraDevices = useCallback(async () => {
        try {
            // Kiểm tra xem browser có hỗ trợ mediaDevices không
            if (!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) {
                throw new Error("Trình duyệt không hỗ trợ truy cập camera");
            }

            const devices = await BrowserMultiFormatReader.listVideoInputDevices();

            if (devices.length === 0) {
                throw new Error("Không tìm thấy camera nào trên thiết bị");
            }

            setCameraDevices(devices);

            // Tự động chọn camera dựa trên platform
            let defaultDevice = devices[0];

            if (isMobile) {
                // Trên mobile: ưu tiên camera sau
                const backCamera = devices.find(device =>
                    device.label.toLowerCase().includes("back") ||
                    device.label.toLowerCase().includes("rear") ||
                    device.label.toLowerCase().includes("environment") ||
                    (devices.length > 1 && !device.label.toLowerCase().includes("front"))
                );

                if (backCamera) {
                    defaultDevice = backCamera;
                } else if (devices.length > 1) {
                    // Thử chọn camera không phải front
                    const nonFrontCamera = devices.find(device =>
                        !device.label.toLowerCase().includes("front") &&
                        !device.label.toLowerCase().includes("face")
                    );
                    if (nonFrontCamera) {
                        defaultDevice = nonFrontCamera;
                    }
                }
            }

            setSelectedDeviceId(defaultDevice.deviceId);
            return devices;

        } catch (err) {
            console.error("Lỗi khi lấy danh sách camera:", err);
            let errorMessage = "Không thể truy cập camera: ";

            if (err.name === 'NotAllowedError') {
                errorMessage += "Bị từ chối quyền truy cập. Vui lòng cho phép sử dụng camera.";
            } else if (err.name === 'NotFoundError') {
                errorMessage += "Không tìm thấy camera.";
            } else if (err.name === 'NotSupportedError') {
                errorMessage += "Trình duyệt không hỗ trợ camera.";
            } else if (err.name === 'NotReadableError') {
                errorMessage += "Camera đang được sử dụng bởi ứng dụng khác.";
            } else {
                errorMessage += err.message;
            }

            setError(errorMessage);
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
    }, [MIN_SCAN_QUALITY]);

    // const syncCanvasSize = useCallback(() => {
    //     const video = videoRef.current;
    //     const canvas = canvasRef.current;
    //     const captureCanvas = captureCanvasRef.current;

    //     if (video && canvas && video.videoWidth > 0 && video.videoHeight > 0) {
    //         canvas.width = video.videoWidth;
    //         canvas.height = video.videoHeight;
    //         captureCanvas.width = video.videoWidth;
    //         captureCanvas.height = video.videoHeight;
    //     }
    // }, []);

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

    // Khởi tạo scanner với retry logic
    const initializeScanner = useCallback(async () => {
        if (!selectedDeviceId || isInitializing) return;

        setIsInitializing(true);
        setError("");

        let active = true;
        codeReaderRef.current = new BrowserMultiFormatReader();

        try {
            const video = videoRef.current;

            // Cấu hình video constraints cho mobile
            const constraints = {
                video: {
                    deviceId: { exact: selectedDeviceId },
                    width: { ideal: 1920 },
                    height: { ideal: 1080 },
                    frameRate: { ideal: 30 },
                    aspectRatio: { ideal: isMobile ? 4 / 3 : 16 / 9 }
                }
            };

            // Khởi tạo video stream trước
            const stream = await navigator.mediaDevices.getUserMedia(constraints);

            if (!active) {
                stream.getTracks().forEach(track => track.stop());
                return;
            }

            video.srcObject = stream;

            // Đợi video ready
            await new Promise((resolve, reject) => {
                video.onloadedmetadata = () => resolve();
                video.onerror = reject;
                setTimeout(() => resolve(), 1000); // Fallback timeout
            });

            await video.play();

            // Bắt đầu decode sau khi video đã chạy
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

            setIsScanning(true);

        } catch (err) {
            if (active) {
                console.error("Lỗi khởi động camera:", err);
                let errorMessage = "Không thể khởi động camera: ";

                if (err.name === 'NotAllowedError') {
                    errorMessage = "❌ Bị từ chối quyền truy cập camera. Vui lòng:\n• Cho phép sử dụng camera trong trình duyệt\n• Kiểm tra cài đặt quyền của website";
                } else if (err.name === 'NotFoundError') {
                    errorMessage = "❌ Không tìm thấy camera. Vui lòng kiểm tra thiết bị.";
                } else if (err.name === 'NotSupportedError') {
                    errorMessage = "❌ Trình duyệt không hỗ trợ camera.";
                } else if (err.name === 'NotReadableError') {
                    errorMessage = "❌ Camera đang được sử dụng bởi ứng dụng khác. Vui lòng đóng các ứng dụng đang dùng camera.";
                } else if (err.name === 'OverconstrainedError') {
                    errorMessage = "❌ Camera không hỗ trợ độ phân giải yêu cầu. Đang thử cài đặt khác...";
                    // Retry với constraints đơn giản hơn
                    setTimeout(() => initializeScanner(), 500);
                } else {
                    errorMessage += err.message;
                }

                setError(errorMessage);
                onError?.(err);
            }
        } finally {
            if (active) {
                setIsInitializing(false);
            }
        }

        return () => {
            active = false;
        };
    }, [selectedDeviceId, isMobile, handleScanResult, onError, isInitializing]);

    // Main scanner effect
    useEffect(() => {
        if (isScanning && selectedDeviceId) {
            const cleanupFn = initializeScanner();
            return () => {
                cleanup();
                if (cleanupFn) cleanupFn();
            };
        }
    }, [isScanning, selectedDeviceId, initializeScanner, cleanup]);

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
        }, 500);
    };

    // Toggle camera selector trên mobile
    const toggleCameraSelector = () => {
        setShowCameraSelector(!showCameraSelector);
    };

    // Fix lỗi mobile: Khởi động scanner khi có quyền
    const handleStartScanner = useCallback(() => {
        if (hasCameraPermission && selectedDeviceId) {
            setIsScanning(true);
        } else {
            // Request permission again
            getCameraDevices();
        }
    }, [hasCameraPermission, selectedDeviceId, getCameraDevices]);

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

                {/* Loading/Initializing State */}
                {(isInitializing || !isScanning) && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-70">
                        <div className="text-white text-center">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
                            <p className="text-lg font-semibold">
                                {isInitializing ? "🔄 Đang khởi động camera..." : "📸 Nhấn 'Bắt đầu' để quét mã"}
                            </p>
                            {isMobile && (
                                <p className="text-sm mt-2 text-yellow-300">
                                    Đảm bảo bạn đã cho phép sử dụng camera
                                </p>
                            )}
                        </div>
                    </div>
                )}

                {/* Static Overlay với chỉ báo chất lượng */}
                {isScanning && (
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
                )}

                {/* Scan Status */}
                {isScanning && (
                    <div className="absolute bottom-3 left-0 right-0 text-center text-white text-sm">
                        {scanQuality > MIN_SCAN_QUALITY ?
                            "✅ Sẵn sàng quét!" :
                            "📸 Di chuyển đến vùng sáng hơn..."}
                    </div>
                )}

                {/* Control Buttons */}
                <div className="absolute top-3 right-3 flex flex-col gap-2">
                    {/* Start/Stop Scan Button */}
                    {!isScanning && !isInitializing && (
                        <button
                            onClick={handleStartScanner}
                            className="px-4 py-2 bg-green-500 text-white rounded-lg text-sm hover:bg-green-600 transition-colors font-semibold"
                        >
                            🚀 Bắt đầu quét
                        </button>
                    )}

                    {isScanning && (
                        <button
                            onClick={handleToggleScan}
                            className="px-3 py-2 bg-red-500 text-white rounded-lg text-sm hover:bg-red-600 transition-colors"
                        >
                            ⏸️ Dừng
                        </button>
                    )}

                    {/* Camera Switch Button (chỉ hiện trên mobile) */}
                    {isMobile && cameraDevices.length > 1 && (
                        <button
                            onClick={toggleCameraSelector}
                            className="px-3 py-2 bg-blue-500 text-white rounded-lg text-sm hover:bg-blue-600 transition-colors"
                        >
                            {showCameraSelector ? "📷 Ẩn" : "📷 Đổi Camera"}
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
                    <p className="text-red-600 font-semibold whitespace-pre-line">{error}</p>
                    <div className="mt-3 flex gap-2 justify-center">
                        <button
                            onClick={handleStartScanner}
                            className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 transition-colors text-sm"
                        >
                            Thử lại
                        </button>
                        {isMobile && (
                            <button
                                onClick={() => window.location.reload()}
                                className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors text-sm"
                            >
                                Tải lại trang
                            </button>
                        )}
                    </div>
                </div>
            )}

            {/* Mobile-specific Instructions */}
            {isMobile && (
                <div className="mt-3 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <h4 className="font-semibold text-yellow-800 mb-2">📱 Hướng dẫn sử dụng trên điện thoại:</h4>
                    <ul className="text-sm text-yellow-700 list-disc list-inside space-y-1">
                        <li>Cho phép sử dụng camera khi trình duyệt hỏi</li>
                        <li>Đảm bảo không có ứng dụng nào khác đang dùng camera</li>
                        <li>Dùng camera sau để quét cho rõ nét</li>
                        <li>Giữ máy ổn định, đủ ánh sáng</li>
                    </ul>
                </div>
            )}
        </div>
    );
};

export default React.memo(QRScanner);