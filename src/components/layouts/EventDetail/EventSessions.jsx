import { Button } from '@/components/ui/button';

/**
 * Component hiển thị danh sách các hoạt động trong sự kiện
 * @param {Array} sessions - Danh sách phiên sự kiện
 * @param {Array} registeredSessionIds - Danh sách ID phiên đã đăng ký
 * @param {Function} onOpenRegister - Callback khi mở modal đăng ký
 */
export default function EventSessions({ sessions, registeredSessionIds, onOpenRegister }) {
    return (
        <div>
            <div className="mb-4">
                <h3 className="text-lg font-bold text-gray-800">Các hoạt động trong sự kiện</h3>
            </div>

            <div className="space-y-3">
                {sessions.map((session) => {
                    const isRegistered = registeredSessionIds.includes(session.id);
                    return (
                        <div key={session.id} className="rounded-xl p-4 border border-gray-200 bg-gray-50">
                            <div className="flex justify-between items-start">
                                <div className="flex-1">
                                    <h4 className="font-bold text-gray-800 mb-1">{session.title}</h4>
                                    <p className="text-gray-600 text-xs leading-relaxed">{session.desc}</p>
                                </div>
                                <div className="ml-3 font-bold text-gray-800 text-sm">{session.time}</div>
                            </div>
                            <div className="mt-3 flex justify-end">
                                <span className={`text-xs ${isRegistered ? 'text-green-600' : 'text-gray-500'}`}>
                                    {isRegistered ? 'Đã đăng ký' : 'Chưa đăng ký'}
                                </span>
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
                >
                    Đăng ký tham gia
                </Button>
            </div>
        </div>
    );
}
