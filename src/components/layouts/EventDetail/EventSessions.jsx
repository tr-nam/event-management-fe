import { Button } from '@/components/ui/button';

/**
 * Component hiển thị danh sách các hoạt động trong sự kiện
 * @param {Array} sessions - Danh sách phiên sự kiện
 * @param {Array} registeredSessionIds - Danh sách ID phiên đã đăng ký
 * @param {Array} selectedSessionIds - Danh sách ID phiên đã chọn
 * @param {Function} onToggleSelect - Callback khi chọn/bỏ chọn phiên
 * @param {Function} onOpenRegister - Callback khi mở modal đăng ký
 */
export default function EventSessions({ 
    sessions, 
    registeredSessionIds, 
    selectedSessionIds, 
    onToggleSelect, 
    onOpenRegister 
}) {
    return (
        <div>
            <div className="mb-4">
                <h3 className="text-lg font-bold text-gray-800">Các hoạt động trong sự kiện</h3>
            </div>

            <div className="space-y-3">
                {sessions.map((session) => {
                    const sessionId = session.sess_id || session.id;
                    const isRegistered = registeredSessionIds.includes(sessionId);
                    const isSelected = selectedSessionIds.includes(sessionId);
                    return (
                        <div 
                            key={session.id} 
                            className={`rounded-xl p-4 border-2 transition-all ${
                                isRegistered 
                                    ? 'border-green-500 bg-green-50 cursor-default' 
                                    : isSelected 
                                        ? 'border-blue-500 bg-blue-50 cursor-pointer' 
                                        : 'border-gray-200 bg-gray-50 hover:border-gray-300 cursor-pointer'
                            }`}
                            onClick={() => !isRegistered && onToggleSelect(sessionId)}
                        >
                            <div className="flex justify-between items-start">
                                <div className="flex-1">
                                    <h4 className="font-bold text-gray-800 mb-2">{session.title}</h4>
                                    <div className="space-y-1">
                                        <p className="text-gray-500 text-sm">{session.time}</p>
                                    </div>
                                </div>
                                <div className="ml-3 flex items-center gap-2">
                                    {isRegistered ? (
                                        <div className="w-5 h-5 rounded-full bg-green-500 flex items-center justify-center">
                                            <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                            </svg>
                                        </div>
                                    ) : isSelected && (
                                        <div className="w-5 h-5 rounded-full bg-blue-500 flex items-center justify-center">
                                            <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                            </svg>
                                        </div>
                                    )}
                                    <span className={`text-xs font-medium ${isRegistered ? 'text-green-600' : 'text-gray-500'}`}>
                                        {isRegistered ? 'Đã đăng ký' : 'Chưa đăng ký'}
                                    </span>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Nút đăng ký tham gia */}
            <div className="mt-6">
                <Button 
                    onClick={onOpenRegister} 
                    className="w-full bg-red-600 hover:bg-red-700 text-white py-6 text-base"
                    disabled={selectedSessionIds.length === 0}
                >
                    {selectedSessionIds.length > 0 
                        ? `Đăng ký tham gia (${selectedSessionIds.length} hoạt động)`
                        : 'Chọn hoạt động để đăng ký'
                    }
                </Button>
            </div>
        </div>
    );
}
