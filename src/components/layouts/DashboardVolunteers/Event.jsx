import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar, CalendarCheck, CalendarRange, MapPinned } from "lucide-react";
import { getEventTimeInfo } from '@/lib/utils';
const Event = ({ event, session }) => {

    const eventTime = {
        start: event?.event_start_time || '',
        end: event?.event_end_time || '',
    };
    const sessionTime = {
        start: session?.sess_start_time || '',
        end: session?.sess_end_time || '',
    };

    return (
        <div className='sm:grid grid-cols-2 gap-4'>
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg font-semibold">
                        <Calendar className="w-5 h-5 text-blue-500" />
                        Sự kiện
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="flex flex-col sm:flex-row gap-4">
                        <img
                            src={event?.event_cover_image || "/images/no-image.png"}
                            alt={event?.event_title || "Event Cover"}
                            className="rounded-lg w-full sm:w-50 h-50 sm:h-30 object-cover"
                        />
                        <div>
                            <h3 className="text-xl font-semibold text-gray-800">
                                {event?.event_title || "Tiêu đề sự kiện..."}
                            </h3>
                            <p className="text-gray-500 mt-2 flex items-center gap-2"><CalendarRange className='w-5 h-5' />{getEventTimeInfo(eventTime).formatted_range || '00:00 - 00:00 00/00/0000'}</p>
                            <p className="text-gray-600 mt-1 flex items-center gap-2"><MapPinned className='w-5 h-5' />{event?.event_location || "Hội trường chính"}</p>
                            <p className="text-gray-500 mt-2 line-clamp-2">
                                {event?.event_description || "Mô tả sự kiện..."}
                            </p>
                        </div>
                    </div>
                </CardContent>
            </Card>
            <Card className="col-start-2">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg font-semibold">
                        <CalendarCheck className="w-5 h-5 text-blue-500" />
                        Phiên hiện tại
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="flex flex-col sm:flex-row gap-4">
                        <div>
                            <h3 className="text-xl font-semibold text-gray-800">
                                {session?.sess_name || "Tên phiên..."}
                            </h3>
                            <p className="text-gray-500 mt-2 flex items-center gap-2">
                                <CalendarRange className="w-5 h-5" />
                                {getEventTimeInfo(sessionTime).formatted_range || '00:00 - 00:00 00/00/0000'}
                            </p>
                            <p className="text-gray-600 mt-1 flex items-center gap-2">
                                <MapPinned className="w-5 h-5" />
                                {session?.sess_location || "Địa điểm chưa cập nhật"}
                            </p>
                            <p className="text-gray-500 mt-2 line-clamp-2">
                                {session?.sess_description || "Mô tả phiên..."}
                            </p>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}

export default Event